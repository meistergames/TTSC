// End-to-end test of the server mode against a local stand-in for Supabase:
// real Postgres with supabase/schema.sql, PostgREST for the tables, and a tiny email-code
// login that issues the same kind of tokens. Several people use the app at the same time.
//
// Needs: Postgres 16 binaries (PG_BIN, default /usr/lib/postgresql/16/bin) and a PostgREST
// binary (POSTGREST, default ./postgrest or /var/tmp/prest/postgrest). Run: npm run test:server
import { chromium } from 'playwright';
import { createServer, request as httpRequest } from 'http';
import { readFile, mkdir, rm } from 'fs/promises';
import { existsSync } from 'fs';
import { execSync, spawn } from 'child_process';
import { createHmac, randomUUID } from 'crypto';
import { extname, join } from 'path';
import { tmpdir } from 'os';

const root = new URL('..', import.meta.url).pathname;
const PG = process.env.PG_BIN || '/usr/lib/postgresql/16/bin';
const PGREST = process.env.POSTGREST || ['./postgrest', '/var/tmp/prest/postgrest'].find(existsSync);
const dir = join(process.env.PG_DIR || tmpdir(), 'ttsc-pg-' + process.pid);
const PORT = 5600 + (process.pid % 300), REST_PORT = PORT + 1;
const SECRET = 'test-secret-test-secret-test-secret-1234';
const asPg = process.getuid && process.getuid() === 0 ? cmd => `su nobody -s /bin/bash -c "${cmd.replace(/"/g, '\\"')}"` : cmd => cmd;
const sh = (cmd, opts = {}) => execSync(cmd, { stdio: 'pipe', ...opts }).toString();
const psql = sql => sh(`psql -h ${dir} -p ${PORT} -U postgres -d app -v ON_ERROR_STOP=1 -qtA`, { input: sql }).trim();

// ---------- database ----------
await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
if (process.getuid && process.getuid() === 0) sh(`chown nobody ${dir}`);
sh(asPg(`${PG}/initdb -D ${dir}/data -U postgres -A trust`));
sh(asPg(`${PG}/pg_ctl -D ${dir}/data -o '-k ${dir} -p ${PORT} -c listen_addresses= -c wal_level=logical' -l ${dir}/log -w start`));
sh(`psql -h ${dir} -p ${PORT} -U postgres -qc 'create database app'`);
psql(`
  create role anon nologin; create role authenticated nologin; create role authenticator login noinherit;
  grant anon, authenticated to authenticator;
  create schema auth; create table auth.users (id uuid primary key, email text unique);
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
  grant usage on schema auth to authenticated, anon; grant execute on function auth.uid() to authenticated, anon;
  create publication supabase_realtime;`);
psql(await readFile(join(root, 'supabase/schema.sql'), 'utf8'));
psql(await readFile(join(root, 'supabase/schema.sql'), 'utf8')); // must be safe to run twice
psql(`insert into public.invites(email, role, name, lang) values ('admin@ttsc.test', 'admin', 'Mehmet Admin', 'tr');`);
// push: stand-in for pg_net that records the calls the triggers make
psql(`create schema if not exists net; create table if not exists net.calls (id serial, url text, body jsonb, headers jsonb);
  create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 1000)
  returns bigint language sql as $$ insert into net.calls (url, body, headers) values (url, body, headers) returning id $$;`);
psql(await readFile(join(root, 'supabase/push.sql'), 'utf8')); psql(await readFile(join(root, 'supabase/push.sql'), 'utf8'));
psql(`insert into private.app_secrets values ('function_url', 'https://example.test/notify'), ('hook', 's3cret') on conflict do nothing;
  insert into public.app_config values ('vapid_public', 'BElocalTestKeyOnly') on conflict do nothing;`);
{ const fx = await readFile(join(root, 'supabase/fixtures-2026-27.sql'), 'utf8');
  psql(fx); if (psql(`select count(*) from net.calls`) !== '1') throw new Error('12 fixtures must make exactly one notifier call');
  psql(fx); if (psql(`select count(*) from net.calls`) !== '1') throw new Error('re-running the fixtures must not notify again');
  psql(`truncate net.calls`); }
const fixtures = await readFile(join(root, 'supabase/fixtures-2026-27.sql'), 'utf8');
psql(fixtures); psql(fixtures);
if (psql(`select count(*) from events where type = 'match'`) !== '12') throw new Error('fixtures not loaded exactly once');

// ---------- REST server ----------
const conf = join(dir, 'pgrst.conf');
await import('fs').then(fs => fs.writeFileSync(conf, `db-uri = "postgres://authenticator@/app?host=${dir}&port=${PORT}"\ndb-schemas = "public"\ndb-anon-role = "anon"\njwt-secret = "${SECRET}"\nserver-port = ${REST_PORT}\nserver-host = "127.0.0.1"\n`));
const rest = spawn(PGREST, [conf], { stdio: 'ignore' });
for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://127.0.0.1:${REST_PORT}/events?select=id`)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 200)); }

// ---------- email-code login (stand-in for Supabase Auth) ----------
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = p => { const h = b64({ alg: 'HS256', typ: 'JWT' }), b = b64(p); return `${h}.${b}.${createHmac('sha256', SECRET).update(`${h}.${b}`).digest('base64url')}`; };
const codes = {}, refresh = {};
const tokenFor = (id, email) => { const r = randomUUID(); refresh[r] = { id, email }; return { access_token: jwt({ sub: id, role: 'authenticated', email, exp: Math.floor(Date.now() / 1000) + 3600 }), refresh_token: r, expires_in: 3600, user: { id, email } }; };
const body = req => new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d ? JSON.parse(d) : {})); });
const types = { '.woff': 'font/woff', '.json': 'application/json', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const app = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const json = (code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(o === undefined ? '' : JSON.stringify(o)); };
  if (u.pathname === '/auth/v1/otp') {
    const { email } = await body(req);
    if (!psql(`select id from auth.users where email = '${email.replace(/'/g, "''")}'`)) psql(`insert into auth.users values ('${randomUUID()}', '${email.replace(/'/g, "''")}')`);
    codes[email] = '123456'; return json(200, {});
  }
  if (u.pathname === '/auth/v1/verify') {
    const { email, token } = await body(req);
    if (codes[email] !== token) return json(403, { msg: 'Token has expired or is invalid' });
    return json(200, tokenFor(psql(`select id from auth.users where email = '${email}'`), email));
  }
  if (u.pathname === '/auth/v1/token') { const { refresh_token } = await body(req); const s = refresh[refresh_token]; return s ? json(200, tokenFor(s.id, s.email)) : json(400, { msg: 'bad refresh' }); }
  if (u.pathname === '/auth/v1/logout') return json(204);
  if (u.pathname === '/auth/v1/user') { const sub = JSON.parse(Buffer.from((req.headers.authorization || '').split('.')[1] || 'e30', 'base64url')).sub; const email = psql(`select email from auth.users where id = '${sub}'`); return email ? json(200, { id: sub, email }) : json(401, {}); }
  if (u.pathname.startsWith('/rest/v1/')) {
    const p = httpRequest({ host: '127.0.0.1', port: REST_PORT, path: req.url.replace('/rest/v1', ''), method: req.method, headers: { ...req.headers, host: '127.0.0.1' } }, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    req.pipe(p); return;
  }
  if (u.pathname === '/js/config.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(`export const SUPABASE_URL = location.origin; export const SUPABASE_KEY = 'test-publishable';`); }
  const f = join(root, decodeURIComponent(u.pathname).replace(/\/$/, '/index.html'));
  // read first, then answer (a missing file, e.g. the storage API that this test has no stand-in for, is a plain 404)
  let file; try { file = await readFile(f); } catch { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); res.end(file);
}).listen(0);
const url = `http://localhost:${app.address().port}/`;

// ---------- people using the app ----------
const errors = [];
const check = (c, m) => { if (!c) errors.push('FAIL: ' + m); };
const browser = await chromium.launch();
async function person(email) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('ttsc-pref-tour-done', '1'); } catch (e) { /* ignore */ } }); // the welcome tour is for real first visits
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(email + ': ' + e.message));
  page.on('dialog', d => d.accept());
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto(url); await page.fill('#lem', email); await page.click('[data-form="login-email"] button');
  await page.waitForSelector('#lco'); await page.fill('#lco', '123456'); await page.click('[data-form="login-code"] button.primary');
  await page.waitForSelector('.hello, .login-box h3', { timeout: 15000 });
  page.go = async h => { await page.goto(url + '#/' + h); await page.waitForTimeout(150); };
  page.fresh = async h => { await page.goto(url + '#/' + h); await page.reload({ waitUntil: 'networkidle' }); await page.waitForSelector('.view'); await page.waitForTimeout(200); };
  page.text = async () => page.locator('#app').innerText();
  return page;
}
const tiles = async p => (await p.locator('.tile-m').evaluateAll(a => a.map(x => x.getAttribute('href')))).join(' ');
const settle = () => new Promise(r => setTimeout(r, 500));

try {
  // admin: first login comes from the bootstrap invitation
  const admin = await person('admin@ttsc.test');
  check((await admin.text()).includes('Mehmet'), 'admin greeted by invited name: ' + (await admin.text()).slice(0, 200));
  check((await tiles(admin)).includes('#/members'), 'admin sees members tile');
  await admin.screenshot({ path: join(root, 'tests/shots/s1-admin-home.png') });

  // admin invites a coach and a player
  for (const [name, email, role] of [['Murat Coach', 'coach@ttsc.test', 'coach'], ['Can Player', 'player@ttsc.test', 'player']]) {
    await admin.go('members'); await admin.click('[data-act="invite"]');
    await admin.fill('#pn', name); await admin.fill('#pe', email); await admin.selectOption('#pr', role);
    if (role === 'coach') await admin.check('#pplays'); // the coach also plays (player-coach)
    if (role === 'player' || role === 'coach') { await admin.fill('#pu', role === 'coach' ? '7' : '9'); await admin.selectOption('#pp', role === 'coach' ? 'MF' : 'ST'); }
    await admin.click('#pok'); await settle();
  }
  check(psql(`select count(*) from invites`) === '3', 'two invitations stored on the server');

  // someone not invited gets the waiting screen and no data
  const stranger = await person('stranger@ttsc.test');
  check(await stranger.locator('#inm').count() === 1, 'stranger is asked for his name');
  check(psql(`select role from profiles where name = 'stranger'`) === 'pending', 'stranger is pending');

  // joining by QR: the stranger introduces himself, the admin approves him as a player with his fussball.de name
  await stranger.fill('#inm', 'Yeni Oyuncu'); await stranger.fill('#inu', '23'); await stranger.click('[data-form="intro"] button'); await settle();
  check((await stranger.text()).match(/Onay bekleniyor|Freischaltung|approval/), 'stranger sees waiting screen after intro');
  check(psql(`select name || num from profiles where name = 'Yeni Oyuncu'`) === 'Yeni Oyuncu23', 'intro stored');
  check(psql(`select role from profiles where name = 'Yeni Oyuncu'`) === 'pending', 'still pending after intro');
  await admin.fresh(''); check((await admin.text()).match(/onay bekliyor|Freischaltung|approval/i), 'admin sees waiting notice');
  await admin.fresh('members'); await admin.click('[data-act="approve"]'); await admin.waitForSelector('#aok');
  await admin.fill('#anm', 'Yeni Oyuncu Tam'); await admin.selectOption('#arl', 'player'); await admin.selectOption('#aps', 'AB'); await admin.click('#aok'); await settle();
  check(psql(`select role || ':' || name || ':' || pos from profiles where num = 23`) === 'player:Yeni Oyuncu Tam:AB', 'admin approved as player');
  await stranger.fresh(''); check((await stranger.locator('.tile-m').count()) > 0, 'approved person gets into the app');

  const coach = await person('coach@ttsc.test');
  const player = await person('player@ttsc.test');
  check((await tiles(coach)).includes('#/players') && !(await tiles(coach)).includes('#/members'), 'coach tiles');
  check(!(await tiles(player)).includes('#/players'), 'player tiles');
  check(psql(`select plays::text || num from profiles where name = 'Murat Coach'`) === 'true7', 'player-coach stored with number');
  check((await coach.text()).includes('Einsatzbereit') || (await coach.locator('[data-act="avail"]').count()) > 0, 'player-coach can set his status');
  const coachTok = await coach.evaluate(() => JSON.parse(localStorage.getItem('ttsc-session')).access_token);
  const unplay = await fetch(url + `rest/v1/profiles?id=eq.${psql(`select id from profiles where name = 'Murat Coach'`)}`, { method: 'PATCH', headers: { apikey: 'x', Authorization: 'Bearer ' + coachTok, 'Content-Type': 'application/json' }, body: JSON.stringify({ plays: false }) });
  check(unplay.status >= 400, 'only admin changes the also-plays flag');

  // coach plans a match, player answers "no" with a reason, coach sees it
  await coach.go('cal'); await coach.click('[data-act="new-event"]'); await coach.click('#nt [data-v="match"]');
  const d = new Date(); d.setDate(d.getDate() + 3);
  await coach.fill('#nd', d.toISOString().slice(0, 10)); await coach.fill('#no', 'SV Test'); await coach.click('#nok'); await settle();
  await player.fresh('');
  check((await player.text()).includes('SV Test') || (await player.text()).includes('Leibenstadt'), 'player sees upcoming matches');
  const ev = psql(`select id from events where opponent = 'SV Test'`);
  await player.fresh('ev/' + ev); check((await player.text()).includes('SV Test'), 'player opens the coach\'s new match');
  await player.click('[data-act="rsvp-no"]'); await player.locator('#rs .chip').nth(1).click(); await player.fill('#rt', 'Klausur'); await player.click('#rok'); await settle();
  await player.go(''); await player.click('[data-act="avail"][data-v="limited"]'); await settle();
  await coach.fresh('ev/' + ev);
  check((await coach.text()).includes('Klausur'), 'coach sees the reason');
  check(psql(`select status||':'||reason from rsvps where event_id = '${ev}'`) === 'no:school', 'rsvp stored');

  // team chat between people; board chat stays with the board
  await player.go('msg/team'); await player.fill('#cm', 'Merhaba takım'); await player.press('#cm', 'Enter'); await settle();
  await admin.go('msg/board'); await admin.fill('#cm', 'Nur für den Vorstand'); await admin.press('#cm', 'Enter'); await settle();
  await coach.fresh('msg/team'); check((await coach.text()).includes('Merhaba takım'), 'coach reads player\'s chat message');
  check(psql(`select count(*) from net.calls where body->>'type' = 'messages' and body->'rows'->0->>'text' = 'Merhaba takım' and headers->>'x-hook-secret' = 's3cret'`) === '1', 'chat message calls the notifier once');
  check(psql(`select count(*) from net.calls where body->>'type' = 'events' and body->'rows'->0->>'opponent' = 'SV Test'`) === '1', 'new match calls the notifier');
  // a phone subscription: own row only
  const pTok = await player.evaluate(() => JSON.parse(localStorage.getItem('ttsc-session')).access_token);
  const H = t => ({ apikey: 'x', Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' });
  const pid0 = psql(`select id from profiles where name = 'Can Player'`);
  check((await fetch(url + 'rest/v1/push_subs', { method: 'POST', headers: H(pTok), body: JSON.stringify({ endpoint: 'https://push.test/1', user_id: pid0, p256dh: 'k', auth: 'a' }) })).status < 300, 'player saves his phone subscription');
  check((await fetch(url + 'rest/v1/push_subs', { method: 'POST', headers: H(pTok), body: JSON.stringify({ endpoint: 'https://push.test/2', user_id: psql(`select id from profiles where name = 'Murat Coach'`), p256dh: 'k', auth: 'a' }) })).status >= 400, 'player cannot subscribe someone else');
  const cTok = await coach.evaluate(() => JSON.parse(localStorage.getItem('ttsc-session')).access_token);
  check((await (await fetch(url + 'rest/v1/push_subs?select=endpoint', { headers: H(cTok) })).json()).length === 0, 'others cannot see a phone subscription');
  check((await (await fetch(url + 'rest/v1/app_config?select=value&key=eq.vapid_public', { headers: H(pTok) })).json())[0]?.value === 'BElocalTestKeyOnly', 'app reads the public push key');
  await player.fresh('msg/board'); check(!(await player.text()).includes('Nur für den Vorstand'), 'player cannot read board chat');
  await player.screenshot({ path: join(root, 'tests/shots/s2-player-chat.png') });

  // football-intelligence game result: written through the app's message, seen by the player and the coach, not the admin/board
  await player.fresh('games'); await player.click('[data-act="play"][data-g="omuz"]'); await player.waitForSelector('.play-o iframe');
  await player.frameLocator('.play-o iframe').locator('#go').waitFor();
  await player.frames().find(f => f.url().includes('games/omuz')).evaluate(() => parent.postMessage({ source: 'ttsc-games', game: 'omuz', level: 'easy', score: 640, accuracy: 70, onTimeRate: 60 }, location.origin));
  await settle();
  check(psql(`select game || ':' || accuracy || ':' || score from game_results where player_id = '${pid0}'`) === 'omuz:70:640', 'game result stored on the server');
  check((await fetch(url + 'rest/v1/game_results', { method: 'POST', headers: H(pTok), body: JSON.stringify({ player_id: psql(`select id from profiles where name = 'Murat Coach'`), game: 'omuz', score: 1, accuracy: 1 }) })).status >= 400, 'player cannot store a result for someone else');
  check((await (await fetch(url + 'rest/v1/game_results?select=id', { headers: H(cTok) })).json()).length === 1, 'coach sees the player\'s game result');
  const aTok = await admin.evaluate(() => JSON.parse(localStorage.getItem('ttsc-session')).access_token);
  check((await (await fetch(url + 'rest/v1/game_results?select=id', { headers: H(aTok) })).json()).length === 1, 'admin sees game results (he develops the games)');
  check((await fetch(url + 'rest/v1/game_plays', { method: 'POST', headers: H(pTok), body: JSON.stringify({ player_id: pid0, game: 'Pusula' }) })).ok, 'player\'s game opening is logged');
  check((await (await fetch(url + 'rest/v1/game_plays?select=game', { headers: H(aTok) })).json()).length >= 1 && (await (await fetch(url + 'rest/v1/game_plays?select=game', { headers: H(cTok) })).json()).length === 0, 'only the admin sees who opened which game');
  await coach.fresh('p/' + pid0); check((await coach.text()).includes('70%'), 'coach sees the result on the player\'s profile');

  // private coach note: player sees it, admin never does
  const pid = psql(`select id from profiles where name = 'Can Player'`);
  await coach.go('p/' + pid); await coach.click('[data-act="coach-note"]'); await coach.locator('#cg .chip').first().click(); await coach.fill('#ct', 'Gizli not'); await coach.click('#cok'); await settle();
  await player.fresh('msg/notes'); check((await player.text()).includes('Gizli not'), 'player reads his coach note');
  await admin.fresh('p/' + pid); check(!(await admin.text()).includes('Gizli not'), 'admin cannot read coach note');

  // season stats from fussball.de: members see them, a stranger does not
  psql(`insert into season_stats (season, name, apps, minutes, goals, source) values ('2026/27', 'Can Player', 10, 900, 8, 'https://www.fussball.de')`);
  await player.fresh('stats/players'); check((await player.text()).includes('900'), 'member sees season stats');
  await player.fresh('stats/me'); check((await player.text()).includes('fussball.de'), 'player profile shows his fussball.de line');
  const outsider = await person('outsider@ttsc.test'); // signed in, never approved
  const stTok = await outsider.evaluate(() => JSON.parse(localStorage.getItem('ttsc-session')).access_token);
  const st = await (await fetch(url + 'rest/v1/season_stats?select=name', { headers: { apikey: 'x', Authorization: 'Bearer ' + stTok } })).json();
  check(Array.isArray(st) && st.length === 0, 'stranger cannot read season stats');
  // the same person as a club member: matches and season stats yes; replies, availability, chat no
  psql(`alter table profiles disable trigger profiles_guard_role; update profiles set role = 'member' where id = (select id from auth.users where email = 'outsider@ttsc.test'); alter table profiles enable trigger profiles_guard_role;`);
  {
    const get = async tbl => (await (await fetch(url + 'rest/v1/' + tbl + '?select=*', { headers: { apikey: 'x', Authorization: 'Bearer ' + stTok } })).json());
    check((await get('events')).length > 0 && (await get('season_stats')).length > 0, 'club member reads matches and season stats');
    check((await get('rsvps')).length === 0 && (await get('availability')).length === 0 && (await get('messages')).length === 0, 'club member sees no replies, availability or chat');
    await outsider.fresh(''); check((await outsider.locator('a.tile-m[href="#/msg"]').count()) === 0 && (await outsider.locator('a.tile-m[href="#/cal"]').count()) === 1, 'club member home: calendar, no chat');
  }

  // player ratings: open after the match for the whole club; single ratings private; player of the match by average, ties by goals
  {
    const eid = psql(`insert into events (type, opponent, home, date, time) select 'match', 'Rating FC', true, (t)::date, (t)::time from (select (now() at time zone 'Europe/Berlin') - interval '2 hours' as t) x returning id`);
    const p2 = psql(`select id from profiles where (role = 'player' or plays) and id <> '${pid0}' order by name limit 1`);
    const rate = (tok, pid, r) => fetch(url + 'rest/v1/match_ratings', { method: 'POST', headers: { ...H(tok), Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ event_id: eid, rater_id: JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub, player_id: pid, rating: r }) });
    check((await rate(pTok, pid0, 8)).ok && (await rate(pTok, p2, 8)).ok && (await rate(stTok, pid0, 7)).ok && (await rate(stTok, p2, 7)).ok, 'player and club member can rate (self included)');
    check(!(await rate(stTok, pid0, 11)).ok, 'rating must be 1–10');
    const cand = await (await fetch(url + 'rest/v1/rpc/rating_candidates', { method: 'POST', headers: H(stTok), body: JSON.stringify({ eid }) })).json();
    check(Array.isArray(cand) && cand.some(c => c.player_id === pid0), 'club member gets the list of players to rate');
    check((await (await fetch(url + `rest/v1/match_ratings?select=rater_id&event_id=eq.${eid}`, { headers: H(stTok) })).json()).length === 2, 'club member sees only own ratings');
    check((await (await fetch(url + `rest/v1/match_ratings?select=rater_id&event_id=eq.${eid}`, { headers: H(aTok) })).json()).length === 4, 'admin sees all ratings');
    let sum = await (await fetch(url + 'rest/v1/rpc/rating_summary', { method: 'POST', headers: H(stTok), body: '{}' })).json();
    check(sum.some(r => r.event_id === eid && r.raters === 2 && !r.closed && !r.motm), 'while open: count only, no winner');
    // equal averages; p2 scored → p2 is player of the match once voting closed
    psql(`insert into match_stats (event_id, player_id, minutes, goals) values ('${eid}', '${pid0}', 90, 0), ('${eid}', '${p2}', 90, 1); update events set date = date - 4 where id = '${eid}'`);
    sum = await (await fetch(url + 'rest/v1/rpc/rating_summary', { method: 'POST', headers: H(pTok), body: '{}' })).json();
    const mine = sum.filter(r => r.event_id === eid);
    check(mine.length === 1 && mine[0].closed && mine[0].motm === p2 && +mine[0].motm_avg === 7.5, 'tie broken by goals: the scorer is player of the match');
    check(mine[0].my_avg === null, 'own average hidden below three ratings');
    check(!(await rate(stTok, pid0, 5)).ok, 'no rating after the vote closed');
  }

  // football-IQ league: the whole club sees names and weekly points, nothing for a stranger
  {
    const mon = psql(`select (d - (extract(isodow from d)::int - 1))::text from (select (now() at time zone 'Europe/Berlin')::date d) x`);
    const b = async tok => (await (await fetch(url + 'rest/v1/rpc/iq_week_board', { method: 'POST', headers: H(tok), body: JSON.stringify({ d: mon }) })).json());
    const board = await b(stTok);
    check(Array.isArray(board) && board.length >= 1 && board[0].points > 0 && !('accuracy' in board[0]), 'club member sees the weekly IQ league (names and points only)');
    check(!(await fetch(url + 'rest/v1/rpc/iq_board', { method: 'POST', headers: H(stTok), body: JSON.stringify({ d: mon }) })).ok, 'the raw league function is closed');
  }

  // coach's tasks: coach gives them; a player sees only his own and answers; a club member sees none
  {
    const post = (tok, tbl, body) => fetch(url + 'rest/v1/' + tbl, { method: 'POST', headers: { ...H(tok), Prefer: 'return=representation' }, body: JSON.stringify(body) });
    const get = async (tok, q) => (await (await fetch(url + 'rest/v1/' + q, { headers: H(tok) })).json());
    const other = psql(`select id from profiles where (role = 'player' or plays) and id <> '${pid0}' order by name limit 1`);
    const all = await post(cTok, 'tasks', { title: 'Lauf 15 km', target: 15, unit: 'km' }), mine = all.ok ? (await all.json())[0] : null;
    const only = await post(cTok, 'tasks', { title: 'Nur einer', players: [other] });
    check(!!mine && only.ok, 'coach gives tasks');
    check(!(await post(pTok, 'tasks', { title: 'x' })).ok, 'a player cannot give tasks');
    const seen = await get(pTok, 'tasks?select=title');
    check(seen.some(k => k.title === 'Lauf 15 km') && !seen.some(k => k.title === 'Nur einer'), 'player sees his own tasks only');
    check((await post(pTok, 'task_done', { task_id: mine.id, player_id: pid0, amount: 16 })).ok, 'player answers his task');
    check((await get(stTok, 'tasks?select=id')).length === 0 && !(await post(stTok, 'task_done', { task_id: mine.id, player_id: JSON.parse(Buffer.from(stTok.split('.')[1], 'base64url')).sub, amount: 1 })).ok, 'club member sees and answers no tasks');
    check((await get(cTok, `task_done?select=amount&task_id=eq.${mine.id}`)).length === 1 && (await get(stTok, 'task_done?select=amount')).length === 0, 'coach sees the answers');
  }

  // prediction game: tips until kick-off, hidden from others until then; 3 jokers a season; bonus questions by the board
  {
    const sub = tok => JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub;
    const tip = (tok, eid, us, them, joker = false) => fetch(url + 'rest/v1/predictions?on_conflict=event_id,user_id', { method: 'POST', headers: { ...H(tok), Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ event_id: eid, user_id: sub(tok), us, them, joker }) });
    const get = async (tok, q) => (await (await fetch(url + 'rest/v1/' + q, { headers: H(tok) })).json());
    const future = n => psql(`insert into events (type, opponent, home, date, time) values ('match', 'Tipp FC ${n}', true, current_date + ${n}, '15:00') returning id`);
    const e1 = future(5);
    check((await tip(pTok, e1, 2, 1)).ok && (await tip(stTok, e1, 1, 1)).ok, 'player and club member tip an upcoming match');
    check((await tip(pTok, e1, 3, 1)).ok && psql(`select us from predictions where event_id = '${e1}' and user_id = '${sub(pTok)}'`) === '3', 'a tip can be changed before kick-off');
    check((await get(stTok, `predictions?select=user_id,name&event_id=eq.${e1}`)).length === 1, 'others\' tips hidden before kick-off');
    check(!(await fetch(url + 'rest/v1/predictions', { method: 'POST', headers: H(stTok), body: JSON.stringify({ event_id: e1, user_id: sub(pTok), us: 9, them: 0 }) })).ok, 'nobody tips for someone else');
    psql(`update events set date = current_date - 1 where id = '${e1}'`);
    const seen = await get(stTok, `predictions?select=user_id,name&event_id=eq.${e1}`);
    check(seen.length === 2 && seen.every(x => x.name), 'after kick-off everyone sees all tips with names');
    check(!(await tip(pTok, e1, 0, 0)).ok, 'no tip changes after kick-off');
    const js = [6, 7, 8, 9].map(future);
    const jr = []; for (const e of js) jr.push((await tip(pTok, e, 1, 0, true)).ok);
    check(jr[0] && jr[1] && jr[2] && !jr[3], 'only three jokers per season');
    // bonus questions
    const q = async (tok, body) => fetch(url + 'rest/v1/bonus_questions', { method: 'POST', headers: { ...H(tok), Prefer: 'return=representation' }, body: JSON.stringify(body) });
    check(!(await q(pTok, { question: 'Platz?', closes: new Date(Date.now() + 864e5).toISOString() })).ok, 'a player cannot add bonus questions');
    const qr = await q(aTok, { question: 'Platz am Ende?', choices: ['1–3', '4–6'], points: 10, closes: new Date(Date.now() + 864e5).toISOString() });
    const qid = qr.ok ? (await qr.json())[0].id : null;
    check(!!qid, 'admin adds a bonus question');
    const ans = (tok, a) => fetch(url + 'rest/v1/bonus_answers?on_conflict=question_id,user_id', { method: 'POST', headers: { ...H(tok), Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ question_id: qid, user_id: sub(tok), answer: a }) });
    check((await ans(pTok, '1–3')).ok && (await ans(stTok, '4–6')).ok, 'player and club member answer');
    check((await get(stTok, `bonus_answers?select=user_id&question_id=eq.${qid}`)).length === 1, 'answers hidden while the question is open');
    psql(`update bonus_questions set closes = now() - interval '1 minute' where id = '${qid}'`);
    check(!(await ans(pTok, '4–6')).ok, 'no answer changes after the deadline');
    check((await get(stTok, `bonus_answers?select=user_id&question_id=eq.${qid}`)).length === 2, 'answers visible once closed');
    check((await fetch(url + `rest/v1/bonus_questions?id=eq.${qid}`, { method: 'PATCH', headers: H(aTok), body: JSON.stringify({ answer: '1–3' }) })).ok && psql(`select answer from bonus_questions where id = '${qid}'`) === '1–3', 'admin sets the answer');
  }

  // season awards: only the admin announces (app_config 'awards')
  {
    const put = tok => fetch(url + 'rest/v1/app_config?on_conflict=key', { method: 'POST', headers: { ...H(tok), Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify([{ key: 'awards', value: JSON.stringify({ season: '2026-07-01', at: new Date().toISOString() }) }]) });
    check(!(await put(pTok)).ok, 'a player cannot announce the awards');
    check((await put(aTok)).ok && psql(`select count(*) from app_config where key = 'awards'`) === '1', 'admin announces the awards');
  }

  // stories: own path only; the club sees them; views and reactions only for the author; reports only for the admin
  {
    const sub = tok => JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub;
    const post = (tok, path) => fetch(url + 'rest/v1/stories', { method: 'POST', headers: { ...H(tok), Prefer: 'return=representation' }, body: JSON.stringify({ path }) });
    const uuid = () => crypto.randomUUID();
    check(!(await post(pTok, `${sub(stTok)}/${uuid()}.jpg`)).ok, 'nobody posts into someone else\'s folder');
    const r = await post(pTok, `${sub(pTok)}/${uuid()}.jpg`); const sid = r.ok ? (await r.json())[0].id : null;
    check(!!sid, 'a player posts a story');
    const get = async (tok, q) => (await (await fetch(url + 'rest/v1/' + q, { headers: H(tok) })).json());
    check((await get(stTok, 'stories?select=id,name&id=eq.' + sid))[0]?.name, 'the club sees the story with the name');
    const add = (tok, t, body) => fetch(url + 'rest/v1/' + t, { method: 'POST', headers: H(tok), body: JSON.stringify({ story_id: sid, ...body }) });
    check((await add(stTok, 'story_views', {})).ok && (await add(stTok, 'story_reactions', { emoji: '🔥' })).ok, 'a member views and reacts');
    check((await get(pTok, 'story_views?select=name&story_id=eq.' + sid)).length === 1 && (await get(pTok, 'story_reactions?select=emoji&story_id=eq.' + sid))[0]?.emoji === '🔥', 'the author sees views and reactions');
    check((await get(aTok, 'story_views?select=name&story_id=eq.' + sid)).length === 0, 'others do not see who viewed');
    check((await add(stTok, 'story_reports', {})).ok && (await get(pTok, 'story_reports?select=story_id&story_id=eq.' + sid)).length === 0 && (await get(aTok, 'story_reports?select=story_id&story_id=eq.' + sid)).length === 1, 'reports only for the admin');
    check((await fetch(url + 'rest/v1/stories?id=eq.' + sid, { method: 'DELETE', headers: { ...H(stTok), Prefer: 'return=representation' } }).then(x => x.json())).length === 0, 'a member cannot delete someone else\'s story');
    psql(`update stories set expires_at = now() - interval '1 minute' where id = '${sid}'`);
    check((await get(stTok, 'stories?select=id&id=eq.' + sid)).length === 0, 'expired stories are gone for everyone');
    psql(`update stories set expires_at = now() + interval '1 hour' where id = '${sid}'`);
    check((await fetch(url + 'rest/v1/stories?id=eq.' + sid, { method: 'DELETE', headers: { ...H(aTok), Prefer: 'return=representation' } }).then(x => x.json())).length === 1, 'the admin deletes any story');
  }

  // what the club tips (no names) and the team of the week (names only, after the rating window)
  {
    const e = psql(`insert into events (type, opponent, home, date, time) values ('match', 'Split FC', true, current_date + 3, '15:00') returning id`);
    psql(`insert into predictions (event_id, user_id, us, them) select '${e}', id, 2, 1 from profiles where role in ('player','member') limit 3`);
    const sp = await (await fetch(url + 'rest/v1/rpc/tip_split', { method: 'POST', headers: H(stTok), body: JSON.stringify({ e }) })).json();
    check(sp[0] && sp[0].n >= 1 && sp[0].w === sp[0].n && !JSON.stringify(sp).includes('user'), 'tip split: counts only, no names');
    const tw = await (await fetch(url + 'rest/v1/rpc/team_of_week', { method: 'POST', headers: H(stTok), body: JSON.stringify({ e }) })).json();
    check(Array.isArray(tw) && tw.length === 0, 'team of the week stays empty before the rating window closes');
  }

  // profile photos: own folder only, the club sees them
  {
    const sub = tok => JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub;
    const put = (tok, owner) => fetch(url + 'rest/v1/avatars?on_conflict=user_id', { method: 'POST', headers: { ...H(tok), Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify([{ user_id: sub(tok), path: `${owner}/avatar-${crypto.randomUUID()}.jpg` }]) });
    check(!(await put(pTok, sub(stTok))).ok && (await put(pTok, sub(pTok))).ok, 'a profile photo only in one\'s own folder');
    check((await (await fetch(url + 'rest/v1/avatars?select=path&user_id=eq.' + sub(pTok), { headers: H(stTok) })).json()).length === 1, 'the club sees profile photos');
  }

  // club account: only the admin and the people he names post as the club and add album photos
  {
    const sub = tok => JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub;
    const alb = tok => fetch(url + 'rest/v1/album', { method: 'POST', headers: H(tok), body: JSON.stringify({ path: `${sub(tok)}/album-${crypto.randomUUID()}.jpg` }) });
    const clubStory = tok => fetch(url + 'rest/v1/stories', { method: 'POST', headers: H(tok), body: JSON.stringify({ path: `${sub(tok)}/${crypto.randomUUID()}.jpg`, club: true }) });
    check(!(await alb(pTok)).ok && !(await clubStory(pTok)).ok, 'a player cannot post as the club');
    check((await alb(aTok)).ok, 'the admin adds album photos');
    check((await fetch(url + 'rest/v1/app_config?on_conflict=key', { method: 'POST', headers: { ...H(aTok), Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify([{ key: 'club_posters', value: JSON.stringify([sub(pTok)]) }]) })).ok, 'the admin names club posters');
    check((await alb(pTok)).ok && (await clubStory(pTok)).ok, 'a named player posts as the club');
    check(!(await fetch(url + 'rest/v1/app_config?on_conflict=key', { method: 'POST', headers: { ...H(pTok), Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify([{ key: 'club_posters', value: '[]' }]) })).ok, 'only the admin changes the list');
    check((await (await fetch(url + 'rest/v1/album?select=id', { headers: H(stTok) })).json()).length >= 2, 'the club sees the album');
  }

  // home slides: only the admin adds them, the club reads them
  {
    const add = tok => fetch(url + 'rest/v1/slides', { method: 'POST', headers: H(tok), body: JSON.stringify({ title: 'Fanshop', link: 'https://ttsc-buchen.fan12.de/' }) });
    check(!(await add(pTok)).ok && (await add(aTok)).ok, 'only the admin adds home slides');
    check(!(await fetch(url + 'rest/v1/slides', { method: 'POST', headers: H(aTok), body: JSON.stringify({ title: 'x', link: 'javascript:alert(1)' }) })).ok, 'slide links must be https or in the app');
    check((await (await fetch(url + 'rest/v1/slides?select=title', { headers: H(stTok) })).json()).length >= 1, 'the club sees the slides');
  }

  // badges: everyone saves only their own, the club reads all
  {
    const sub = tok => JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub;
    const add = (tok, uid, key) => fetch(url + 'rest/v1/badges?on_conflict=user_id,key', { method: 'POST', headers: { ...H(tok), Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify([{ user_id: uid, key }]) });
    check((await add(pTok, sub(pTok), 'goal1')).ok && (await add(pTok, sub(pTok), 'goal1')).ok, 'a player saves his badge (twice is fine)');
    check(!(await add(pTok, sub(stTok), 'goal1')).ok, 'nobody saves a badge for someone else');
    check((await (await fetch(url + 'rest/v1/badges?select=key&user_id=eq.' + sub(pTok), { headers: H(stTok) })).json()).length === 1, 'club members see badges');
  }

  // import link (board): loads season stats; a player is refused
  {
    const payload = Buffer.from(JSON.stringify({ kind: 'season_stats', season: '2026/27', source: 'https://www.fussball.de', rows: [['Link Spieler', 3, 210, 1], ['Zweiter Spieler', 1, 45, 0]] })).toString('base64url');
    await player.goto(url + '#/import/' + payload); await player.waitForTimeout(300);
    check((await player.locator('.locked').count()) === 1, 'player cannot open the import link');
    await admin.goto(url + '#/import/' + payload); await admin.waitForSelector('[data-act="import-go"]');
    check(!admin.url().includes(payload), 'import data removed from the address bar');
    await admin.click('[data-act="import-go"]'); await admin.waitForTimeout(800);
    check(psql(`select count(*) from season_stats where name in ('Link Spieler', 'Zweiter Spieler')`) === '2', 'import link wrote the rows');
  }

  // members, fees and clubhouse
  await admin.go('members'); await admin.click('[data-act="add-member"]'); await admin.fill('#mn', 'Klaus Testmann'); await admin.click('#mok'); await settle();
  await admin.fresh('members'); await admin.locator('.pay:not(.paid)').first().click(); await settle();
  check(psql(`select count(*) from fees where paid_on is not null`) === '1', 'fee stored as paid');
  await admin.go('building/repairs'); await admin.click('[data-act="add-repair"]'); await admin.fill('#rti', 'Licht kaputt'); await admin.click('#rpk'); await settle();
  check(psql(`select status from repairs`) === 'open', 'repair stored');
  await coach.fresh('building'); check((await coach.locator('.locked').count()) === 1, 'coach locked out of clubhouse');

  // the player cannot write things he may not write, even bypassing the app
  const tok = await player.evaluate(() => JSON.parse(localStorage.getItem('ttsc-session')).access_token);
  const raw = await fetch(url + 'rest/v1/messages', { method: 'POST', headers: { apikey: 'x', Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ channel: 'board', from_id: pid, text: 'sneak' }) });
  check(raw.status >= 400, 'server refuses a player\'s board message');
  const promote = await fetch(url + `rest/v1/profiles?id=eq.${pid}`, { method: 'PATCH', headers: { apikey: 'x', Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'admin' }) });
  check(promote.status >= 400 && psql(`select role from profiles where id = '${pid}'`) === 'player', 'player cannot make himself admin');

  // login via the link in the email (what Supabase sends while the email templates can't be edited)
  {
    const coachId = psql(`select id from auth.users where email = 'coach@ttsc.test'`), tk = tokenFor(coachId, 'coach@ttsc.test');
    const ctx = await browser.newContext(); const p = await ctx.newPage(); p.on('pageerror', e => errors.push('link: ' + e.message));
    await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await p.goto(url + `#access_token=${tk.access_token}&refresh_token=${tk.refresh_token}&expires_in=3600&token_type=bearer&type=magiclink`);
    await p.waitForSelector('.hello', { timeout: 15000 }).catch(() => {});
    check((await p.locator('#app').innerText()).includes('Murat'), 'login via email link works');
    check(!p.url().includes('access_token'), 'token removed from the address bar');
    await ctx.close();
  }
  // sign out and back in keeps working
  await player.go('me'); await player.click('[data-act="switch"]'); await player.waitForSelector('#lem');
  check(true, 'signed out');
} catch (e) { errors.push(e.stack || String(e)); }

await browser.close(); app.close(); rest.kill();
sh(asPg(`${PG}/pg_ctl -D ${dir}/data -m fast stop`));
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('server ok');

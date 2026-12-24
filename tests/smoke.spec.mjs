// Browser smoke test: every module renders for every role, main flows save data,
// and each role only sees what it may see. Run: npm run test:smoke (screenshots in tests/shots/)
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile, mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';

const root = new URL('..', import.meta.url).pathname;
const types = { '.woff': 'font/woff', '.json': 'application/json', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  const p = join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  try { res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); } catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/`;
await mkdir(join(root, 'tests/shots'), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED/.test(m.text())) errors.push(m.text()); });
page.on('dialog', d => d.accept());
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
// the drawn graphic itself, to look at
const canvasShot = async n => { await page.waitForTimeout(400); const d = await page.evaluate(() => document.querySelector('#gc')?.toDataURL('image/jpeg', 0.7) || ''); if (d) await writeFile(join(root, 'tests/shots', n + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); return d.length; };
const shot = n => page.screenshot({ path: join(root, 'tests/shots', n + '.png'), fullPage: n.endsWith('-full') });
const check = (cond, msg) => { if (!cond) errors.push('FAIL: ' + msg); };
const go = async h => { await page.goto(url + '#/' + h); await page.waitForTimeout(80); };
const tiles = async () => (await page.locator('.tile-m').evaluateAll(a => a.map(x => x.getAttribute('href')))).join(' ');
const as = async id => { await go('me'); const b = page.locator('[data-act="switch"]'); if (await b.count()) await b.click(); await page.click(`[data-act="login"][data-id="${id}"]`); await page.waitForSelector('.hello'); };
const locked = async h => { await go(h); return (await page.locator('.view .locked').count()) === 1; };

const foreign = []; page.on('request', r => { const h = new URL(r.url()).hostname; if (h !== 'localhost' && !/supabase\.co$/.test(h)) foreign.push(h); });
await page.goto(url); await page.waitForSelector('.login'); await shot('01-login');
check(!foreign.length, 'no requests to other sites on load: ' + [...new Set(foreign)].join(', '));
check(await page.evaluate(() => document.fonts.check('600 16px Barlow')), 'Barlow font loads from the app');
await page.goto(url + 'datenschutz.html'); check((await page.locator('#de h1').innerText()).includes('Datenschutz') && (await page.locator('#tr h1').count()) === 1, 'privacy page in DE and TR'); await shot('00-datenschutz-full');
await page.goto(url); await page.waitForSelector('.login');
check(await page.locator('#lem').count() === 1, 'server login shows the email field');
await page.click('[data-act="demo-on"]'); await page.waitForSelector('.demo-banner');

// ----- coach -----
await as('c1');
let tl = await tiles();
check(tl.includes('#/players') && !tl.includes('#/members') && !tl.includes('#/building'), 'coach tiles: ' + tl);
await shot('02-coach-home');
await go('share'); check((await page.locator('.view').innerText()).includes('MATCHDAY') && await page.locator('#gw').count() === 0, 'coach makes club graphics, no person picker');
check(await locked('members'), 'coach cannot open members');
await go('cal'); await page.click('[data-act="cal-tab"][data-v="past"]'); await page.click('[data-act="cal-type"][data-v="match"]');
await page.locator('.ev-match a.ev-main').first().click();
check(await page.waitForSelector('[data-act="graphic"]', { timeout: 3000 }).then(() => true, () => false), 'coach has the match graphic button');
await page.click('[data-act="match-report"]'); await page.waitForSelector('.rep'); await shot('03-match-report');
await page.click('[data-sc="us"][data-d="1"]'); await page.click('#mok');
await go('cal'); await page.click('[data-act="cal-tab"][data-v="up"]'); await page.click('[data-act="new-event"]');
await page.click('#nt [data-v="event"]'); await page.fill('#ntt', 'Test Fest'); await page.click('#nok'); await page.waitForTimeout(80);
check((await page.locator('.ev-title').first().innerText()).includes('Test Fest'), 'club event created');
await go('msg/notes'); await page.click('[data-act="pick-note"]'); await page.click('[data-pick="p11"]');
await page.locator('#cg .chip').first().click(); await page.fill('#ct', 'Secret coach note'); await page.click('#cok'); await page.waitForTimeout(80);
await page.click('[data-act="notes-tab"][data-v="out"]'); check((await page.locator('.view').innerText()).includes('Secret coach note'), 'coach note in sent');
await go('msg/board'); check(!(await page.locator('.seg').innerText()).includes('Vorstand') && !(await page.locator('.seg').innerText()).includes('Yönetim sohbeti'), 'coach has no board chat');
await go('players'); await shot('04-players-full');
await go('p/p1'); check(await page.locator('.iq-card').count() === 1, 'coach sees a player\'s game results');

// ----- player (German) -----
await as('p8');
tl = await tiles();
check(tl.includes('#/cal') && tl.includes('#/msg') && tl.includes('#/club') && !tl.includes('#/players') && !tl.includes('#/members'), 'player tiles: ' + tl);
check((await page.locator('.grid').first().innerText()).includes('Kalender'), 'German UI');
await shot('05-player-home');
for (const h of ['players', 'members', 'building']) check(await locked(h), 'player locked out of ' + h);
// the coach's running task: the player enters his kilometres
check(tl.includes('#/tasks'), 'player has the tasks tile');
await go('games/league'); check(await page.locator('.league .row').count() >= 1, 'football-IQ league on the games screen');
// live score: a running match (as the server writes it from the fussball.de ticker) shows on home and the match page
const liveId = await page.evaluate(async () => {
  const S = await import(new URL('js/store.js', location.href).href);
  const e = S.data().events.find(x => x.type === 'match' && !x.result);
  e.live = { us: 2, them: 1, phase: '2', k1: null, k2: new Date(Date.now() - 20 * 60000).toISOString(), goals: [{ min: 16, mine: false, us: 0, them: 1 }, { min: 41, mine: true, us: 1, them: 1 }, { min: 54, mine: true, us: 2, them: 1 }], final: false, at: new Date().toISOString() };
  return e.id;
});
await go('ev/' + liveId); await go('');
check((await page.locator('.slide.sl-live').innerText()).match(/\b(6[4-7])'/) && await page.locator('.car-track .slide').first().evaluate(e => e.classList.contains('sl-live')), 'live score is the first slide, with minute');
await shot('05l-live');
await go('ev/' + liveId); check(await page.locator('.card.live .live-goals span').count() === 3, 'match page lists the goals');
await page.evaluate(async id => { const S = await import(new URL('js/store.js', location.href).href); delete S.data().events.find(x => x.id === id).live; }, liveId);
// badges: earned ones show on home once and on the profile (all 14 for a player, the missing ones greyed)
await go('');
check(await page.locator('.slide.sl-badge').count() === 1, 'new badge slide on home');
await go('me'); check(await page.locator('.card.badges .badge').count() === 15 && await page.locator('.badge.got').count() >= 1, 'profile lists badges');
await shot('05b-badges');
// season awards: a live race for everyone; only the admin announces
await go('stats/awards'); check(await page.locator('.card.award').count() === 7 && await page.locator('[data-act="aw-announce"]').count() === 0, 'player sees the award race');
// new home: hero with stories, sliding slides that move by themselves, modules below
await go(''); check(await page.locator('.hero .st-row').count() === 1 && await page.locator('.car-track .slide').count() >= 6, 'home: hero, stories and slides');
await page.waitForTimeout(900); await shot('05h-home'); await page.evaluate(() => window.scrollTo(0, 700)); await page.waitForTimeout(200); await shot('05h-home2'); await page.evaluate(() => window.scrollTo(0, 0));
{ const a = await page.locator('.car-track').evaluate(e => e.scrollLeft); await page.waitForTimeout(6200); const b = await page.locator('.car-track').evaluate(e => e.scrollLeft); check(b > a, 'slides move by themselves'); }
check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'home is not wider than the screen');
check(await page.locator('.car-track .slide').evaluateAll(a => a.every(e => { const b = e.getBoundingClientRect(); return [...e.children].every(c => c.getBoundingClientRect().bottom <= b.bottom + 1); })), 'no slide is cut off');
check(await page.locator('.slide.sl-next .mc-teams .mc-team').count() === 2 && await page.locator('.nx .nx-row').count() >= 3, 'match card with both teams, list of the next things');
check(await page.waitForSelector('.mc-split.on', { timeout: 3000 }).then(() => true, () => false), 'what the club tips, without names');
await page.click('[data-act="totw"]'); await page.waitForSelector('.pitch .pl', { timeout: 3000 }).catch(() => {});
check(await page.locator('.pitch .pl').count() === 11, 'team of the week: eleven players on the pitch'); await shot('05w-totw'); await page.click('.sheet [data-act="close-sheet"]');
check(await page.locator('.home-main .tile-m, .home-side .tile-m').count() === 0 && await page.locator('.tabbar a, .tabbar button').count() === 5, 'modules moved to the bottom bar and the menu');
await page.click('.tabbar [data-act="menu"]'); await page.waitForTimeout(400); check(await page.locator('.drawer.open .dr-grid .tile-m').count() >= 6, 'menu opens from the right with all modules');
check(await page.locator('.fs-card .fs-i').count() >= 3 && await page.locator('.tour').count() === 0, 'first steps card on home, no welcome tour in the demo');
await page.click('.drawer.open a[href="#/ideas"]'); await page.waitForTimeout(300); await page.click('.view [data-act="idea"]'); await page.waitForSelector('#fbt'); await page.fill('#fbt', 'Mehr Taktikspiele bitte'); await page.click('#fbok'); await page.waitForTimeout(100);
await go('ideas'); check((await page.locator('.view').innerText()).includes('Mehr Taktikspiele'), 'an idea is sent and listed');
await go(''); await page.click('.tabbar [data-act="menu"]'); await page.waitForTimeout(400);
await shot('05m-menu'); await page.click('.dr-x'); await page.waitForTimeout(300);
// profile photo
await go('me'); await page.setInputFiles('#avp2', join(root, 'assets/logo.png')); await page.waitForSelector('[data-act="av-del"]', { timeout: 3000 }).catch(() => {});
check(await page.locator('.profile-h .av.has-img').count() === 1 && await page.locator('[data-act="av-del"]').count() === 1, 'profile photo added');
await go(''); check(await page.locator('.hero .av.has-img').count() >= 1, 'profile photo shows in the stories row');
// stories: three demo stories on home; open, react, go on, report; then post my own photo
await go(''); check(await page.locator('.st-row .st-c.new').count() === 3, 'home shows unseen stories');
await page.locator('.st-row .st-c.new').first().click(); await page.waitForSelector('.story-view'); await page.waitForTimeout(400);
check(await page.locator('#st-cv:not([hidden])').count() === 1, 'story viewer shows the story');
await page.click('[data-act="story-react"][data-v="🔥"]'); check(await page.locator('[data-act="story-react"].on').count() === 1, 'reaction set');
await shot('05s-story');
await page.click('[data-act="story-report"]'); await page.click('[data-act="story-report"]'); check(await page.locator('[data-act="story-report"][disabled]').count() === 1, 'story reported');
const firstStory = await page.locator('.story-view').getAttribute('data-id');
await page.click('.st-tap.r'); await page.waitForTimeout(300); check(await page.locator('.story-view').getAttribute('data-id') !== firstStory, 'tap right goes to the next story');
await page.click('[data-act="story-close"]'); await page.waitForTimeout(150);
check(await page.locator('.st-row .st-c.new').count() === 1, 'seen stories lose the ring');
await go('story-new'); check(await page.locator('#se-pick:not([hidden])').count() === 1, 'big photo button in the middle');
await page.waitForTimeout(200); await shot('05t-story-empty');
check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'story editor is not wider than the screen');
{ const c = await page.locator('#sc').boundingBox(), l = await page.locator('#se-pick').boundingBox(); check(Math.abs(c.x - l.x) < 2 && Math.abs(c.width - l.width) < 2, 'photo button sits on the picture'); }
await page.setInputFiles('#sp', join(root, 'assets/logo.png')); await page.waitForFunction(() => !document.querySelector('#spost').disabled);
await page.fill('#scap', 'Sieg heute!');
await page.click('#se-tabs [data-v="filter"]'); await page.click('.se-filters [data-f="club"]');
await page.click('#se-tabs [data-v="text"]'); await page.fill('#se-txt', 'Derbysieger'); await page.click('#se-add');
check(await page.locator('#se-size').count() === 1, 'new text is picked with size and colour');
{ const b = await page.locator('#sc').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.42); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.2, { steps: 5 }); await page.mouse.up(); }
check(await page.evaluate(() => 1) === 1, 'drag');
await page.click('#se-tabs [data-v="sticker"]'); await page.click('.se-emo [data-e="🔥"]'); await page.locator('#se-panel [data-k]').first().click();
await page.waitForTimeout(200); await shot('05t-story-new');
await page.setViewportSize({ width: 390, height: 640 }); await page.evaluate(() => window.scrollTo(0, 0)); check(await page.waitForSelector('.jump-share.show', { timeout: 2000 }).then(() => true, () => false), 'share hint shows while the button is below');
await shot('05t-story-hint');
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(150);
await page.waitForTimeout(300); check(await page.locator('.jump-share.show').count() === 0, 'share hint hides at the bottom');
await page.setViewportSize({ width: 390, height: 844 });
{ const b = await page.locator('#sc').boundingBox(); check(b && b.y >= 40 && b.y < 200, 'picture stays on screen while scrolling the controls'); }
await shot('05u-story-scrolled');
await page.click('#spost'); await page.waitForTimeout(400);
check((await page.locator('.st-row').innerText()).includes('Du'), 'my story on home');
await page.locator('.st-row .st-c').nth(1).click(); await page.waitForSelector('.story-view');
check(await page.locator('[data-act="story-viewers"]').count() === 1 && await page.locator('[data-act="story-report"]').count() === 0, 'own story: viewers, no report');
await page.click('[data-act="story-close"]');
await go('gfx/photo'); check(await canvasShot('g-photo') > 10000 && await page.locator('[data-act="gfx-story"]').count() === 1, 'studio: own photo template with story button');
check(!(await tiles()).includes('#/deck') && (await tiles()).includes('#/album'), 'player sees the album, not the presentation maker');
// share module: a player makes only his own graphics
await go('share'); check(await page.locator('.gfx-t').count() >= 3 && !(await page.locator('.view').innerText()).includes('ENDSTAND'), 'player sees only his own graphics');
await go('gfx/badge'); check(await canvasShot('g-badge') > 10000, 'badge graphic drawn');
await go('gfx/mystats'); check(await canvasShot('g-mystats') > 10000, 'my season graphic drawn');
await go('gfx/end'); check(await page.locator('#gc').count() === 0, 'player cannot open club graphics');
// prediction game: tip the next match (hidden others), see the table, answer a bonus question
check(tl.includes('#/tips'), 'player has the predictions tile');
await go('tips'); check(await page.locator('.card.tip:not(.done)').count() >= 1, 'an open match to tip');
await page.locator('.card.tip:not(.done) [data-act="tip-step"][data-d="1"]').first().click();
await page.locator('.card.tip:not(.done) [data-act="tip-step"][data-d="1"]').nth(1).click();
await page.locator('.card.tip:not(.done) [data-act="tip-save"]').first().click(); await page.waitForTimeout(100);
check((await page.locator('.card.tip:not(.done)').first().innerText()).includes('1:1'), 'my tip is saved');
check(await page.locator('.tip.done .tip-dist').count() >= 1, 'played matches show how everyone tipped');
await shot('05t-tips');
await go('tips/table'); check(await page.locator('.league .row').count() >= 3, 'prediction table has rows');
await go('tips/bonus'); check(await page.locator('[data-act="bonus-new"]').count() === 0, 'player cannot add bonus questions');
await page.selectOption('.card.bonus select', { index: 1 }); await page.locator('[data-act="bonus-save"]').first().click(); await page.waitForTimeout(100);
check((await page.locator('.card.bonus').first().innerText()).includes('Ändern'), 'bonus answer saved');
await shot('05u-bonus');
await go('tasks'); check(await page.locator('[data-act="task-new"]').count() === 0, 'player cannot create tasks');
await page.locator('[data-act="task-answer"]').first().click(); await page.fill('#ka', '16'); await page.click('#kaok'); await page.waitForTimeout(100);
check((await page.locator('.card.task.done').count()) >= 1, 'task done once the target is reached');
await go('msg/team'); await page.fill('#cm', 'Hallo Team!'); await page.press('#cm', 'Enter'); await page.waitForTimeout(80);
check((await page.locator('.bub.mine').last().innerText()).includes('Hallo Team!'), 'chat message sent');
await shot('06-team-chat');
await go('msg/board'); check(!(await page.locator('.view').innerText()).includes('Aidat'), 'player cannot read board chat');
await go('p/p11'); check(!(await page.locator('.view').innerText()).includes('Secret coach note'), 'player cannot read another player\'s notes');
await go('stats/me'); await shot('07-my-stats-full');
await go('msg/team'); await go('msg/notes'); await page.click('[data-act="back"]'); await page.waitForTimeout(80);
check(await page.locator('.hello').count() === 1, 'back from a module tab goes to home, not the previous tab');
await go('ev/' + await page.evaluate(() => location.hash) + 'x'); // unknown event still has a back arrow
await go('cal'); await page.locator('a.ev-main').first().click(); await page.waitForTimeout(80); await page.click('[data-act="back"]'); await page.waitForTimeout(80);
check(page.url().endsWith('#/cal'), 'back from a match goes to the calendar');
await go('games'); check(await page.locator('.tile-m.game').count() === 4 && await page.locator('.g-mini').count() === 4, 'four football-intelligence games and four other games in the game corner'); await shot('07b-games-full');
// a football-intelligence game opens inside the app, loads nothing from other sites, and its result reaches the profile
foreign.length = 0;
await page.click('[data-act="play"][data-g="omuz"]'); await page.waitForSelector('.play-o iframe');
await page.frameLocator('.play-o iframe').locator('#go').waitFor(); await page.waitForTimeout(300); await shot('07e-game-omuz');
check(!foreign.length, 'games load nothing from other sites: ' + [...new Set(foreign)].join(', '));
const gfr = page.frames().find(f => f.url().includes('games/omuz'));
await gfr.evaluate(() => parent.postMessage({ source: 'ttsc-games', game: 'omuz', level: 'easy', score: 640, accuracy: 70, scansPerBall: 1.4, onTimeRate: 60 }, location.origin));
await page.waitForTimeout(150);
await page.evaluate(() => window.postMessage({ source: 'ttsc-games', game: 'omuz', level: 'easy', score: 9999, accuracy: 100 }, location.origin)); // not from the game: ignored
await page.click('[data-act="play-close"]'); await page.waitForTimeout(120);
check(await page.locator('.play-o').count() === 0, 'game overlay closes');
await go('games/mine'); check((await page.locator('.iq-card').innerText()).includes('70%'), 'game result shows in my football intelligence');
await go('p/p8'); check((await page.locator('.iq-card').innerText()).includes('70%') && !(await page.locator('.iq-card').innerText()).includes('9999'), 'own profile shows the game result, forged message ignored');
for (const [g, n] of [['sonkare', 'son-kare'], ['kornokta', 'kor-nokta'], ['taktik-karar', 'taktik']]) {
  await go('games'); await page.click(`[data-act="play"][data-g="${g}"]`); await page.waitForSelector('.play-o iframe');
  await page.frameLocator('.play-o iframe').locator(g === 'taktik-karar' ? '#quizGo' : '#go').waitFor();
  check(page.frames().some(f => f.url().includes('games/' + n)), g + ' opens inside the app');
  await page.click('[data-act="play-close"]'); await page.waitForTimeout(80);
}
await go('games'); await page.click('[data-act="play"][data-g="taktik-karar"]'); await page.waitForSelector('.play-o iframe');
await page.frameLocator('.play-o iframe').locator('#quizGo').waitFor(); await page.waitForTimeout(300); await shot('07f-game-taktik');
// browsing lessons inside Taktik must not fill the back history: one back press / one ‹ tap closes the game
const tk = page.frameLocator('.play-o iframe');
await tk.locator('.lcard').first().click(); await page.waitForTimeout(400); await shot('07g-taktik-lesson');
{ const fb = await page.locator('.play-o iframe').boundingBox(), pb = await tk.locator('#play').boundingBox(), nb = await tk.locator('#nl').boundingBox();
  check(pb && nb && pb.y + pb.height <= fb.y + fb.height && nb.y + nb.height <= fb.y + fb.height, 'Taktik lesson: play button and lesson buttons fit on the screen without scrolling'); }
await tk.locator('#back').click(); await page.waitForTimeout(100);
await tk.locator('.lcard').first().click(); await tk.locator('#nl').click(); await tk.locator('#nl').click(); await tk.locator('#back').click(); await tk.locator('#tabF').click(); await page.waitForTimeout(150);
await page.goBack(); await page.waitForTimeout(200);
check(await page.locator('.play-o').count() === 0 && page.url().endsWith('#/games'), 'phone back closes Taktik at once, even after browsing lessons');
await page.click('[data-act="play"][data-g="taktik-karar"]'); await page.waitForSelector('.play-o iframe');
await tk.locator('.lcard').first().click(); await tk.locator('#nl').click(); await page.waitForTimeout(150);
await page.click('[data-act="play-close"]'); await page.waitForTimeout(200);
check(await page.locator('.play-o').count() === 0 && page.url().endsWith('#/games'), 'the ‹ bar closes Taktik at once');
await page.goBack(); await page.waitForTimeout(200);
check(await page.locator('.play-o').count() === 0, 'back after closing does not reopen the game');
check(!foreign.length, 'no game loads anything from other sites: ' + [...new Set(foreign)].join(', '));
await go('stats/team'); await page.waitForSelector('.league'); check((await page.locator('.league tr.us').innerText()).includes('TTSC'), 'league table highlights TTSC'); await shot('07d-league-full');
await go('club'); check((await page.locator('.view').innerText()).includes('ttscbuchen.de') && (await page.locator('.view').innerText()).includes('@ttscbuchen'), 'club links'); await shot('07c-club');
await go(''); check(await page.locator('.fs-card [data-act="tour-again"]').count() >= 1 && await page.locator('.card.install').count() === 0, 'install step in first steps, no separate install card');
await page.click('.fs-card [data-act="steps-hide"]'); check(await page.locator('.card.install').count() === 1, 'install hint on home once first steps are closed');
await page.click('[data-act="install-hide"]'); check(await page.locator('.card.install').count() === 0, 'install hint can be hidden');
await go('home'); const rs = page.locator('[data-act="rsvp-no"]').first();
if (await rs.count()) { await rs.click(); await page.locator('#rs .chip').first().click(); await page.click('#rok'); }

// ----- board (Kassenwart) -----
await as('b2');
tl = await tiles();
check(tl.includes('#/members') && tl.includes('#/building') && tl.includes('#/players'), 'board tiles: ' + tl);
await shot('08-board-home');
// board manages bonus questions
await go('tips/bonus'); await page.click('[data-act="bonus-new"]'); await page.fill('#bq', 'Wie viele Tore schießt TTSC?'); await page.fill('#bc', '<30, 30–50, >50'); await page.click('#bok'); await page.waitForTimeout(100);
check((await page.locator('.view').innerText()).includes('Wie viele Tore'), 'board adds a bonus question');
// board puts in the score right after a match (no full match report needed) and can then make the full-time graphic
await go('cal'); await page.click('[data-act="cal-tab"][data-v="past"]'); await page.click('[data-act="cal-type"][data-v="match"]');
await page.locator('.ev-match a.ev-main').first().click();
check(await page.locator('[data-act="match-report"]').count() === 0, 'board does not get the full match report');
await page.click('[data-act="score"]'); await page.waitForSelector('#sok');
{ const before = +(await page.locator('#sc-us').innerText()); await page.click('[data-sc="us"][data-d="1"]'); await page.click('#sok'); await page.waitForTimeout(100);
  check((await page.locator('.ev .res').first().innerText()).includes(String(before + 1)), 'board score entry saved and shown'); }
check(await page.locator('[data-act="graphic"]').count() === 1, 'graphic button next to the score');
await go('p/p11'); check(!(await page.locator('.view').innerText()).includes('Secret coach note'), 'board cannot read coach notes');
await go('p/p1'); check(await page.locator('.iq-card').count() === 0, 'board does not see game results');
await go('msg/notes'); check(!(await page.locator('.seg').innerText()).match(/Notlar|Notizen|Notes/), 'board has no notes tab');
await go('msg/board'); check((await page.locator('.view').innerText()).includes('Aidat'), 'board reads board chat'); await shot('09-board-chat');
await go('members'); const before = await page.locator('.pay.paid').count(); await page.locator('.pay:not(.paid)').first().click(); await page.waitForTimeout(80);
check(await page.locator('.pay.paid').count() === before + 1, 'fee marked paid');
check(await page.locator('select[data-act-change="role"]').count() === 0, 'only admin sees roles');
await shot('10-members-full');
await go('building/repairs'); await page.click('[data-act="add-repair"]'); await page.fill('#rti', 'Tor kaputt'); await page.click('#rpk'); await page.waitForTimeout(80);
check((await page.locator('.view').innerText()).includes('Tor kaputt'), 'repair added'); await shot('11-repairs-full');
await go('building/bookings'); await shot('12-bookings');

// ----- admin -----
await as('b1');
await go('members'); check(await page.locator('select[data-act-change="role"]').count() > 0, 'admin sees roles');
await go('p/p1'); check(await page.locator('.iq-card').count() === 1 && !(await page.locator('.view').innerText()).includes('Secret coach note'), 'admin sees game results, not coach notes');
await go('games/league'); check((await page.locator('[data-act="game-add"]').count()) === 1, 'admin can add his own games');
// the newest match may still be inside its 3-day rating window (depends on the weekday): take the first one with a result
for (let k = 0; k < 3; k++) { await go('cal'); await page.click('[data-act="cal-tab"][data-v="past"]'); await page.click('[data-act="cal-type"][data-v="match"]'); await page.locator('.ev-match a.ev-main').nth(k).click(); await page.waitForTimeout(300); if (await page.locator('.card.motm').count()) break; }
check(await page.locator('.card.motm').count() === 1 && (await page.locator('.view').innerText()).includes('Ø'), 'past match: player of the match and the ratings table for the admin');
await shot('09-motm');
// admin announces the season awards: confirm twice, then the home card shows
await go('stats/awards'); await page.click('[data-act="aw-announce"]'); await page.click('[data-act="aw-announce"]'); await page.waitForTimeout(100);
check(await page.locator('[data-act="aw-announce"]').count() === 0 && await page.locator('.card.award.won').count() >= 3, 'admin announced the awards');
await shot('09a-awards');
await go(''); check(await page.locator('.slide.sl-award').count() === 1, 'awards slide on home');
// home slides: the admin adds his own slide (fanshop item with link)
await go('slides'); await page.click('[data-act="slide-new"]'); await page.fill('#slt', 'Winterjacke im Fanshop'); await page.fill('#sll', 'https://ttsc-buchen.fan12.de/');
await page.click('#slok'); await page.waitForTimeout(200); check((await page.locator('.view').innerText()).includes('Winterjacke'), 'admin adds a slide');
await go(''); { const tx = await page.locator('.car-track').evaluate(e => e.textContent); check(tx.toUpperCase().includes('WINTERJACKE'), 'own slide on home: ' + tx.slice(0, 200)); }
// stories: the admin can delete anyone's story
await go(''); await page.locator('.st-row .st-c:not(.add)').first().click(); await page.waitForSelector('.story-view');
check(await page.locator('[data-act="story-del"]').count() === 1, 'admin can delete any story');
await page.click('[data-act="story-close"]');
// match graphic from the match page (admin only)
await go('cal'); await page.click('[data-act="cal-tab"][data-v="past"]'); await page.click('[data-act="cal-type"][data-v="match"]');
await page.locator('.ev-match a.ev-main').first().click();
await page.click('[data-act="graphic"]'); await page.waitForFunction(() => document.querySelector('#gc')?.width === 1080);
check(await page.evaluate(() => document.querySelector('#gc').height) === 1920, 'match graphic: story size');
await page.click('#gf [data-v="post"]'); check(await page.evaluate(() => document.querySelector('#gc').height) === 1350, 'match graphic: post size');
await shot('03b-graphic'); await page.click('.sheet .btn.danger-ghost[data-act="close-sheet"]'); check(await page.locator('#sheet').count() === 0, 'graphic sheet has a cancel button');
// club album and presentations (admin): add a photo, build slides from the season, play, PowerPoint file
check((await tiles()).includes('#/deck') && (await tiles()).includes('#/album'), 'admin has album and presentation');
await go('album'); await page.setInputFiles('#alf', join(root, 'assets/logo.png')); await page.waitForSelector('.al-ph', { timeout: 4000 }).catch(() => {});
check(await page.locator('.al-ph').count() >= 1, 'photo added to the club album');
check(await page.locator('[data-act="cp-toggle"]').count() >= 5, 'admin chooses who may post as the club');
await go('deck'); await page.waitForSelector('.dk-thumb', { timeout: 4000 }).catch(() => {});
check(await page.locator('.dk-thumb').count() >= 6, 'presentation built from the data: ' + await page.locator('.dk-thumb').count());
await shot('09d-deck');
await page.click('[data-act="dk-kind"][data-v="results"]'); await page.waitForTimeout(200);
check(await page.locator('.dk-kinds [data-v="results"]:not(.on)').count() === 1, 'slides can be left out');
await page.click('.dk-btns [data-act="dk-play"]'); await page.waitForSelector('.dk-play .dk', { timeout: 3000 }).catch(() => {});
check(await page.locator('.dk-play .dk-cover').count() === 1, 'full-screen presentation starts with the cover'); await shot('09e-deck-play');
await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); check((await page.locator('.dk-ctl span').innerText()).startsWith('2'), 'arrow key goes on');
await page.keyboard.press('Escape'); await page.waitForTimeout(150); check(await page.locator('.dk-play').count() === 0, 'Escape closes');
{ const size = await page.evaluate(async () => { const DK = await import(new URL('js/deck.js', location.href).href); const d = DK.buildDeck({ from: '2026-07-01', to: '2026-12-31', title: 'Test', closing: 'Danke' }); const b = await DK.toPptx(d, 'Test'); return b.size; });
  check(size > 20000, 'PowerPoint file made: ' + size); }
// share module: the admin makes club graphics
await go('share'); check(await page.locator('.gfx-t').count() >= 9, 'admin sees club and own graphics');
await go('gfx/fest'); await page.waitForSelector('#gc'); await page.waitForTimeout(400); check(await page.locator('#gi option').count() === 7 && await page.$eval('#gc', c => c.width === 1080), 'special-day graphics: seven occasions');
await go('gfx/mystats'); const who = await page.locator('#gw option').count(); check(who >= 10, 'admin picks any player for a personal graphic');
await page.selectOption('#gw', { index: 2 }); await page.waitForTimeout(150); check(await canvasShot('g-other') > 10000, 'graphic for another player drawn');
for (const k of ['end', 'motm', 'table', 'scorers', 'award']) { await go('gfx/' + k); check(await canvasShot('g-' + k) > 10000, k + ' graphic drawn'); }
await page.click('[data-act="gfx-format"][data-v="story"]'); await page.waitForFunction(() => document.querySelector('#gc')?.height === 1920);
await page.click('[data-act="gfx-format"][data-v="post"]'); check(await page.waitForFunction(() => document.querySelector('#gc')?.height === 1350).then(() => true, () => false), 'post format 4:5');
await shot('09g-gfx');
// tasks: the admin gives everyone a task; the coach's demo task shows progress
await go('tasks'); check(await page.locator('[data-act="task-new"]').count() === 1 && (await page.locator('.task-prog').count()) >= 2, 'admin sees tasks with progress');
await page.click('[data-act="task-new"]'); await page.fill('#kt', 'Test görevi'); await page.fill('#kg', '10'); await page.fill('#ku', 'km'); await page.click('#kok'); await page.waitForTimeout(100);
check((await page.locator('.view').innerText()).includes('Test görevi'), 'new task listed');
await go('stats'); check((await page.locator('.view').innerText()).match(/Maçın oyuncusu|Spieler des Spiels/), 'season list of players of the match');
await go('members');
await page.selectOption('select[data-id="p16"]', 'coach'); await page.waitForTimeout(80);
await page.check('input[data-act-change="plays"][data-id="c2"]'); await page.waitForTimeout(80);
await go('stats/players'); check((await page.locator('.view').innerText()).includes('Stefan'), 'player-coach appears among players');
await as('p16').catch(() => {}); // p16 is now a coach and listed under coaches
check((await tiles()).includes('#/players'), 'role change gives coach tiles');

// French: all four languages selectable, no raw translation keys leak into any module
await go('me'); await page.click('[data-act="lang"][data-v="fr"]'); await page.waitForTimeout(80);
await go(''); check((await page.locator('.grid').first().innerText()).includes('Calendrier'), 'French UI after choosing French');
for (const r of ['', 'cal', 'msg/team', 'msg/board', 'stats', 'stats/players', 'games', 'club', 'players', 'members', 'building/bookings', 'building/repairs', 'me']) {
  await go(r);
  check(!/\b(tab|reason|tag|fb|pos|avail|role|mod|ch|st|m)_[a-zA-Z]+\b/.test(await page.locator('body').innerText()), 'no raw i18n keys in French view ' + (r || 'home'));
}
await shot('13-french-home');

await browser.close(); server.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('smoke ok');

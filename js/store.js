// Data layer. Everything the screens need goes through these functions.
// Two backends behind the same functions:
//   * server mode (default): Supabase; data is loaded after login, every change is written through
//   * demo mode: invented data in this browser only (login screen → demo)
import * as R from './remote.js';

const KEY = 'ttsc-team-v2';
const MODE_KEY = 'ttsc-mode';
const CACHE_KEY = 'ttsc-cache';
export const TODAY = () => new Date().toISOString().slice(0, 10);

let db = null;
let mode = 'server';
const listeners = new Set(), errListeners = new Set();
export const onChange = fn => listeners.add(fn);
export const onError = fn => errListeners.add(fn);
export const isDemo = () => mode === 'demo';
export const status = { loading: false, error: null };
const emit = () => listeners.forEach(fn => fn());

function persist() {
  if (mode === 'demo') { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* private mode */ } }
  else saveSeen();
  emit();
}
// run a server write after the screen already shows the change; on failure reload the truth
function W(fn) {
  if (mode !== 'server') return;
  Promise.resolve().then(fn).catch(e => { errListeners.forEach(f => f(e)); reload(); });
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36));

export function load() {
  try { mode = localStorage.getItem(MODE_KEY) === 'demo' || !R.configured() ? 'demo' : 'server'; } catch (e) { mode = 'demo'; }
  if (mode === 'demo') {
    db = null;
    try { const raw = localStorage.getItem(KEY); if (raw) db = JSON.parse(raw); } catch (e) { db = null; }
    if (!db || db.v !== 2 || !db.users?.length) db = seed();
  } else {
    db = emptyDb();
    // start from the last copy on this phone, so the app opens instantly and works offline; then refresh
    if (R.userId()) { try { const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); if (c && c.session?.userId === R.userId()) db = { ...c, seen: db.seen }; } catch (e) { /* ignore */ } reload(); }
    else if (/access_token=|error_description=/.test(location.hash)) {
      R.takeLinkLogin().then(ok => { if (ok) { db.session.userId = R.userId(); emit(); reload(); } })
        .catch(e => errListeners.forEach(f => f(e)));
    }
  }
  return db;
}
export function useDemo(on) {
  try { on ? localStorage.setItem(MODE_KEY, 'demo') : localStorage.removeItem(MODE_KEY); } catch (e) { /* ignore */ }
  load(); emit();
}
export function resetDemo() { db = seed(); persist(); }
export const data = () => db;
// small per-device settings (e.g. a dismissed hint)
export const pref = k => { try { return localStorage.getItem('ttsc-pref-' + k); } catch (e) { return null; } };
export const setPref = (k, v) => { try { localStorage.setItem('ttsc-pref-' + k, v); } catch (e) { /* ignore */ } };

function emptyDb() {
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem('ttsc-seen') || '{}'); } catch (e) { seen = {}; }
  return { v: 2, session: { userId: R.userId() }, users: [], events: [], rsvp: {}, attendance: {}, stats: {}, availability: {}, notes: [], self: [], messages: [], members: [], bookings: [], repairs: [], invites: [], games: [], seen, loaded: false };
}
// save without redrawing (the story viewer must not jump)
function saveQuiet() { if (mode === 'demo') { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* full */ } } }
function saveSeen() { try { localStorage.setItem('ttsc-seen', JSON.stringify(db.seen)); } catch (e) { /* ignore */ } }

// ---------- server: load everything this person may see ----------
const hm = t => (t || '').slice(0, 5);
let loading = null;
export function reload() {
  if (mode !== 'server' || !R.userId()) return Promise.resolve();
  if (loading) return loading;
  status.loading = true;
  // a table the person may not see comes back empty (not an error), so any error is real: show it, don't guess
  const q = (t, x) => R.select(t, x);
  // tables added later: an older database without them must not break the app
  const qNew = (t, x) => R.select(t, x).catch(e => (e.status === 404 || /does not exist|schema cache/i.test(e.message) ? [] : Promise.reject(e)));
  loading = Promise.all([
    q('profiles', 'select=*'), q('availability'), q('events', 'select=*&order=date'), q('rsvps'), q('attendance'), q('match_stats'),
    q('notes', 'select=*&order=created_at'), q('self_ratings'), q('messages', 'select=*&order=created_at.desc&limit=500'),
    q('members', 'select=*'), q('fees'), q('bookings'), q('repairs'), q('invites'), qNew('season_stats', 'select=*&order=apps.desc,minutes.desc'), qNew('app_config'),
    qNew('game_results', 'select=*&order=created_at.desc&limit=3000'), qNew('game_plays', 'select=*&order=at.desc&limit=5000'),
    qNew('match_ratings', 'select=event_id,rater_id,player_id,rating'), R.rpc('rating_summary').catch(() => []),
    qNew('tasks', 'select=*&order=created_at.desc&limit=500'), qNew('task_done', 'select=*'),
    R.rpc('iq_week_board', { d: weekStart(0) }).catch(() => []), R.rpc('iq_week_board', { d: weekStart(-1) }).catch(() => []),
    qNew('predictions', 'select=*'), qNew('bonus_questions', 'select=*&order=created_at'), qNew('bonus_answers', 'select=*'), qNew('badges', 'select=*'), qNew('stories', 'select=*&order=created_at'), qNew('story_views', 'select=*'), qNew('story_reactions', 'select=*'), qNew('story_reports', 'select=*'), qNew('slides', 'select=*&order=created_at.desc'), qNew('avatars', 'select=*'), qNew('album', 'select=*&order=day.desc,created_at.desc'), qNew('duel', 'select=*'), qNew('feedback', 'select=*&order=created_at.desc&limit=200'),
  ]).then(([profiles, avail, events, rsvps, att, mstats, notes, selfs, msgs, members, fees, bookings, repairs, invites, season, config, games, plays, ratings, rateSum, tasks, taskDone, iqNow, iqLast, tips, bonusQ, bonusA, badges, stories, sViews, sReacts, sReports, slides, avatars, album, duel, feedback]) => {
    const n = emptyDb(); n.seen = db.seen;
    n.users = profiles.map(p => ({ id: p.id, name: p.name, role: p.role, num: p.num || 0, pos: p.pos || 'MF', lang: p.lang, title: p.title || '', plays: !!p.plays }));
    avail.forEach(a => { n.availability[a.player_id] = { s: a.status, at: a.updated_at }; });
    n.events = events.map(e => ({ id: e.id, type: e.type, title: e.title || '', opponent: e.opponent || '', home: !!e.home, date: e.date, time: hm(e.time), place: e.place || '', note: e.note || '', result: e.result_us == null ? null : { us: e.result_us, them: e.result_them }, live: e.live || null }));
    rsvps.forEach(r => { (n.rsvp[r.event_id] ||= {})[r.player_id] = { s: r.status, reason: r.reason || '', text: r.text || '', at: r.updated_at }; });
    att.forEach(a => { (n.attendance[a.event_id] ||= {})[a.player_id] = a.present; });
    mstats.forEach(m => { (n.stats[m.event_id] ||= {})[m.player_id] = { min: m.minutes, g: m.goals, a: m.assists, y: m.yellow, r: m.red }; });
    n.notes = notes.map(x => ({ id: x.id, kind: x.kind, from: x.from_id, to: x.kind === 'toCoach' ? 'coaches' : x.to_id, eid: x.event_id, good: x.good, improve: x.improve, tags: x.kind === 'toCoach' ? x.tags : undefined, text: x.text || '', at: x.created_at }));
    n.self = selfs.map(x => ({ id: x.player_id + x.event_id, pid: x.player_id, eid: x.event_id, rating: x.rating, good: x.good, improve: x.improve, text: x.text || '', at: x.created_at }));
    n.messages = msgs.reverse().map(m => ({ id: m.id, ch: m.channel, from: m.from_id, text: m.text, at: m.created_at }));
    const fee = {}; fees.forEach(f => { (fee[f.member_id] ||= {})[f.year] = f.paid_on; });
    n.members = members.map(m => ({ id: m.id, name: m.name, type: m.type, since: m.since, userId: m.user_id, fees: fee[m.id] || {} }));
    n.bookings = bookings.map(b => ({ id: b.id, title: b.title, date: b.date, time: hm(b.time), who: b.who || '', note: b.note || '' }));
    n.repairs = repairs.map(r => ({ id: r.id, title: r.title, text: r.text || '', status: r.status, by: r.reported_by, at: r.created_at }));
    n.games = games.map(g => ({ id: g.id, pid: g.player_id, game: g.game, level: g.level, score: g.score, acc: g.accuracy, detail: g.detail || {}, at: g.created_at }));
    n.plays = plays.map(p => ({ pid: p.player_id, game: p.game, at: p.at }));
    n.ratings = ratings.map(r => ({ eid: r.event_id, rater: r.rater_id, pid: r.player_id, r: r.rating }));
    n.rateSum = Array.isArray(rateSum) ? rateSum : [];
    n.tasks = tasks.map(k => ({ id: k.id, title: k.title, body: k.body || '', unit: k.unit || '', target: k.target != null ? +k.target : null, due: k.due, players: k.players, by: k.created_by, at: k.created_at }));
    const board = rows => (Array.isArray(rows) ? rows : []).map(r => ({ pid: r.player_id, name: r.name, points: r.points, games: r.games, plays: r.plays }));
    n.iqBoard = { now: board(iqNow), last: board(iqLast) };
    n.tips = tips.map(x => ({ eid: x.event_id, uid: x.user_id, name: x.name || '', us: x.us, them: x.them, joker: x.joker }));
    n.bonusQ = bonusQ.map(q => ({ id: q.id, q: q.question, choices: q.choices, points: q.points, closes: q.closes, answer: q.answer }));
    n.stories = stories.map(x => ({ id: x.id, uid: x.user_id, name: x.name, path: x.path, caption: x.caption || '', at: x.created_at, until: x.expires_at, club: !!x.club }));
    n.storyViews = sViews.map(x => ({ sid: x.story_id, uid: x.user_id, name: x.name, at: x.at }));
    n.storyReacts = sReacts.map(x => ({ sid: x.story_id, uid: x.user_id, name: x.name, emoji: x.emoji }));
    n.storyReports = sReports.map(x => ({ sid: x.story_id, uid: x.user_id }));
    n.album = album.map(a => ({ id: a.id, path: a.path, caption: a.caption || '', day: a.day, by: a.by }));
    n.avatars = Object.fromEntries(avatars.map(a => [a.user_id, a.path]));
    n.feedback = feedback.map(f => ({ id: f.id, uid: f.user_id, name: f.name || '', kind: f.kind, text: f.text, done: !!f.done, at: f.created_at }));
    n.duel = Object.fromEntries(duel.map(d => [d.user_id, { ...d.data, xp: d.xp }]));
    n.slides = slides.map(x => ({ id: x.id, title: x.title, sub: x.sub || '', link: x.link || '', path: x.path || null, until: x.until }));
    n.badges = badges.map(b => ({ uid: b.user_id, key: b.key, at: b.at }));
    n.bonusA = bonusA.map(a => ({ qid: a.question_id, uid: a.user_id, name: a.name || '', answer: a.answer }));
    n.taskDone = taskDone.map(d => ({ tid: d.task_id, pid: d.player_id, amount: d.amount != null ? +d.amount : null, note: d.note || '', at: d.done_at }));
    n.invites = invites;
    n.season = season;
    n.config = Object.fromEntries(config.map(c => [c.key, c.value]));
    n.loaded = true; db = n; status.error = null; status.fresh = true;
    signAvatars();
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(n)); } catch (e) { /* full or private: fine */ }
  }).catch(e => {
    status.error = e.message;
    if (e.status === 401) { R.signOut(); try { localStorage.removeItem(CACHE_KEY); } catch (x) { /* ignore */ } db = emptyDb(); }
  }).finally(() => { status.loading = false; loading = null; emit(); });
  return loading;
}
// keep data fresh: often while the app is open, and whenever it comes back to the screen
if (typeof window !== 'undefined') {
  setInterval(() => { if (mode === 'server' && R.userId() && document.visibilityState === 'visible') reload(); }, 15000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reload(); });
}

// ---------- session ----------
export const me = () => db.users.find(u => u.id === db.session.userId) || null;
export const signedIn = () => !!db.session.userId;          // server: logged in, maybe still loading / not invited
export const sendCode = email => R.sendCode(email.trim().toLowerCase());
export async function verifyCode(email, code) { const id = await R.verifyCode(email.trim().toLowerCase(), code.trim()); db.session.userId = id; emit(); await reload(); }
export function login(id) { db.session.userId = id; persist(); }   // demo only
export function logout() {
  if (mode === 'server') { R.signOut(); try { localStorage.removeItem(CACHE_KEY); } catch (e) { /* ignore */ } db = emptyDb(); db.session.userId = null; emit(); }
  else { db.session.userId = null; persist(); }
}
export function setUserLang(l) { const u = me(); if (u) { u.lang = l; persist(); W(() => R.update('profiles', 'id=eq.' + u.id, { lang: l })); } }

// ---------- people ----------
export const users = () => db.users.filter(u => u.role !== 'pending');
export const user = id => db.users.find(u => u.id === id);
// everyone who plays: players, and coaches/board members marked as also playing (player-coach)
export const isPlaying = u => !!u && (u.role === 'player' || (!!u.plays && u.role !== 'pending'));
export const players = () => db.users.filter(isPlaying).sort((a, b) => a.num - b.num);
export const coaches = () => db.users.filter(u => u.role === 'coach');
export const isStaff = u => !!u && ['coach', 'board', 'admin'].includes(u.role);
export const isCoach = u => !!u && u.role === 'coach';
export const isBoard = u => !!u && (u.role === 'board' || u.role === 'admin');
export const isAdmin = u => !!u && u.role === 'admin';
// 'member' = club member who is not in the team (supporters, parents, sponsors): matches, stats, games and club info only
export const ROLES = ['member', 'player', 'coach', 'board', 'admin'];
const TEAM = ['player', 'coach', 'board', 'admin'];
export const isTeam = u => !!u && TEAM.includes(u.role);

// Who may open which module. The same rules are enforced on the server (supabase/schema.sql).
const PERMS = {
  cal: ROLES, msg: TEAM, stats: ROLES, games: ROLES, club: ROLES, tips: ROLES, share: ROLES, album: ROLES,
  players: ['coach', 'board', 'admin'], members: ['board', 'admin'], building: ['board', 'admin'],
};
// tasks: everyone who plays, the coaches and the admin
export const can = (u, mod) => !!u && (mod === 'tasks' ? isPlaying(u) || u.role === 'coach' || u.role === 'admin' : mod === 'deck' ? canClub(u) : (PERMS[mod] || []).includes(u.role));
// chat channels: the team chat is for everyone, the board chat only for the board
export const channels = u => isBoard(u) ? ['team', 'board'] : ['team'];
// private notes (coach <-> player) are never visible to the board
export const seesNotes = u => !!u && (u.role === 'player' || u.role === 'coach' || isPlaying(u));
export function setRole(id, role) {
  const x = user(id); if (!x || !ROLES.includes(role)) return;
  x.role = role; if (role === 'player') x.plays = false; persist(); W(() => R.update('profiles', 'id=eq.' + id, { role, plays: x.plays }));
}
export function setPlays(id, plays, { num, pos } = {}) {
  const x = user(id); if (!x) return;
  x.plays = !!plays; if (num) x.num = +num; if (pos) x.pos = pos; persist();
  W(() => R.update('profiles', 'id=eq.' + id, { plays: x.plays, num: x.num || null, pos: x.pos || null }));
}
// demo: the player exists at once; server: an invitation, the player appears after their first login
export function addPlayer({ name, num, pos, lang, email }) {
  if (mode === 'server') return invite({ email, name, num, pos, lang, role: 'player' });
  const p = { id: uid(), name, num: +num || 0, pos, role: 'player', lang: lang || 'de' };
  db.users.push(p); db.availability[p.id] = { s: 'fit', at: TODAY() }; persist(); return p;
}
// people who signed in on their own (QR code / link) and wait for the admin
export const pendingUsers = () => db.users.filter(u => u.role === 'pending');
export function setMyIntro({ name, num }) {
  const u = me(); if (!u) return;
  u.name = name; if (num) u.num = +num; setPref('intro-' + u.id, '1'); persist();
  W(() => R.update('profiles', 'id=eq.' + u.id, { name, num: +num || null }));
}
// admin: give a waiting person a role, name (e.g. as on fussball.de), number and position
export function approve(id, { role, plays, name, num, pos }) {
  const x = user(id); if (!x || !ROLES.includes(role)) return;
  Object.assign(x, { role, plays: role !== 'player' && !!plays, name, num: +num || 0, pos: pos || x.pos });
  persist();
  W(() => R.update('profiles', 'id=eq.' + id, { role, plays: x.plays, name, num: +num || null, pos: (role === 'player' || x.plays) ? pos : null }));
}
export const invites = () => (db.invites || []).filter(i => !db.users.some(u => u.name === i.name && u.role === i.role));
export function invite({ email, name, num, pos, lang, role, plays }) {
  const row = { email: email.trim().toLowerCase(), name, num: +num || null, pos: pos || null, lang: lang || 'de', role, plays: role !== 'player' && !!plays };
  (db.invites ||= []).push(row); persist(); W(() => R.upsert('invites', row, 'email'));
  return null;
}
export const availability = id => db.availability[id] || { s: 'fit' };
export function setAvailability(id, s) {
  db.availability[id] = { s, at: TODAY() }; persist();
  W(() => R.upsert('availability', { player_id: id, status: s, updated_at: new Date().toISOString() }, 'player_id'));
}

// ---------- events ----------
export const events = () => db.events.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
export const event = id => db.events.find(e => e.id === id);
export const isPast = e => e.date < TODAY();
export const upcoming = () => events().filter(e => !isPast(e));
export const pastEvents = () => events().filter(isPast).reverse();
export function addEvent(ev, weeks = 1) {
  const out = [];
  for (let i = 0; i < weeks; i++) {
    const d = new Date(ev.date + 'T12:00:00'); d.setDate(d.getDate() + 7 * i);
    const e = { ...ev, id: uid(), date: d.toISOString().slice(0, 10), result: null };
    db.events.push(e); out.push(e);
  }
  persist();
  W(() => R.insert('events', out.map(e => ({ id: e.id, type: e.type, title: e.title || null, opponent: e.opponent || null, home: e.type === 'match' ? !!e.home : null, date: e.date, time: e.time, place: e.place || null, note: e.note || null, created_by: db.session.userId }))));
  return out;
}
export function deleteEvent(id) {
  db.events = db.events.filter(e => e.id !== id);
  delete db.rsvp[id]; delete db.attendance[id]; delete db.stats[id]; persist();
  W(() => R.remove('events', 'id=eq.' + id));
}

// ---------- answers and attendance ----------
export const rsvp = (eid, pid) => (db.rsvp[eid] || {})[pid] || null;
export function setRsvp(eid, pid, s, reason = '', text = '') {
  (db.rsvp[eid] ||= {})[pid] = { s, reason, text, at: new Date().toISOString() }; persist();
  W(() => R.upsert('rsvps', { event_id: eid, player_id: pid, status: s, reason: s === 'no' ? (reason || 'other') : null, text: text || null, updated_at: new Date().toISOString() }, 'event_id,player_id'));
}
export function rsvpCounts(eid) {
  const c = { yes: 0, no: 0, open: 0 };
  players().forEach(p => { const r = rsvp(eid, p.id); c[r ? r.s : 'open']++; });
  return c;
}
// Confirmed attendance; until a coach confirms, the answer counts as a best guess.
export function attended(eid, pid) {
  const a = db.attendance[eid];
  if (a && pid in a) return a[pid];
  const r = rsvp(eid, pid); return r ? r.s === 'yes' : false;
}
export const attendanceConfirmed = eid => !!db.attendance[eid];
export function setAttendance(eid, map) {
  db.attendance[eid] = map; persist();
  W(() => R.upsert('attendance', Object.entries(map).map(([pid, v]) => ({ event_id: eid, player_id: pid, present: !!v })), 'event_id,player_id'));
}

// ---------- match report ----------
// score only (board/admin right after the match, so the full-time graphic can be made); player stats stay as they are
export function saveScore(eid, result) {
  const e = event(eid); e.result = result; persist();
  W(() => R.update('events', 'id=eq.' + eid, { result_us: result.us, result_them: result.them }));
}
export const matchStats = eid => db.stats[eid] || {};
export function saveMatch(eid, result, stats) {
  const e = event(eid); e.result = result; db.stats[eid] = stats;
  const att = {}; players().forEach(p => { att[p.id] = !!stats[p.id] || rsvp(eid, p.id)?.s === 'yes'; });
  db.attendance[eid] = att; persist();
  W(async () => {
    await R.update('events', 'id=eq.' + eid, { result_us: result.us, result_them: result.them });
    await R.remove('match_stats', 'event_id=eq.' + eid);
    const rows = Object.entries(stats).map(([pid, s]) => ({ event_id: eid, player_id: pid, minutes: s.min, goals: s.g, assists: s.a, yellow: s.y, red: s.r }));
    if (rows.length) await R.insert('match_stats', rows);
    await R.upsert('attendance', Object.entries(att).map(([pid, v]) => ({ event_id: eid, player_id: pid, present: v })), 'event_id,player_id');
  });
}

// ---------- notes and self ratings ----------
// kind: 'coach' (coach -> player, private), 'toCoach' (player -> coaches)
export function addNote(n) {
  const x = { id: uid(), at: new Date().toISOString(), ...n }; db.notes.push(x); persist();
  W(() => R.insert('notes', { id: x.id, kind: x.kind, from_id: x.from, to_id: x.kind === 'coach' ? x.to : null, event_id: x.eid || null, good: x.good || [], improve: x.improve || [], tags: x.tags || [], text: x.text || null }));
}
export function notesFor(viewer, pid) {
  if (!viewer) return [];
  const canSee = n => viewer.role === 'coach' || n.from === viewer.id || n.to === viewer.id;
  return db.notes.filter(n => (n.to === pid || n.from === pid) && canSee(n)).sort((a, b) => b.at.localeCompare(a.at));
}
export function unreadNotes(viewer) {
  const seen = db.seen[viewer.id] || '';
  if (viewer.role === 'coach') return db.notes.filter(n => n.kind === 'toCoach' && n.at > seen);
  return db.notes.filter(n => n.kind === 'coach' && n.to === viewer.id && n.at > seen);
}
// ---------- chat ----------
export const messages = ch => db.messages.filter(m => m.ch === ch).sort((a, b) => a.at.localeCompare(b.at));
export function sendMessage(ch, from, text) {
  const m = { id: uid(), ch, from, text, at: new Date().toISOString() }; db.messages.push(m); persist();
  W(() => R.insert('messages', { id: m.id, channel: ch, from_id: from, text }));
}
export const unreadChat = (u, ch) => db.messages.filter(m => m.ch === ch && m.from !== u.id && m.at > (db.seen[u.id + ':' + ch] || '')).length;
// silent saves: called while a screen renders, must not trigger another render
const quiet = () => { if (mode === 'demo') { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignore */ } } else saveSeen(); };
export function markChatSeen(u, ch) { db.seen[u.id + ':' + ch] = new Date().toISOString(); quiet(); }
export function markSeen(viewer) { db.seen[viewer.id] = new Date().toISOString(); quiet(); }

// ---------- members and fees ----------
export const FEE_YEAR = 2026;
export const FEES = { active: 60, passive: 36, support: 120 };
export const members = () => db.members.slice().sort((a, b) => a.name.localeCompare(b.name));
export const member = id => db.members.find(m => m.id === id);
export function addMember(m) {
  const x = { id: uid(), fees: {}, ...m }; db.members.push(x); persist();
  W(() => R.insert('members', { id: x.id, name: x.name, type: x.type, since: x.since || null, user_id: x.userId || null }));
  return x;
}
export function setFee(id, year, paid) {
  const m = member(id); if (!m) return;
  m.fees[year] = paid ? TODAY() : null; persist();
  W(() => R.upsert('fees', { member_id: id, year, paid_on: paid ? TODAY() : null }, 'member_id,year'));
}
export function memberSummary(year = FEE_YEAR) {
  const ms = db.members, paid = ms.filter(m => m.fees[year]);
  const due = ms.reduce((s, m) => s + (FEES[m.type] || 0), 0), got = paid.reduce((s, m) => s + (FEES[m.type] || 0), 0);
  return { total: ms.length, paid: paid.length, open: ms.length - paid.length, due, got };
}

// ---------- clubhouse: bookings and repairs ----------
export const bookings = () => db.bookings.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
export function addBooking(b) {
  const x = { id: uid(), ...b }; db.bookings.push(x); persist();
  W(() => R.insert('bookings', { id: x.id, title: x.title, date: x.date, time: x.time || null, who: x.who || null, note: x.note || null, created_by: db.session.userId }));
}
export function deleteBooking(id) { db.bookings = db.bookings.filter(b => b.id !== id); persist(); W(() => R.remove('bookings', 'id=eq.' + id)); }
const ORDER = { open: 0, doing: 1, done: 2 };
export const repairs = () => db.repairs.slice().sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.at.localeCompare(a.at));
export function addRepair(r) {
  const x = { id: uid(), status: 'open', at: new Date().toISOString(), ...r }; db.repairs.push(x); persist();
  W(() => R.insert('repairs', { id: x.id, title: x.title, text: x.text || null, status: 'open', reported_by: x.by }));
}
export function setRepairStatus(id, status) {
  const r = db.repairs.find(x => x.id === id); if (!r) return;
  r.status = status; persist(); W(() => R.update('repairs', 'id=eq.' + id, { status, updated_at: new Date().toISOString() }));
}

// ---------- football-intelligence games ----------
// The four training games (games/…) run inside the app and report a finished game with a window message.
export const IQ_GAMES = ['omuz', 'sonkare', 'kornokta', 'taktik-karar'];
const pct = v => Math.max(0, Math.min(100, Math.round(+v || 0)));
export function addGameResult(m) {
  const u = me(); if (!u || !m || !IQ_GAMES.includes(m.game)) return null;
  const acc = m.game === 'kornokta' ? pct((+m.goals || 0) / (+m.rounds || 1) * 100) : pct(m.accuracy);
  const detail = {};
  ['scansPerBall', 'onTimeRate', 'avgDecision', 'goals', 'rounds', 'questions'].forEach(k => { if (typeof m[k] === 'number' && isFinite(m[k])) detail[k] = m[k]; });
  if (m.mistakes && typeof m.mistakes === 'object') detail.mistakes = Object.fromEntries(Object.entries(m.mistakes).filter(([k, v]) => /^[a-z]{2,10}$/.test(k) && typeof v === 'number').slice(0, 8));
  if (Array.isArray(m.lessons)) detail.lessons = m.lessons.filter(x => typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x)).slice(0, 20);
  const level = ['easy', 'medium', 'hard'].includes(m.level) ? m.level : null;
  const x = { id: uid(), pid: u.id, game: m.game, level, score: Math.max(0, Math.min(100000, Math.round(+m.score || 0))), acc, detail, at: new Date().toISOString() };
  (db.games ||= []).unshift(x); persist();
  W(() => R.insert('game_results', { id: x.id, player_id: x.pid, game: x.game, level, score: x.score, accuracy: acc, detail }));
  return x;
}
export const gamesOf = pid => (db.games || []).filter(g => g.pid === pid);

// ---------- football-IQ league (weekly, Monday to Sunday) ----------
// Per game a player's best result of the week counts: accuracy × level (easy 1, medium 1.25, hard 1.5),
// so playing all four games well and on a harder level wins; at most 600 points. Ties: fewer tries first.
const LEVEL_X = { hard: 1.5, medium: 1.25 };
export function weekStart(offset = 0) {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function boardFrom(results, from) {
  const to = new Date(from + 'T00:00:00'); to.setDate(to.getDate() + 7);
  const by = {};
  results.filter(g => new Date(g.at) >= new Date(from + 'T00:00:00') && new Date(g.at) < to).forEach(g => {
    const x = (by[g.pid] ||= { pid: g.pid, best: {}, plays: 0 }); x.plays++;
    x.best[g.game] = Math.max(x.best[g.game] || 0, g.acc * (LEVEL_X[g.level] || 1));
  });
  return Object.values(by).map(x => ({ pid: x.pid, name: user(x.pid)?.name || '', points: Math.round(Object.values(x.best).reduce((a, b) => a + b, 0)), games: Object.keys(x.best).length, plays: x.plays }));
}
export function iqLeague(offset = 0) {
  const from = weekStart(offset), u = me();
  let rows = mode === 'server' ? [...((db.iqBoard || {})[offset === 0 ? 'now' : 'last'] || [])] : boardFrom(db.games || [], from);
  // my own results of this week are always up to date, also right after a game
  if (mode === 'server' && u && offset === 0) { const mine = boardFrom(gamesOf(u.id), from)[0]; rows = rows.filter(r => r.pid !== u.id); if (mine) rows.push({ ...mine, name: u.name }); }
  return rows.sort((a, b) => b.points - a.points || a.plays - b.plays);
}

// ---------- live score (fussball.de ticker, written by the server) ----------
// running, or finished in the last two hours
export const liveMatches = () => db.events.filter(e => e.type === 'match' && e.live && e.live.phase !== 'pre' &&
  (e.live.phase !== 'end' || Date.now() - new Date(e.live.at || 0).getTime() < 2 * 3600e3));
export function liveMinute(l, now = Date.now()) {
  const m = (k, base, cap) => { if (!k) return null; const x = base + Math.floor((now - new Date(k).getTime()) / 60000); return x > cap ? cap + '+' : String(Math.max(base, x)); };
  return l.phase === '1' ? m(l.k1, 1, 45) : l.phase === '2' ? m(l.k2, 46, 90) : null;
}

// ---------- stories (24 hours, club only) ----------
// demo: three stories by invented people, drawn on the phone (no photo)
function demoStories(users) {
  const now = Date.now(), cap = ['Antrenman bitti 💪', 'Maç günü! ⚽', 'Soyunma odası 🔥'];
  return users.filter(u => u.role === 'player').slice(1, 4).map((u, i) => ({ id: 'st' + i, uid: u.id, name: u.name, path: null, demo: true, caption: cap[i],
    at: new Date(now - (i + 1) * 3 * 3600e3).toISOString(), until: new Date(now + (21 - i * 3) * 3600e3).toISOString() }));
}
const liveStories = () => (db.stories || []).filter(s => new Date(s.until).getTime() > Date.now());
export const story = id => liveStories().find(s => s.id === id) || null;
export const storySeen = id => (db.storyViews || []).some(v => v.sid === id && v.uid === db.session.userId) || story(id)?.uid === db.session.userId;
// one entry per person: mine first, then people with unseen stories, newest first
export function storyGroups() {
  const by = {};
  liveStories().sort((a, b) => a.at.localeCompare(b.at)).forEach(s => { const k = s.club ? 'club' : s.uid; (by[k] ||= { uid: k, name: s.club ? 'club' : s.name, club: !!s.club, list: [] }).list.push(s); });
  const me_ = db.session.userId;
  return Object.values(by).map(g => ({ ...g, unseen: g.list.some(s => !storySeen(s.id)), last: g.list[g.list.length - 1].at }))
    .sort((a, b) => (b.uid === me_) - (a.uid === me_) || b.unseen - a.unseen || b.last.localeCompare(a.last));
}
const urls = {};
export async function storyUrl(s) {
  if (s.data) return s.data;
  if (!s.path) return null;
  const c = urls[s.path]; if (c && c.until > Date.now()) return c.url;
  const want = liveStories().filter(x => x.path && !(urls[x.path]?.until > Date.now())).map(x => x.path);
  const got = await R.signUrls([...new Set([s.path, ...want, ...homeSlides().map(x => x.path).filter(Boolean)])]).catch(() => ({}));
  Object.entries(got).forEach(([p, url]) => { urls[p] = { url, until: Date.now() + 50 * 60e3 }; });
  return urls[s.path]?.url || null;
}
export async function postStory(blob, caption, club = false) {
  const u = me(); if (!u) return false;
  const id = crypto.randomUUID(), at = new Date().toISOString(), until = new Date(Date.now() + 24 * 3600e3).toISOString();
  if (mode === 'demo') {
    const data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
    (db.stories ||= []).push({ id, uid: u.id, name: u.name, path: null, data, caption, at, until, club }); if (club) await addAlbum(blob, caption); persist(); return true;
  }
  const path = `${u.id}/${crypto.randomUUID()}.jpg`;
  await R.upload(path, blob);
  await R.insert('stories', { id, path, caption: caption || null, club });
  (db.stories ||= []).push({ id, uid: u.id, name: u.name, path, caption, at, until, club }); persist();
  if (club) await addAlbum(blob, caption).catch(() => {});
  return true;
}
export function markStorySeen(id) {
  const u = me(); if (!u || storySeen(id)) return;
  (db.storyViews ||= []).push({ sid: id, uid: u.id, name: u.name, at: new Date().toISOString() }); saveQuiet();
  W(() => R.upsert('story_views', [{ story_id: id, user_id: u.id }], 'story_id,user_id', 'ignore'));
}
export const STORY_EMOJI = ['⚽', '🔥', '👏', '😂', '❤️'];
export const myReaction = id => (db.storyReacts || []).find(r => r.sid === id && r.uid === db.session.userId)?.emoji || null;
export function reactStory(id, emoji) {
  const u = me(); if (!u) return;
  const off = myReaction(id) === emoji;
  db.storyReacts = (db.storyReacts || []).filter(r => !(r.sid === id && r.uid === u.id));
  if (!off) db.storyReacts.push({ sid: id, uid: u.id, name: u.name, emoji });
  persist();
  W(() => off ? R.remove('story_reactions', `story_id=eq.${id}&user_id=eq.${u.id}`) : R.upsert('story_reactions', [{ story_id: id, user_id: u.id, emoji }], 'story_id,user_id'));
}
export const storyViewers = id => (db.storyViews || []).filter(v => v.sid === id && v.uid !== story(id)?.uid);
export const storyReactions = id => (db.storyReacts || []).filter(r => r.sid === id);
export const reported = id => (db.storyReports || []).some(r => r.sid === id && r.uid === db.session.userId);
export const reportCount = id => (db.storyReports || []).filter(r => r.sid === id).length;
export function reportStory(id) {
  const u = me(); if (!u || reported(id)) return;
  (db.storyReports ||= []).push({ sid: id, uid: u.id }); persist();
  W(() => R.insert('story_reports', { story_id: id, user_id: u.id }));
}
export function deleteStory(id) {
  const s = (db.stories || []).find(x => x.id === id); if (!s) return;
  db.stories = db.stories.filter(x => x.id !== id); persist();
  W(async () => { if (s.path) await R.removeFiles([s.path]); await R.remove('stories', 'id=eq.' + id); });
}

// ---------- what the club tips for a match (no names), and the team of the week ----------
const cache5 = {};
const cached = (key, fn) => { const c = cache5[key]; if (c && c.until > Date.now()) return c.p; const p = fn().catch(() => null); cache5[key] = { p, until: Date.now() + 5 * 60e3 }; return p; };
export function tipSplit(eid) {
  if (mode !== 'server') { const ts = (db.tips || []).filter(x => x.eid === eid); return Promise.resolve({ w: ts.filter(x => x.us > x.them).length, d: ts.filter(x => x.us === x.them).length, l: ts.filter(x => x.us < x.them).length, n: ts.length }); }
  return cached('split' + eid, () => R.rpc('tip_split', { e: eid }).then(r => r[0] || null));
}
// last match whose rating window has closed
export const lastRatedMatch = () => pastEvents().find(e => e.type === 'match' && e.result && rateState(e)?.closed && (mode === 'server' || (db.ratings || []).some(r => r.eid === e.id)));
export function teamOfWeek(eid, lines) {
  if (mode === 'server') return cached('totw' + eid, () => R.rpc('team_of_week', { e: eid, lines }).then(r => r.map(x => ({ pid: x.player_id, name: x.name, pos: x.pos }))));
  const by = {}; (db.ratings || []).filter(r => r.eid === eid).forEach(r => { (by[r.pid] ||= []).push(r.r); });
  const p = Object.entries(by).filter(([, rs]) => rs.length >= 3).map(([pid, rs]) => ({ pid, name: user(pid)?.name || '', pos: user(pid)?.pos || 'MF', av: rs.reduce((a, b) => a + b, 0) / rs.length })).sort((a, b) => b.av - a.av);
  const cap = { TW: lines[0], AB: lines[1], MF: lines[2], ST: lines[3] }, used = {}, pick = [];
  p.forEach(x => { if ((used[x.pos] || 0) < (cap[x.pos] ?? 0)) { used[x.pos] = (used[x.pos] || 0) + 1; pick.push(x); } });
  const need = lines.reduce((a, b) => a + b, 0) - pick.length;
  p.filter(x => !pick.includes(x) && x.pos !== 'TW').slice(0, Math.max(0, need)).forEach(x => pick.push({ ...x, pos: 'EX' }));
  return Promise.resolve(pick.map(({ pid, name, pos }) => ({ pid, name, pos })));
}

// ---------- profile photos ----------
// one batch of short-lived links for all profile photos, then redraw
async function signAvatars() {
  const paths = [...Object.values(db.avatars || {}), ...Object.values(db.duel || {}).map(d => d.headPath)].filter(p => p && !p.startsWith('data:') && !(urls[p]?.until > Date.now()));
  if (!paths.length) return;
  const got = await R.signUrls(paths).catch(() => ({}));
  Object.entries(got).forEach(([p, url]) => { urls[p] = { url, until: Date.now() + 50 * 60e3 }; });
  emit();
}
// make sure picture links are ready (and renewed when older than 50 minutes) before a screen needs them
export const signPictures = () => signAvatars();
export const avatarSrc = uid => { const p = (db.avatars || {})[uid]; if (!p) return null; if (p.startsWith('data:')) return p; return urls[p]?.url || null; };
// a picture only for the Düello head (e.g. a drawn version of yourself); the profile photo stays
export const duelHeadSrc = uid => { const p = (db.duel || {})[uid]?.headPath; if (!p) return null; if (p.startsWith('data:')) return p; return urls[p]?.url || null; };
export async function setDuelHead(blob) {
  const u = me(); if (!u) return;
  const prof = duelOf(u.id), old = prof.headPath;
  if (mode === 'demo') { prof.headPath = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); saveDuel(prof); return; }
  const path = `${u.id}/duel-${crypto.randomUUID()}.jpg`;
  await R.upload(path, blob); prof.headPath = path; saveDuel(prof); await signAvatars();
  if (old && !old.startsWith('data:')) R.removeFiles([old]).catch(() => {});
}
export async function setAvatar(blob) {
  const u = me(); if (!u) return;
  if (mode === 'demo') { const data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); (db.avatars ||= {})[u.id] = data; persist(); return; }
  const old = (db.avatars || {})[u.id], path = `${u.id}/avatar-${crypto.randomUUID()}.jpg`;
  await R.upload(path, blob);
  await R.upsert('avatars', [{ user_id: u.id, path }], 'user_id');
  (db.avatars ||= {})[u.id] = path; await signAvatars(); persist();
  if (old && !old.startsWith('data:')) R.removeFiles([old]).catch(() => {});
}
export function removeAvatar() {
  const u = me(), old = (db.avatars || {})[u?.id]; if (!old) return;
  delete db.avatars[u.id]; persist();
  W(async () => { await R.remove('avatars', 'user_id=eq.' + u.id); if (!old.startsWith('data:')) await R.removeFiles([old]); });
}

// ---------- club account (who may post as the club) and the club album ----------
export const clubPosters = () => { try { return JSON.parse((db.config || {}).club_posters || '[]'); } catch (e) { return []; } };
export const canClub = u => !!u && (isAdmin(u) || clubPosters().includes(u.id));
export function setClubPosters(ids) {
  const value = JSON.stringify(ids); (db.config ||= {}).club_posters = value; persist();
  W(() => R.upsert('app_config', [{ key: 'club_posters', value }], 'key'));
}
// ---------- Düello progress: XP/level, career, stat points, chosen look (seen by the club, written by the owner) ----------
export const duelOf = uid => { const d = (db.duel || {})[uid] || {}; return { xp: 0, games: 0, wins: 0, goals: 0, lg: 0, op: 0, pts: { shot: 0, speed: 0, jump: 0 }, free: 0, gear: {}, ...d, pts: { shot: 0, speed: 0, jump: 0, ...(d.pts || {}) }, gear: { ...(d.gear || {}) } }; };
export function saveDuel(p) {
  const u = me(); if (!u) return;
  const { xp, ...data } = p; (db.duel ||= {})[u.id] = { ...data, xp }; persist();
  if (mode === 'demo') return;
  W(() => R.upsert('duel', [{ user_id: u.id, xp: Math.max(0, Math.round(xp)), data, updated_at: new Date().toISOString() }], 'user_id'));
}
export const album = (from = '0000', to = '9999') => (db.album || []).filter(a => a.day >= from && a.day <= to);
export async function albumUrl(a) {
  if (a.data) return a.data;
  const c = urls[a.path]; if (c && c.until > Date.now()) return c.url;
  const want = (db.album || []).map(x => x.path).filter(p => p && !(urls[p]?.until > Date.now())).slice(0, 200);
  const got = await R.signUrls(want.length ? want : [a.path]).catch(() => ({}));
  Object.entries(got).forEach(([p, url]) => { urls[p] = { url, until: Date.now() + 50 * 60e3 }; });
  return urls[a.path]?.url || null;
}
export async function addAlbum(blob, caption = '', day = TODAY()) {
  const u = me(), id = crypto.randomUUID();
  if (mode === 'demo') { const data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
    (db.album ||= []).unshift({ id, path: null, data, caption, day, by: u.id }); persist(); return; }
  const path = `${u.id}/album-${crypto.randomUUID()}.jpg`;
  await R.upload(path, blob); await R.insert('album', { id, path, caption: caption || null, day });
  (db.album ||= []).unshift({ id, path, caption, day, by: u.id }); persist();
}
export function deleteAlbum(id) {
  const a = (db.album || []).find(x => x.id === id); if (!a) return;
  db.album = db.album.filter(x => x.id !== id); persist();
  W(async () => { if (a.path) await R.removeFiles([a.path]); await R.remove('album', 'id=eq.' + id); });
}

// ---------- home slides by the admin ----------
export const homeSlides = () => (db.slides || []).filter(x => !x.until || x.until >= TODAY());
export async function slideUrl(x) { return x.data || (x.path ? storyUrl({ path: x.path }) : null); }
export async function addSlide({ title, sub, link, until, blob }) {
  const u = me(), id = crypto.randomUUID(); let path = null, data = null;
  if (blob && mode === 'demo') data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
  if (blob && mode !== 'demo') { path = `${u.id}/slide-${crypto.randomUUID()}.jpg`; await R.upload(path, blob); }
  const row = { id, title, sub: sub || null, link: link || null, path, until: until || null };
  if (mode !== 'demo') await R.insert('slides', row);
  (db.slides ||= []).unshift({ ...row, sub: sub || '', link: link || '', data }); persist();
}
export function deleteSlide(id) {
  const x = (db.slides || []).find(s => s.id === id); if (!x) return;
  db.slides = db.slides.filter(s => s.id !== id); persist();
  W(async () => { if (x.path) await R.removeFiles([x.path]); await R.remove('slides', 'id=eq.' + id); });
}

// ---------- season awards ----------
// Worked out from the season's data (July–June). Shown as a race during the season; the admin announces them
// (app_config 'awards' = {season, at}), which sends a push and puts a card on home for two weeks.
export const AWARDS = [
  { k: 'boot', ic: 'ball', unit: 'goals' }, { k: 'assists', ic: 'flag', unit: 'assists' }, { k: 'motm', ic: 'star', unit: 'x' },
  { k: 'engine', ic: 'cone', unit: 'min' }, { k: 'trainer', ic: 'check', unit: 'trainings' }, { k: 'fair', ic: 'medal', unit: 'min' }, { k: 'tips', ic: 'tips', unit: 'pts' },
];
export const awardsInfo = () => { try { return JSON.parse((db.config || {}).awards || 'null'); } catch (e) { return null; } };
// the season shown: the announced one for 60 days after announcing, otherwise the running one
export function awardSeason() {
  const a = awardsInfo();
  return a && Date.now() - new Date(a.at).getTime() < 60 * 864e5 ? a.season : seasonStart();
}
export const awardsAnnounced = () => { const a = awardsInfo(); return !!a && a.season === awardSeason(); };
export function seasonAwards(from = awardSeason()) {
  const to = `${+from.slice(0, 4) + 1}-07-01`, inS = e => e.date >= from && e.date < to;
  const past = pastEvents().filter(inS), matches = past.filter(e => e.type === 'match' && e.result), trainings = past.filter(e => e.type === 'training');
  const ps = players().map(p => {
    let g = 0, a = 0, min = 0, m = 0, cards = 0;
    matches.forEach(e => { const x = matchStats(e.id)[p.id]; if (x) { m++; g += x.g; a += x.a; min += x.min; cards += x.y + x.r; } });
    return { pid: p.id, name: p.name, g, a, min, m, cards, t: trainings.filter(e => attended(e.id, p.id)).length };
  });
  const motm = {}; matches.forEach(e => { if (rateState(e)?.closed) (rateSummary(e.id)?.motm || []).forEach(x => { motm[x.pid] = (motm[x.pid] || 0) + 1; }); });
  // first three; 'win' marks who shares first place after the tie-break
  const top = (rows, val, tie = () => 0) => { const s = rows.filter(r => val(r) > 0).sort((x, y) => val(y) - val(x) || tie(x, y)).slice(0, 3);
    return s.map(r => ({ pid: r.pid, name: r.name, val: val(r), win: val(r) === val(s[0]) && !tie(s[0], r) })); };
  const out = {
    boot: top(ps, r => r.g, (x, y) => x.min - y.min),
    assists: top(ps, r => r.a, (x, y) => x.min - y.min),
    motm: top(ps, r => motm[r.pid] || 0, (x, y) => y.g - x.g),
    engine: top(ps, r => r.min, (x, y) => y.t - x.t),
    trainer: top(ps, r => r.t, (x, y) => y.min - x.min),
    fair: top(ps.filter(r => r.m >= 5 && r.cards === 0), r => r.min, (x, y) => y.t - x.t),
    tips: tipTable('season', from).filter(r => r.points > 0).slice(0, 3).map((r, i, a) => ({ pid: r.uid, name: r.name, val: r.points, win: r.points === a[0].points && r.exact === a[0].exact })),
  };
  return AWARDS.map(a => ({ ...a, top: out[a.k] }));
}
export function announceAwards() {
  const value = JSON.stringify({ season: awardSeason(), at: new Date().toISOString() });
  (db.config ||= {}).awards = value; persist();
  W(() => R.upsert('app_config', [{ key: 'awards', value }], 'key'));
}

// ---------- badges ----------
// key, icon, who can earn it (p = plays football), and the test on that person's own data
export const BADGES = [
  { k: 'train10', ic: 'cone', p: 1, ok: c => c.st.tAtt >= 10 },
  { k: 'iron', ic: 'check', p: 1, ok: c => c.st.trainings >= 10 && c.st.tRate >= 90 },
  { k: 'goal1', ic: 'ball', p: 1, ok: c => c.st.g >= 1 },
  { k: 'hattrick', ic: 'ball', p: 1, ok: c => c.hat },
  { k: 'goals10', ic: 'ball', p: 1, ok: c => c.st.g >= 10 },
  { k: 'assist5', ic: 'flag', p: 1, ok: c => c.st.a >= 5 },
  { k: 'motm1', ic: 'star', p: 1, ok: c => c.motm >= 1 },
  { k: 'motm3', ic: 'star', p: 1, ok: c => c.motm >= 3 },
  { k: 'tasks5', ic: 'check', p: 1, ok: c => c.tasks >= 5 },
  { k: 'exact1', ic: 'tips', ok: c => c.exact >= 1 },
  { k: 'exact3', ic: 'tips', ok: c => c.exact >= 3 },
  { k: 'jury5', ic: 'star', ok: c => c.rated >= 5 },
  { k: 'iqweek', ic: 'bulb', ok: c => c.iqWin },
  { k: 'iq300', ic: 'bulb', ok: c => c.iqBest >= 300 },
  { k: 'starter', ic: 'check', ok: c => c.starter },
];
export const badgesOf = uid => (db.badges || []).filter(b => b.uid === uid).sort((a, b) => a.at.localeCompare(b.at));
// what I have earned now from my own data (only adds, never takes away)
export function earnable(u = me()) {
  if (!u || !ROLES.includes(u.role)) return [];
  const plays = isPlaying(u), st = playerStats(u.id);
  const hat = db.events.some(e => (matchStats(e.id)[u.id]?.g || 0) >= 3);
  const motm = motmCounts().find(m => m.pid === u.id)?.n || 0;
  const tasks = (db.tasks || []).filter(k => taskDoneBy(k, u.id)).length;
  const exact = (db.tips || []).filter(t => t.uid === u.id && event(t.eid)?.result && t.us === event(t.eid).result.us && t.them === event(t.eid).result.them).length;
  const rated = new Set((db.ratings || []).filter(r => r.rater === u.id).map(r => r.eid)).size;
  const last = iqLeague(-1), now = iqLeague(0);
  const iqWin = !!last[0] && last[0].pid === u.id && last[0].points > 0;
  const iqBest = Math.max(0, ...[...last, ...now].filter(r => r.pid === u.id).map(r => r.points));
  const starter = firstSteps(u).every(x => x.done);
  const c = { st, hat, motm, tasks, exact, rated, iqWin, iqBest, starter }, have = new Set(badgesOf(u.id).map(b => b.key));
  return BADGES.filter(b => (!b.p || plays) && !have.has(b.k) && b.ok(c)).map(b => b.k);
}
export function awardBadges() {
  // only on data just loaded from the server (or demo), so nothing is given twice from an old cache
  if (mode === 'server' && !status.fresh) return [];
  const u = me(), keys = earnable(u); if (!keys.length) return [];
  const at = new Date().toISOString();
  (db.badges ||= []).push(...keys.map(key => ({ uid: u.id, key, at }))); persist();
  W(() => R.upsert('badges', keys.map(key => ({ user_id: u.id, key })), 'user_id,key', 'ignore'));
  return keys;
}

// ---------- score prediction game ----------
// exact 4, goal difference 3, outcome 2; doubled with a joker (3 per season, July–June); others' tips visible from kick-off
export const JOKERS = 3;
const kick = e => new Date(`${e.date}T${e.time || '15:00'}:00`).getTime();
export const tipOpen = e => !!e && e.type === 'match' && Date.now() < kick(e);
export function tipPoints(t, e) {
  if (!e?.result) return null;
  const d = t.us - t.them, r = e.result.us - e.result.them;
  return (t.us === e.result.us && t.them === e.result.them ? 4 : d === r ? 3 : Math.sign(d) === Math.sign(r) ? 2 : 0) * (t.joker ? 2 : 1);
}
export const seasonStart = (d = TODAY()) => `${+d.slice(0, 4) - (+d.slice(5, 7) < 7 ? 1 : 0)}-07-01`;
const inSeason = (date, from = seasonStart()) => date >= from && date < `${+from.slice(0, 4) + 1}-07-01`;
export const myTip = eid => (db.tips || []).find(x => x.eid === eid && x.uid === db.session.userId) || null;
export const tipsOf = eid => (db.tips || []).filter(x => x.eid === eid);
export const jokersLeft = () => JOKERS - (db.tips || []).filter(x => x.uid === db.session.userId && x.joker && inSeason(event(x.eid)?.date || '')).length;
export function saveTip(eid, us, them, joker) {
  const u = me(), e = event(eid); if (!u || !tipOpen(e)) return false;
  db.tips = (db.tips || []).filter(x => !(x.eid === eid && x.uid === u.id));
  db.tips.push({ eid, uid: u.id, name: u.name, us, them, joker }); persist();
  W(() => R.upsert('predictions', [{ event_id: eid, user_id: u.id, us, them, joker }], 'event_id,user_id'));
  return true;
}
// matches of the season to tip: upcoming (open) and played
export const tipMatches = () => db.events.filter(e => e.type === 'match' && inSeason(e.date)).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
// table: season (tips + bonus) or the last week (Mon–Sun) with a played match
export function lastTipWeek() {
  const played = tipMatches().filter(e => e.result).map(e => e.date).sort(); if (!played.length) return null;
  const d = new Date(played[played.length - 1] + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  const from = d.toISOString().slice(0, 10); d.setDate(d.getDate() + 6); return { from, to: d.toISOString().slice(0, 10) };
}
export function tipTable(kind = 'season', from = seasonStart()) {
  const wk = kind === 'week' ? lastTipWeek() : null; if (kind === 'week' && !wk) return [];
  const by = {}, row = (uid, name) => (by[uid] ||= { uid, name, points: 0, exact: 0, tips: 0 });
  (db.tips || []).forEach(x => { const e = event(x.eid); if (!e?.result || !inSeason(e.date, from) || (wk && (e.date < wk.from || e.date > wk.to))) return;
    const r = row(x.uid, x.name || user(x.uid)?.name || ''), p = tipPoints(x, e); r.points += p; r.tips++; if (x.us === e.result.us && x.them === e.result.them) r.exact++; });
  if (!wk) bonusQuestions().forEach(q => { if (q.answer == null) return; (db.bonusA || []).filter(a => a.qid === q.id).forEach(a => {
    const r = row(a.uid, a.name || user(a.uid)?.name || ''); if (sameAnswer(a.answer, q.answer)) r.points += q.points; }); });
  return Object.values(by).sort((a, b) => b.points - a.points || b.exact - a.exact || a.tips - b.tips);
}
// bonus questions
const sameAnswer = (a, b) => String(a).trim().toLocaleLowerCase('tr') === String(b).trim().toLocaleLowerCase('tr');
export const bonusQuestions = () => (db.bonusQ || []).slice();
export const bonusOpen = q => Date.now() < new Date(q.closes).getTime();
export const myBonus = qid => (db.bonusA || []).find(a => a.qid === qid && a.uid === db.session.userId)?.answer ?? null;
export const bonusAnswers = qid => (db.bonusA || []).filter(a => a.qid === qid);
export const bonusRight = (q, answer) => q.answer != null && answer != null && sameAnswer(answer, q.answer);
export function saveBonus(qid, answer) {
  const u = me(), q = (db.bonusQ || []).find(x => x.id === qid); if (!u || !q || !bonusOpen(q)) return false;
  db.bonusA = (db.bonusA || []).filter(a => !(a.qid === qid && a.uid === u.id)); db.bonusA.push({ qid, uid: u.id, name: u.name, answer }); persist();
  W(() => R.upsert('bonus_answers', [{ question_id: qid, user_id: u.id, answer }], 'question_id,user_id'));
  return true;
}
export function addBonusQuestion(q) {
  const row = { question: q.q, choices: q.choices && q.choices.length ? q.choices : null, points: q.points, closes: q.closes };
  const id = crypto.randomUUID();
  (db.bonusQ ||= []).push({ id, q: q.q, choices: row.choices, points: q.points, closes: q.closes, answer: null }); persist();
  W(() => R.insert('bonus_questions', { ...row, id }));
}
export function setBonusAnswer(qid, answer) {
  const q = (db.bonusQ || []).find(x => x.id === qid); if (!q) return; q.answer = answer || null; persist();
  W(() => R.update('bonus_questions', 'id=eq.' + qid, { answer: answer || null }));
}
export function deleteBonusQuestion(qid) {
  db.bonusQ = (db.bonusQ || []).filter(x => x.id !== qid); db.bonusA = (db.bonusA || []).filter(a => a.qid !== qid); persist();
  W(() => R.remove('bonus_questions', 'id=eq.' + qid));
}

// ---------- coach's tasks ----------
// for a player: his tasks, open ones first; for coaches and the admin: all tasks
export function tasksFor(u) {
  const all = (db.tasks || []).slice().sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  if (u.role === 'coach' || u.role === 'admin') return all;
  return all.filter(k => !k.players || k.players.includes(u.id));
}
export const task = id => (db.tasks || []).find(k => k.id === id);
export const taskAnswer = (tid, pid) => (db.taskDone || []).find(d => d.tid === tid && d.pid === pid) || null;
export const taskPlayers = k => players().filter(p => !k.players || k.players.includes(p.id));
// done: no target → answered at all; with a target → amount reached
export const taskDoneBy = (k, pid) => { const a = taskAnswer(k.id, pid); return !!a && (k.target == null || (a.amount || 0) >= k.target); };
export const openTasks = u => isPlaying(u) ? tasksFor(u).filter(k => !taskDoneBy(k, u.id) && (!k.due || k.due >= TODAY())) : [];
export function saveTask(k) {
  const row = { title: k.title, body: k.body || null, unit: k.unit || null, target: k.target || null, due: k.due || null, players: k.players && k.players.length ? k.players : null };
  // shown at once (own id), then saved
  const id = crypto.randomUUID();
  (db.tasks ||= []).unshift({ ...row, id, unit: row.unit || '', body: row.body || '', by: db.session.userId, at: new Date().toISOString() }); persist();
  W(() => R.insert('tasks', { ...row, id, created_by: db.session.userId }));
}
export function deleteTask(id) {
  db.tasks = (db.tasks || []).filter(k => k.id !== id); db.taskDone = (db.taskDone || []).filter(d => d.tid !== id); persist();
  W(() => R.remove('tasks', 'id=eq.' + id));
}
export function answerTask(tid, amount, note) {
  const pid = db.session.userId;
  db.taskDone = (db.taskDone || []).filter(d => !(d.tid === tid && d.pid === pid));
  db.taskDone.push({ tid, pid, amount, note: note || '', at: new Date().toISOString() }); persist();
  W(() => R.upsert('task_done', [{ task_id: tid, player_id: pid, amount, note: note || null, done_at: new Date().toISOString() }], 'task_id,player_id'));
}
export function undoTask(tid) {
  const pid = db.session.userId;
  db.taskDone = (db.taskDone || []).filter(d => !(d.tid === tid && d.pid === pid)); persist();
  W(() => R.remove('task_done', `task_id=eq.${tid}&player_id=eq.${pid}`));
}

// ---------- player ratings after a match ----------
// Everyone in the club rates the players who played (1–10). Open from shortly after the final whistle
// (or as soon as the score is in) for three days; then the best average is player of the match,
// ties broken by goals, assists, minutes, then fewer cards. Single ratings are never shown to anyone
// but the coaches and the admin; a player sees his own average once at least 3 people rated him.
const DAY = 864e5, kickoff = e => new Date(`${e.date}T${e.time || '15:00'}:00`).getTime();
export function rateState(e) {
  if (!e || e.type !== 'match') return null;
  const k = kickoff(e), now = Date.now(), closes = k + 3 * DAY;
  return { open: (now >= k + 100 * 6e4 || !!e.result) && now < closes, closed: now >= closes, closes: new Date(closes) };
}
export const myRatings = eid => Object.fromEntries((db.ratings || []).filter(r => r.eid === eid && r.rater === db.session.userId).map(r => [r.pid, r.r]));
// who can be rated: who played (match report) → who said yes → everyone who plays
export async function rateCandidates(eid) {
  if (mode === 'server') return (await R.rpc('rating_candidates', { eid })).map(p => ({ id: p.player_id, name: p.name, num: p.num }));
  const st = db.stats[eid] || {}, played = Object.keys(st).filter(id => st[id].min > 0);
  const yes = players().filter(p => rsvp(eid, p.id)?.s === 'yes').map(p => p.id);
  const ids = played.length ? played : yes.length ? yes : players().map(p => p.id);
  return ids.map(user).filter(Boolean).sort((a, b) => a.num - b.num).map(p => ({ id: p.id, name: p.name, num: p.num }));
}
export function saveRatings(eid, map) {
  const me_ = db.session.userId;
  db.ratings = (db.ratings || []).filter(r => !(r.eid === eid && r.rater === me_ && map[r.pid]));
  Object.entries(map).forEach(([pid, r]) => db.ratings.push({ eid, rater: me_, pid, r }));
  const s = (db.rateSum ||= []).find(x => x.event_id === eid);
  if (s) { if (!s._mine) { s.raters++; s._mine = true; } } else db.rateSum.push({ event_id: eid, raters: 1, closed: false, _mine: true });
  persist();
  W(() => R.upsert('match_ratings', Object.entries(map).map(([pid, rating]) => ({ event_id: eid, rater_id: me_, player_id: pid, rating })), 'event_id,rater_id,player_id'));
}
// averages per player from the ratings at hand (demo: all; server: coaches and admin get all, others only their own)
function averages(eid) {
  const by = {};
  (db.ratings || []).filter(r => r.eid === eid).forEach(r => { const x = (by[r.pid] ||= { pid: r.pid, sum: 0, n: 0 }); x.sum += r.r; x.n++; });
  const st = db.stats[eid] || {};
  return Object.values(by).map(x => { const s = st[x.pid] || {}; return { ...x, avg: Math.round(x.sum / x.n * 100) / 100, g: s.g || 0, a: s.a || 0, min: s.min || 0, cards: (s.y || 0) + 2 * (s.r || 0) }; })
    .sort((x, y) => y.avg - x.avg || y.g - x.g || y.a - x.a || y.min - x.min || x.cards - y.cards);
}
const tie = (x, y) => x.avg === y.avg && x.g === y.g && x.a === y.a && x.min === y.min && x.cards === y.cards;
export function rateSummary(eid) {
  const e = event(eid), st = rateState(e); if (!st) return null;
  if (mode === 'server') {
    const rows = (db.rateSum || []).filter(r => r.event_id === eid);
    return { ...st, raters: rows[0]?.raters || 0, motm: rows.filter(r => r.motm).map(r => ({ pid: r.motm, name: r.motm_name, avg: +r.motm_avg })),
      myAvg: rows[0]?.my_avg != null ? +rows[0].my_avg : null };
  }
  const av = averages(eid), mine = av.find(x => x.pid === db.session.userId);
  const raters = new Set((db.ratings || []).filter(r => r.eid === eid).map(r => r.rater)).size;
  return { ...st, raters, motm: st.closed && av.length ? av.filter(x => tie(x, av[0])).map(x => ({ pid: x.pid, name: user(x.pid)?.name || '', avg: Math.round(x.avg * 10) / 10 })) : [],
    myAvg: st.closed && mine && mine.n >= 3 ? Math.round(mine.avg * 10) / 10 : null };
}
// coaches and the admin: the full table of one match
export const rateTable = eid => averages(eid).map(x => ({ ...x, avg: Math.round(x.avg * 10) / 10 }));
// season: how often each player was player of the match
export function motmCounts() {
  const c = {};
  db.events.filter(e => e.type === 'match' && rateState(e)?.closed).forEach(e => (rateSummary(e.id)?.motm || []).forEach(m => { (c[m.pid] ||= { pid: m.pid, name: m.name, n: 0 }).n++; }));
  return Object.values(c).sort((a, b) => b.n - a.n);
}
// the newest match whose rating is open and that I have not rated yet
export const rateDue = () => db.events.filter(e => rateState(e)?.open && !Object.keys(myRatings(e.id)).length).sort((a, b) => b.date.localeCompare(a.date))[0] || null;

// every time someone opens a game (any game, also the ones outside this app); the admin sees who plays what
export function logPlay(game) {
  const u = me(); if (!u || !/^[\p{L}\p{N} ._-]{1,40}$/u.test(game)) return;
  (db.plays ||= []).unshift({ pid: u.id, game, at: new Date().toISOString() }); persist();
  W(() => R.insert('game_plays', { player_id: u.id, game }));
}
// per game: opens, people, last time, and per person (most active first)
export function playUsage() {
  const by = {};
  (db.plays || []).forEach(p => { const g = (by[p.game] ||= { game: p.game, n: 0, last: p.at, people: {} }); g.n++; if (p.at > g.last) g.last = p.at;
    const x = (g.people[p.pid] ||= { pid: p.pid, n: 0, last: p.at }); x.n++; if (p.at > x.last) x.last = p.at; });
  return Object.values(by).map(g => ({ ...g, people: Object.values(g.people).sort((a, b) => b.n - a.n) })).sort((a, b) => b.n - a.n);
}

// games the admin adds himself (a link to something new): 'admin' = only he sees it, to test first; 'all' = everyone
export const extraGames = () => { try { const v = JSON.parse((db.config || {}).extra_games || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
export function setExtraGames(list) {
  const value = JSON.stringify(list.slice(0, 30));
  (db.config ||= {}).extra_games = value; persist();
  W(() => R.upsert('app_config', [{ key: 'extra_games', value }], 'key'));
}
// per game: times played, best score, average accuracy of the last five, last eight accuracies (oldest first)
export function iqProfile(pid) {
  const all = gamesOf(pid);
  return IQ_GAMES.map(game => {
    const r = all.filter(g => g.game === game), last = r.slice(0, 5);
    return { game, n: r.length, best: r.reduce((m, g) => Math.max(m, g.score), 0), acc: last.length ? Math.round(last.reduce((s, g) => s + g.acc, 0) / last.length) : null, trend: r.slice(0, 8).map(g => g.acc).reverse() };
  });
}

export function addSelf(s) {
  db.self = db.self.filter(x => !(x.pid === s.pid && x.eid === s.eid));
  const x = { id: s.pid + s.eid, at: new Date().toISOString(), ...s }; db.self.push(x); persist();
  W(() => R.upsert('self_ratings', { player_id: x.pid, event_id: x.eid, rating: x.rating, good: x.good || [], improve: x.improve || [], text: x.text || null }, 'player_id,event_id'));
}
// season statistics from fussball.de (Einsätze, Minuten, Tore), matched to app players by name
// ---------- push notifications ----------
const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
export const pushReady = () => mode === 'server' && !!(db.config || {}).vapid_public;
export function pushSupport() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return 'no';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (!('PushManager' in window)) return ios && !standalone ? 'ios-install' : 'no';
  if (Notification.permission === 'denied') return 'denied';
  return 'yes';
}
export async function pushState() {
  if (pushSupport() !== 'yes') return 'off';
  const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription();
  return sub && Notification.permission === 'granted' ? 'on' : 'off';
}
export async function enablePush() {
  const perm = await Notification.requestPermission(); if (perm !== 'granted') throw new Error('permission');
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(db.config.vapid_public) });
  const j = sub.toJSON();
  await R.upsert('push_subs', { endpoint: j.endpoint, user_id: db.session.userId, p256dh: j.keys.p256dh, auth: j.keys.auth }, 'endpoint');
}
export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (!sub) return;
  await R.remove('push_subs', 'endpoint=eq.' + encodeURIComponent(sub.endpoint)).catch(() => {}); await sub.unsubscribe();
}
export const seasonStats = () => db.season || [];
// opponent logo as a data URL (null in demo mode or when unknown); loaded only when a graphic is made
const logoCache = {};
export async function clubLogo(name) {
  if (mode !== 'server' || !name) return null;
  if (!(name in logoCache)) logoCache[name] = R.select('club_logos', 'select=png&name=eq.' + encodeURIComponent(name)).then(r => (r[0] ? r[0].png : null)).catch(() => null);
  return logoCache[name];
}
export const league = () => { try { return db.config && db.config.league ? JSON.parse(db.config.league) : null; } catch (e) { return null; } };
export async function importSeason({ season, source, rows }) {
  await R.upsert('season_stats', rows.map(([name, apps, minutes, goals]) => ({ season, name, apps, minutes, goals, source, updated_on: TODAY() })), 'season,name');
  await reload();
}
const norm = s => (s || '').toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim();
export const seasonOf = name => seasonStats().find(r => norm(r.name) === norm(name)) || null;
export const selfFor = pid => db.self.filter(s => s.pid === pid).sort((a, b) => b.at.localeCompare(a.at));
export const selfOf = (pid, eid) => db.self.find(s => s.pid === pid && s.eid === eid);
export function pendingSelf(pid) {
  const lim = new Date(); lim.setDate(lim.getDate() - 10); const from = lim.toISOString().slice(0, 10);
  return pastEvents().filter(e => e.type !== 'event' && e.date >= from && attended(e.id, pid) && !selfOf(pid, e.id));
}

// ---------- statistics ----------
export function playerStats(pid) {
  const past = pastEvents().filter(e => e.type !== 'event');
  const trainings = past.filter(e => e.type === 'training');
  const matches = past.filter(e => e.type === 'match' && e.result);
  const tAtt = trainings.filter(e => attended(e.id, pid)).length;
  let m = 0, min = 0, g = 0, a = 0, y = 0, r = 0;
  matches.forEach(e => { const s = matchStats(e.id)[pid]; if (s) { m++; min += s.min; g += s.g; a += s.a; y += s.y; r += s.r; } });
  const all = past.length ? past.filter(e => attended(e.id, pid)).length / past.length : 0;
  return { trainings: trainings.length, tAtt, rate: Math.round(all * 100), tRate: trainings.length ? Math.round(tAtt / trainings.length * 100) : 0, m, min, g, a, y, r };
}
export function teamRecord() {
  const ms = pastEvents().filter(e => e.type === 'match' && e.result).reverse();
  const rec = { w: 0, d: 0, l: 0, gf: 0, ga: 0, form: [] };
  ms.forEach(e => {
    const { us, them } = e.result; rec.gf += us; rec.ga += them;
    const k = us > them ? 'w' : us === them ? 'd' : 'l'; rec[k]++; rec.form.push({ k, e });
  });
  rec.form = rec.form.slice(-5); return rec;
}
// Smart hints for the coach: who keeps missing, who is injured, is the next match short of players.
export function coachAlerts() {
  const out = [];
  const nextMatch = upcoming().find(e => e.type === 'match');
  if (nextMatch) {
    const c = rsvpCounts(nextMatch.id);
    if (c.yes < 13) out.push({ k: 'alert_low_squad', v: { n: c.yes, min: 13 }, eid: nextMatch.id, level: 'warn' });
    if (c.open > 0) out.push({ k: 'alert_open', v: { n: c.open }, eid: nextMatch.id, level: 'info' });
  }
  const tr = pastEvents().filter(e => e.type === 'training').slice(0, 3);
  if (tr.length === 3) players().forEach(p => {
    if (tr.every(e => !attended(e.id, p.id)) && availability(p.id).s !== 'injured') out.push({ k: 'alert_missed', v: { name: p.name, n: 3 }, pid: p.id, level: 'warn' });
  });
  const inj = players().filter(p => availability(p.id).s === 'injured');
  if (inj.length) out.push({ k: 'alert_injured', v: { names: inj.map(p => p.name.split(' ')[0]).join(', ') }, level: 'info' });
  return out;
}

// ---------- demo data ----------
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

function seed() {
  const R = rng(1972);
  const pick = a => a[Math.floor(R() * a.length)];
  const P = [
    ['Emre Yılmaz', 1, 'TW', 'tr'], ['Jonas Becker', 4, 'AB', 'de'], ['Burak Kaya', 5, 'AB', 'tr'], ['Luca Romano', 3, 'AB', 'de'],
    ['Mert Demir', 2, 'AB', 'tr'], ['Ardit Krasniqi', 6, 'MF', 'de'], ['Hakan Öztürk', 8, 'MF', 'tr'], ['Tim Schneider', 10, 'MF', 'de'],
    ['Serkan Aydın', 7, 'MF', 'tr'], ['Dimitri Petrov', 14, 'MF', 'en'], ['Can Arslan', 9, 'ST', 'tr'], ['Kevin Hoffmann', 11, 'ST', 'de'],
    ['Ali Şahin', 15, 'AB', 'tr'], ['Marko Jovanović', 16, 'MF', 'en'], ['Yusuf Koç', 19, 'ST', 'tr'], ['David Weber', 22, 'TW', 'de'],
  ];
  const users = P.map(([name, num, pos, lang], i) => ({ id: 'p' + (i + 1), name, num, pos, role: 'player', lang }));
  users.push({ id: 'c1', name: 'Murat Çelik', role: 'coach', lang: 'tr', title: 'Trainer' });
  users.push({ id: 'c2', name: 'Stefan Braun', role: 'coach', lang: 'de', title: 'Co-Trainer' });
  users.push({ id: 'b1', name: 'Mehmet U.', role: 'admin', lang: 'tr', title: 'Vorstand · Admin' });
  users.push({ id: 'b2', name: 'Hasan Yıldız', role: 'board', lang: 'tr', title: 'Kassenwart' });
  const pl = users.filter(u => u.role === 'player');
  // how reliable each player is, so the stats tell a story
  const rel = {}; pl.forEach((p, i) => { rel[p.id] = [0.95, 0.9, 0.85, 0.8, 0.7, 0.92, 0.88, 0.97, 0.75, 0.6, 0.9, 0.82, 0.55, 0.78, 0.65, 0.5][i]; });

  const opp = ['SV Waldhausen', 'TSV Odenheim', 'FC Bergfeld', 'SC Talbach', 'VfR Neudorf', 'SpVgg Lindental', 'FV Steinbach', 'TSG Rosenau', 'SV Eichtal', 'FC Mühlbach', 'TSV Kirchberg'];
  const events = [], rsvp = {}, attendance = {}, stats = {};
  const today = TODAY();
  const start = new Date('2026-09-01T12:00:00');
  const end = new Date(today + 'T12:00:00'); end.setDate(end.getDate() + 21);
  let oi = 0;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = d.toISOString().slice(0, 10), wd = d.getDay();
    if (wd === 2 || wd === 4) events.push({ id: 'e' + iso, type: 'training', date: iso, time: '19:00', place: 'Sportplatz Buchen', note: '' });
    if (wd === 0) { const home = oi % 2 === 0; events.push({ id: 'm' + iso, type: 'match', date: iso, time: '15:00', place: home ? 'Sportplatz Buchen' : '', opponent: opp[oi++ % opp.length], home, note: '', result: null }); }
  }
  events.push({ id: 'x1', type: 'event', title: 'Mitgliederversammlung', date: '2026-11-20', time: '19:30', place: 'Vereinsheim', note: '' });
  events.push({ id: 'x2', type: 'event', title: 'Weihnachtsfeier', date: '2026-12-12', time: '18:00', place: 'Vereinsheim', note: '' });
  events.push({ id: 'x0', type: 'event', title: 'Saisonauftakt-Grillen', date: '2026-09-05', time: '17:00', place: 'Vereinsheim', note: '' });
  const injured = new Set(['p13']); // one injured player in the demo
  events.forEach(e => {
    const past = e.date < today, soon = !past && (new Date(e.date) - new Date(today)) / 864e5 < 8;
    rsvp[e.id] = {};
    pl.forEach(p => {
      if (!past && !soon) return;
      if (!past && R() < 0.3) return; // some still open for the next events
      const yes = injured.has(p.id) && e.date > '2026-10-20' ? false : R() < rel[p.id];
      rsvp[e.id][p.id] = yes ? { s: 'yes', reason: '', text: '', at: e.date } : { s: 'no', reason: injured.has(p.id) ? 'injured' : pick(['work', 'work', 'school', 'family', 'sick', 'travel']), text: '', at: e.date };
    });
    if (past) {
      attendance[e.id] = {};
      pl.forEach(p => { const r = rsvp[e.id][p.id]; attendance[e.id][p.id] = r && r.s === 'yes' && R() > 0.05; });
      if (e.type === 'match') {
        const avail = pl.filter(p => attendance[e.id][p.id]);
        const gk = avail.find(p => p.pos === 'TW') || avail[0];
        const field = avail.filter(p => p !== gk);
        const starters = [gk, ...field.slice(0, 10)], subs = field.slice(10, 13);
        const st = {};
        starters.forEach(p => { st[p.id] = { min: 90, g: 0, a: 0, y: 0, r: 0 }; });
        subs.forEach((p, i) => { const m = [30, 20, 10][i]; st[p.id] = { min: m, g: 0, a: 0, y: 0, r: 0 }; if (starters[10 - i]) st[starters[10 - i].id].min = 90 - m; });
        const us = Math.floor(R() * 4), them = Math.floor(R() * 3.2);
        const scorers = [...starters, ...subs].filter(p => p && p.pos !== 'TW');
        const w = p => (p.pos === 'ST' ? 4 : p.pos === 'MF' ? 2 : 0.6);
        for (let i = 0; i < us; i++) {
          let tot = scorers.reduce((s, p) => s + w(p), 0), x = R() * tot, s = scorers[0];
          for (const p of scorers) { x -= w(p); if (x <= 0) { s = p; break; } }
          st[s.id].g++;
          if (R() < 0.7) { const a = pick(scorers.filter(p => p !== s)); if (a) st[a.id].a++; }
        }
        if (R() < 0.8) st[pick(scorers).id].y++;
        stats[e.id] = st; e.result = { us, them };
        Object.keys(attendance[e.id]).forEach(id => { attendance[e.id][id] = !!st[id] || attendance[e.id][id]; });
      }
    }
  });
  const availability = {}; pl.forEach(p => { availability[p.id] = { s: injured.has(p.id) ? 'injured' : p.id === 'p10' ? 'limited' : 'fit', at: today }; });

  const lastMatch = events.filter(e => e.type === 'match' && e.date < today).pop();
  const lastTraining = events.filter(e => e.type === 'training' && e.date < today).pop();
  const ago = h => new Date(Date.now() - h * 36e5).toISOString();
  const notes = [
    { id: 'n1', kind: 'coach', from: 'c1', to: 'p11', eid: lastMatch?.id, good: ['finish', 'press'], improve: ['header'], text: 'İkinci yarıda çok iyi baskı yaptın. Kafa toplarında zamanlamayı çalışalım.', at: ago(30) },
    { id: 'n2', kind: 'coach', from: 'c2', to: 'p8', eid: lastMatch?.id, good: ['pass', 'lead'], improve: ['defend'], text: 'Starke Spielübersicht. Nach Ballverlust schneller zurück.', at: ago(28) },
    { id: 'n3', kind: 'coach', from: 'c1', to: 'p10', eid: lastTraining?.id, good: ['attitude'], improve: ['stamina'], text: '', at: ago(20) },
    { id: 'n4', kind: 'toCoach', from: 'p8', to: 'coaches', tags: ['training'], text: 'Mehr Spielformen im Training wären super.', at: ago(10) },
    { id: 'n5', kind: 'toCoach', from: 'p3', to: 'coaches', tags: ['tired', 'time'], text: 'Perşembe işten geç çıkıyorum, 19:30 olabilir mi?', at: ago(5) },
  ];
  const self = [];
  events.filter(e => e.date < today).slice(-8).forEach(e => {
    pl.slice(0, 10).forEach(p => {
      if (attendance[e.id]?.[p.id] && R() < 0.55) self.push({ id: uid('s'), pid: p.id, eid: e.id, rating: 2 + Math.floor(R() * 4), good: [pick(['pass', 'press', 'talk', 'attitude', 'speed'])], improve: [pick(['finish', 'stamina', 'header', 'touch'])], text: '', at: e.date + 'T21:00:00.000Z' });
    });
  });
  const msg = (ch, from, text, h) => ({ id: uid('m'), ch, from, text, at: ago(h) });
  const messages = [
    msg('team', 'c1', 'Perşembe antrenman 19:00\'da, herkes zamanında gelsin. 💪', 26),
    msg('team', 'p8', 'Wer kann Sonntag Leute mitnehmen? Ich hab noch 3 Plätze.', 20),
    msg('team', 'p6', 'Ich bin dabei 👍', 19),
    msg('team', 'p11', 'Ben de geliyorum, saat kaçta buluşuyoruz?', 18),
    msg('team', 'c2', 'Treffpunkt 13:45 am Vereinsheim.', 17),
    msg('team', 'p10', 'Can someone send me the address of the away pitch?', 4),
    msg('board', 'b2', 'Aidat hatırlatmasını bu hafta gönderelim mi? Hâlâ ödemeyenler var.', 30),
    msg('board', 'b1', 'Olur. Bir de duş arızası için tesisatçıya yazdım.', 29),
  ];
  const first = ['Ahmet', 'Klaus', 'Fatma', 'Peter', 'Elif', 'Thomas', 'Hüseyin', 'Sabine', 'Osman', 'Uwe', 'Zeynep', 'Frank', 'Ramazan', 'Monika'];
  const last = ['Kılıç', 'Müller', 'Doğan', 'Fischer', 'Çetin', 'Wagner', 'Polat', 'Koch', 'Aksoy', 'Richter', 'Güneş', 'Wolf', 'Erdem', 'Klein'];
  const members = [
    ...pl.map((p, i) => ({ id: 'mb' + p.id, name: p.name, type: 'active', userId: p.id, since: 2019 + (i % 7), fees: { 2026: i % 5 === 3 ? null : '2026-0' + (2 + i % 6) + '-15' } })),
    ...first.map((f, i) => ({ id: 'mbx' + i, name: f + ' ' + last[(i * 5) % last.length], type: i % 4 === 0 ? 'support' : 'passive', since: 2008 + i, fees: { 2026: i % 3 === 1 ? null : '2026-03-0' + (1 + i % 8) } })),
  ];
  const bookings = [
    { id: 'bk1', title: 'Mitgliederversammlung', date: '2026-11-20', time: '19:30', who: 'Vorstand', note: '' },
    { id: 'bk2', title: 'Geburtstag (Vermietung)', date: '2026-11-28', time: '16:00', who: 'Familie Kılıç', note: 'Kaution 100 € erhalten' },
    { id: 'bk3', title: 'Weihnachtsfeier', date: '2026-12-12', time: '18:00', who: 'Vorstand', note: '' },
  ];
  const repairs = [
    { id: 'r1', title: 'Dusche: kein Warmwasser', text: 'Kabine 2 bleibt kalt.', by: 'c2', status: 'open', at: ago(50) },
    { id: 'r2', title: 'Flutlicht Mast 2 flackert', text: '', by: 'c1', status: 'doing', at: ago(120) },
    { id: 'r3', title: 'Kühlschrank Küche', text: 'Tür schließt nicht richtig.', by: 'b2', status: 'done', at: ago(300) },
  ];
  // invented game results for a few demo players
  const games = [];
  pl.slice(0, 12).forEach((p, i) => {
    if (i % 4 === 3) return;
    ['omuz', 'sonkare', 'kornokta', 'taktik-karar'].forEach((g, gi) => {
      const n = 1 + Math.floor(R() * 4), base = 40 + Math.floor(R() * 35);
      for (let k = 0; k < n; k++) { const acc = Math.min(100, base + k * 6 + Math.floor(R() * 10)); games.push({ id: uid('g'), pid: p.id, game: g, level: k > 1 ? 'medium' : 'easy', score: g === 'taktik-karar' ? Math.round(acc * 8 / 100) : acc * (g === 'kornokta' ? 10 : 12), acc, detail: {}, at: ago(24 * (n - k) + gi) }); }
    });
  });
  games.sort((a, b) => b.at.localeCompare(a.at));
  // after each played match most of the club rated the players who played (invented)
  const ratings = [];
  events.filter(e => e.type === 'match' && stats[e.id]).forEach(e => {
    const st = stats[e.id];
    users.forEach(rater => { if (R() < 0.35) return;
      Object.entries(st).forEach(([pid, s]) => { if (!s.min) return;
        ratings.push({ eid: e.id, rater: rater.id, pid, r: Math.max(1, Math.min(10, Math.round(5 + s.g * 1.5 + s.a * 0.8 - s.y * 0.5 + (s.min > 60 ? 0.5 : 0) + (R() * 3 - 1.5)))) }); });
    });
  });
  // the coach's tasks (invented): one for everyone with a target, one for a single player
  const tCoach = users.find(u => u.role === 'coach'), tPl = users.filter(u => u.role === 'player'), in5 = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
  const tasks = [
    { id: 'k1', title: 'Kış koşusu', body: 'Bu hafta toplam 15 km koş.', unit: 'km', target: 15, due: in5, players: null, by: tCoach.id, at: new Date().toISOString() },
    { id: 'k2', title: 'Video izle', body: 'Son maçın ilk yarısını izle, iki pozisyonunu not al.', unit: '', target: null, due: null, players: [tPl[0].id], by: tCoach.id, at: new Date().toISOString() },
  ];
  const taskDone = tPl.slice(1, 6).map((p, i) => ({ tid: 'k1', pid: p.id, amount: [15, 9, 21, 4, 12][i], note: '', at: new Date().toISOString() }));
  // prediction game (invented): most people tipped the played matches, a few the next one; two bonus questions
  const tips = [], nextM = events.filter(e => e.type === 'match' && !e.result && e.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.date.localeCompare(b.date))[0];
  events.filter(e => e.type === 'match' && e.result).forEach(e => users.forEach(u => { if (R() < 0.3) return;
    tips.push({ eid: e.id, uid: u.id, name: u.name, us: Math.floor(R() * 4), them: Math.floor(R() * 3), joker: R() < 0.05 }); }));
  if (nextM) users.slice(0, 6).forEach(u => tips.push({ eid: nextM.id, uid: u.id, name: u.name, us: 1 + Math.floor(R() * 3), them: Math.floor(R() * 2), joker: false }));
  const soon = new Date(Date.now() + 20 * 864e5).toISOString();
  const bonusQ = [{ id: 'q1', q: 'TTSC ligi kaçıncı sırada bitirir?', choices: ['1–3', '4–6', '7–10', '11+'], points: 10, closes: soon, answer: null },
    { id: 'q2', q: 'Rückrunde’de takımın gol kralı kim olur?', choices: null, points: 8, closes: soon, answer: null }];
  const bonusA = users.slice(2, 8).map((u, i) => ({ qid: 'q1', uid: u.id, name: u.name, answer: ['1–3', '4–6', '4–6', '7–10', '1–3', '4–6'][i] }));
  return { v: 2, session: { userId: null }, users, events, rsvp, attendance, stats, availability, notes, self, messages, members, bookings, repairs, games, ratings, tasks, taskDone, tips, bonusQ, bonusA, badges: [], stories: demoStories(users), storyViews: [], storyReacts: [], storyReports: [], slides: [{ id: 'sl1', title: 'Neue Trikots im Fanshop', sub: 'Heim- und Auswärtstrikot, Schal und Mütze', link: 'https://ttsc-buchen.fan12.de/', path: null, until: null }], seen: {} };
}

// ---------- first steps for someone new (home card; all done = badge 'starter') ----------
export const hasAvatar = uid => !!(db.avatars || {})[uid];
export function firstSteps(u = me()) {
  if (!u) return [];
  const web = typeof window !== 'undefined' && typeof matchMedia === 'function';
  const installed = web && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
  const sup = web ? pushSupport() : 'no';
  return [
    web && { k: 'install', done: installed, act: 'tour-again' },
    sup !== 'no' && { k: 'push', done: typeof Notification !== 'undefined' && Notification.permission === 'granted', act: 'tour-again' },
    { k: 'photo', done: hasAvatar(u.id), href: '#/me' },
    can(u, 'tips') && { k: 'tip', done: (db.tips || []).some(x => x.uid === u.id), href: '#/tips' },
    can(u, 'games') && { k: 'iq', done: (db.games || []).some(g => g.pid === u.id), href: '#/games' },
    can(u, 'games') && { k: 'duel', done: (duelOf(u.id).games || 0) > 0, href: '#/games' },
  ].filter(Boolean);
}

// ---------- ideas and bug reports to the admin ----------
export const ideasList = () => db.feedback || [];
export function sendIdea(kind, text) {
  const u = me(); text = String(text || '').trim().slice(0, 1000); if (!u || !text || !['idea', 'bug'].includes(kind)) return null;
  const f = { id: uid(), uid: u.id, name: u.name, kind, text, done: false, at: new Date().toISOString() };
  (db.feedback ||= []).unshift(f); persist();
  W(() => R.insert('feedback', { id: f.id, user_id: u.id, name: u.name, kind, text }));
  return f;
}
export function setIdeaDone(id, done = true) {
  const f = (db.feedback || []).find(x => x.id === id); if (!f) return;
  f.done = done; persist(); W(() => R.update('feedback', 'id=eq.' + id, { done }));
}

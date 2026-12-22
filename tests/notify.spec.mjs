// Who gets which push notification (supabase/functions/notify/logic.js). Run: npm run test:notify
import { plan, parseTicker } from '../supabase/functions/notify/logic.js';

const errors = [];
const check = (c, m) => { if (!c) errors.push('FAIL: ' + m); };
const P = [
  { id: 'a', name: 'Admin', role: 'admin', lang: 'tr' },
  { id: 'b', name: 'Kassier', role: 'board', lang: 'de' },
  { id: 'c', name: 'Muhammet', role: 'coach', plays: true, lang: 'tr' },
  { id: 'd', name: 'Co', role: 'coach', lang: 'de' },
  { id: 'p1', name: 'Spieler Eins', role: 'player', lang: 'de' },
  { id: 'p2', name: 'Oyuncu İki', role: 'player', lang: 'tr' },
  { id: 'x', name: 'Neu', role: 'pending', lang: 'de' },
];
const to = r => r.map(x => x.to).sort().join(',');

// team chat: every member except the sender, never a pending person
let r = plan({ type: 'messages', rows: [{ channel: 'team', from_id: 'p1', text: 'Hallo' }], profiles: P });
check(to(r) === 'a,b,c,d,p2', 'team chat recipients: ' + to(r));
check(r.find(x => x.to === 'p2').title === 'Spieler Eins' && r[0].url === '#/msg/team', 'team chat title and link');
// board chat: board and admin only
r = plan({ type: 'messages', rows: [{ channel: 'board', from_id: 'a', text: 'Kasse' }], profiles: P });
check(to(r) === 'b', 'board chat recipients: ' + to(r));
check(r[0].title === 'Admin · Vorstand', 'board chat title in the reader\'s language');

// one new match: everyone but the creator, in their own language
r = plan({ type: 'events', rows: [{ id: 'e1', type: 'match', opponent: 'SV Test', home: true, date: '2026-11-08', time: '14:30:00', created_by: 'c' }], profiles: P });
check(to(r) === 'a,b,d,p1,p2', 'event recipients: ' + to(r));
check(r.find(x => x.to === 'p1').title === 'Neuer Termin' && r.find(x => x.to === 'p2').title === 'Yeni etkinlik', 'event titles per language');
check(r[0].body.startsWith('TTSC – SV Test') && r[0].body.includes('14:30') && r[0].url === '#/ev/e1', 'event body and link: ' + r[0].body);
// four weekly trainings: one notification per person
r = plan({ type: 'events', rows: [1, 2, 3, 4].map(i => ({ id: 'e' + i, type: 'training', date: '2026-11-1' + i, time: '19:00', created_by: 'c' })), profiles: P });
check(r.length === 5 && r.find(x => x.to === 'p1').title === '4 neue Termine', 'batch of events is one notification each');

// coach note: only that player, without the note text
r = plan({ type: 'notes', rows: [{ kind: 'coach', from_id: 'c', to_id: 'p1', text: 'geheim' }], profiles: P });
check(to(r) === 'p1' && !JSON.stringify(r).includes('geheim'), 'coach note goes only to the player, no content');
// player feedback: only coaches (not the board), without the text
r = plan({ type: 'notes', rows: [{ kind: 'toCoach', from_id: 'p2', text: 'özel' }], profiles: P });
check(to(r) === 'c,d' && !JSON.stringify(r).includes('özel'), 'feedback goes to coaches only, no content');

// reminders: playing people without an answer, for trainings/matches in the next two days
r = plan({ type: 'reminders', today: '2026-11-05', profiles: P,
  events: [{ id: 't1', type: 'training', date: '2026-11-06', time: '19:00' }, { id: 'm9', type: 'match', opponent: 'Fern', home: false, date: '2026-11-15', time: '12:30' }, { id: 'f', type: 'event', title: 'Fest', date: '2026-11-06', time: '18:00' }],
  rsvps: [{ event_id: 't1', player_id: 'p2' }] });
check(to(r) === 'c,p1', 'reminder recipients (player-coach included, answered skipped): ' + to(r));
check(r.every(x => x.url === '#/ev/t1'), 'only events within two days, no club events');

r = plan({ type: 'test', profiles: P });
check(to(r) === 'a' && r[0].body === 'Bildirimler çalışıyor!', 'test goes to admins only');

// score is in: everyone in the club who has not rated yet, a club member included, never a pending person
r = plan({ type: 'rate', rows: [{ id: 'm1', type: 'match', opponent: 'SV Test', result_us: 3, result_them: 1 }], profiles: [...P, { id: 'm', name: 'Fan', role: 'member', lang: 'de' }], raters: ['p1', 'b'] });
check(to(r) === 'a,c,d,m,p2', 'rate goes to all who have not rated yet');
check(r.find(x => x.to === 'p2').title === 'Maç bitti: TTSC 3:1 SV Test' && r.find(x => x.to === 'm').url === '#/ev/m1', 'rate text and link');

// a task for everyone who plays, and one for a single player
r = plan({ type: 'tasks', rows: [{ id: 't1', title: '15 km laufen', created_by: 'c', players: null }], profiles: P });
check(to(r) === to(plan({ type: 'tasks', rows: [{ id: 't0', title: 'x', created_by: 'zz', players: null }], profiles: P }).filter(x => x.to !== 'c')) && r.every(x => x.url === '#/tasks'), 'task to every player, not to the coach who made it');
r = plan({ type: 'tasks', rows: [{ id: 't2', title: 'Video', created_by: 'c', players: ['p2'] }], profiles: P });
check(to(r) === 'p2', 'task only to the chosen player');

// Monday: the IQ league winner to the whole club, a club member included
r = plan({ type: 'iqweek', rows: [{ name: 'Can', points: 412, player_id: 'p1' }], profiles: [...P, { id: 'm', name: 'Fan', role: 'member', lang: 'tr' }] });
check(r.some(x => x.to === 'm' && x.body.includes('Can') && x.body.includes('412')) && r.find(x => x.to === 'p1').body !== r.find(x => x.to === 'm').body, 'IQ week: everyone hears the winner, the winner gets his own line');

// prediction points and the pushes around them
{ const { tipPoints } = await import('../supabase/functions/notify/logic.js'); const e = { result_us: 3, result_them: 1 };
  check(tipPoints({ us: 3, them: 1 }, e) === 4 && tipPoints({ us: 2, them: 0 }, e) === 3 && tipPoints({ us: 1, them: 0 }, e) === 2 && tipPoints({ us: 1, them: 1 }, e) === 0 && tipPoints({ us: 2, them: 0, joker: true }, e) === 6, 'tip points 4/3/2/0, joker doubles'); }
r = plan({ type: 'rate', rows: [{ id: 'm1', type: 'match', opponent: 'SV Test', result_us: 3, result_them: 1 }], profiles: P, raters: P.map(p => p.id).filter(id => id !== 'p2'), tips: [{ user_id: 'p1', us: 3, them: 1, joker: false }] });
check(to(r) === 'p1,p2' && r.find(x => x.to === 'p1').body.includes('+4') && !r.find(x => x.to === 'p2').body.includes('+'), 'result push: tip points for the tipper, rating prompt for who has not rated');
r = plan({ type: 'tipremind', rows: [{ id: 'm2', type: 'match', opponent: 'SV Test', date: '2027-03-13', time: '15:00' }], profiles: P, tips: [{ user_id: 'p1', event_id: 'm2' }] });
check(!r.some(x => x.to === 'p1') && r.some(x => x.to === 'p2') && r.every(x => x.url === '#/tips'), 'tip reminder only to who has not tipped');

// live ticker (shape as on fussball.de; score is home:guest; goals read from score changes)
const ev = (type_id, section_type_id, minute, score, ts) => ({ type_id, section_type_id, minute, score, timestamp: '2026-11-22T' + ts + '.000+0000' });
const T = { score: '2:1', actualKickoffFirstHalf: '22.11.2026 13:19:08', actualKickoffSecondHalf: '22.11.2026 14:24:54', home_team: { id: 'h' },
  events: [ev(1, 3, 54, '2:1', '13:33:33'), ev(28, 3, 46, '1:1', '13:24:59'), ev(29, 2, 47, '1:1', '13:05:38'), ev(1, 2, 41, '1:1', '12:59:34'), ev(1, 2, 16, '0:1', '12:34:39'), ev(28, 2, 1, '0:0', '12:19:13')] };
let L = parseTicker(T, true);
check(L.us === 2 && L.them === 1 && L.phase === '2' && !L.final && L.k1 === '2026-11-22T13:19:08', 'home match: score, second half, kick-off time');
check(L.goals.length === 3 && !L.goals[0].mine && L.goals[1].mine && L.goals[2].mine && L.goals[2].min === 54, 'goals with minute and side');
L = parseTicker(T, false);
check(L.us === 1 && L.them === 2 && !L.goals[0].mine === false, 'away match: score turned round');
L = parseTicker({ ...T, score: '2:1', events: [ev(29, 3, 92, '2:1', '14:20:00'), ...T.events] }, true);
check(L.final && L.phase === 'end', 'final only with the second-half end');
L = parseTicker({ score: '0:0', actualKickoffFirstHalf: '08.11.2026 14:10:51', events: [ev(28, 2, 1, '0:0', '13:10:51')] }, true);
check(L.phase === '1' && !L.final, 'an unfinished ticker never gives a result');
check(parseTicker(null, true) === null && parseTicker({ events: [] }, true).phase === 'pre', 'empty ticker');
r = plan({ type: 'goal', rows: [{ event: { id: 'm1', opponent: 'SV Test', home: true }, goal: { min: 54, mine: true, us: 2, them: 1 } }], profiles: P });
check(r.length >= 2 && r.every(x => x.tag === 'live-m1' && x.url === '#/ev/m1') && r.some(x => x.title.includes('TTSC 2:1 SV Test')), 'goal push to the whole club');
r = plan({ type: 'goal', rows: [{ event: { id: 'm1', opponent: 'SV Test', home: false }, goal: { min: 70, mine: false, us: 0, them: 1 } }], profiles: P });
check(r.some(x => x.title.includes('SV Test 1:0 TTSC')), 'away goal against: score line from the home side');

r = plan({ type: 'awards', rows: [{ season: '2026-07-01' }], profiles: P });
check(r.length >= 2 && r.every(x => x.url === '#/stats/awards'), 'awards push to the whole club');

r = plan({ type: 'stories', rows: [{ id: 's1', user_id: 'p1', name: 'Anna' }], profiles: P });
check(r.length >= 1 && !r.some(x => x.to === 'p1') && r.every(x => x.url === '#/story/s1' && x.tag === 'story'), 'new story to the club, not to the author');
r = plan({ type: 'stories', rows: [{ id: 's2', user_id: 'p1', name: 'Anna', club: true }], profiles: P });
check(r.length >= 1 && r.every(x => !x.title.includes('Anna')), 'club story push shows the club, not the person');
r = plan({ type: 'story_reports', rows: [{ story_id: 's1', author: 'Anna' }], profiles: P });
check(r.length >= 1 && r.every(x => P.find(p => p.id === x.to).role === 'admin'), 'story report only to admins');

r = plan({ type: 'profiles', rows: [{ id: 'n1', name: 'Neu Ling', role: 'pending' }, { id: 'n2', name: 'Invited', role: 'player' }], profiles: P });
check(r.length >= 1 && r.every(x => P.find(p => p.id === x.to).role === 'admin' && x.url === '#/members') && r.every(x => x.body.includes('Neu Ling')), 'join request only to admins, only for pending people');
r = plan({ type: 'feedback', rows: [{ id: 'f1', user_id: 'p1', name: 'Anna', kind: 'bug', text: 'Secret bug text' }], profiles: P });
check(r.length >= 1 && r.every(x => P.find(p => p.id === x.to).role === 'admin' && !x.body.includes('Secret') && !x.title.includes('Secret')), 'feedback push only to admins, without its text');

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('notify ok');

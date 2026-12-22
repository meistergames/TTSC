// Who gets which notification. Pure function (no network), shared by the edge function and the tests.
// Notes are private: the notification says that a note arrived, never what it says.

const TXT = {
  tr: {
    joinReq: 'Yeni katılım isteği', joinReqBody: '{name} uygulamaya katılmak istiyor.', joinReqN: '{n} kişi uygulamaya katılmak istiyor.', fbIdea: '💡 Yeni öneri', fbBug: '🐞 Hata bildirildi', fbBody: '{name} bir mesaj gönderdi.', 
    storyClub: 'Kulüpten yeni bir story var', 
    story: '{name} yeni bir story paylaştı', storyBody: 'Kulübün story\'lerine bak.', storyReport: 'Bir story bildirildi', storyReportBody: '{name} adlı kişinin story\'si uygunsuz diye bildirildi.', 
    awards: 'Sezon ödülleri açıklandı!', awardsBody: 'Gol kralı, maçın oyuncusu, tahmin şampiyonu… Kazananlara bak.', 
    goalUs: 'GOL! {score}', goalThem: 'Gol yedik · {score}', goalBody: "{min}'. dakika", 
    newEvent: 'Yeni etkinlik', newEvents: '{n} yeni etkinlik', training: 'Antrenman', match: 'Maç', event: 'Etkinlik',
    coachNote: 'Antrenöründen yeni not', coachNoteBody: '{name} sana bir not yazdı.',
    feedback: 'Oyuncudan geri bildirim', feedbackBody: '{name} antrenörlere yazdı.',
    remind: 'Cevabın bekleniyor', remindBody: '{event} · {when}. Geliyor musun?', board: 'Yönetim',
    iqWeek: 'Futbol zekası ligi', iqWeekBody: 'Geçen haftanın birincisi: {name} ({points} puan). Yeni hafta başladı!', iqWeekWin: 'Geçen haftanın birincisi sensin ({points} puan)! Yeni hafta başladı.', tipRemind: 'Tahminini yaptın mı?', tipRemindBody: '{event} · {when}. Skor tahminin bekleniyor.', tipPts: 'Tahminin {tip}: +{pts} puan.', tipZero: 'Tahminin {tip}: bu sefer puan yok.', tipWeek: 'Tahmin oyunu', tipWeekBody: 'Geçen haftanın en iyi tahmincisi: {name} ({points} puan).', tipWeekWin: 'Geçen haftanın en iyi tahmincisi sensin ({points} puan)!', task: 'Yeni görev: {title}', taskBody: 'Hocandan yeni bir görev var.', rate: 'Maç bitti: {score}', rateBody: 'Oyuncuları puanla, maçın oyuncusu senin oylarınla belli olacak.',
  },
  de: {
    joinReq: 'Neue Beitrittsanfrage', joinReqBody: '{name} möchte der App beitreten.', joinReqN: '{n} Personen möchten der App beitreten.', fbIdea: '💡 Neue Idee', fbBug: '🐞 Fehler gemeldet', fbBody: '{name} hat dir geschrieben.', 
    storyClub: 'Neue Story vom Verein', 
    story: '{name} hat eine Story geteilt', storyBody: 'Schau dir die Vereins-Storys an.', storyReport: 'Eine Story wurde gemeldet', storyReportBody: 'Die Story von {name} wurde als unpassend gemeldet.', 
    awards: 'Die Saison-Awards sind da!', awardsBody: 'Torschützenkönig, Spieler der Saison, Tippkönig … Schau dir die Sieger an.', 
    goalUs: 'TOR für TTSC! {score}', goalThem: 'Gegentor · {score}', goalBody: "{min}. Minute", 
    newEvent: 'Neuer Termin', newEvents: '{n} neue Termine', training: 'Training', match: 'Spiel', event: 'Termin',
    coachNote: 'Neue Notiz von deinem Trainer', coachNoteBody: '{name} hat dir eine Notiz geschrieben.',
    feedback: 'Feedback von einem Spieler', feedbackBody: '{name} hat den Trainern geschrieben.',
    remind: 'Deine Antwort fehlt', remindBody: '{event} · {when}. Bist du dabei?', board: 'Vorstand',
    iqWeek: 'Fußball-IQ-Liga', iqWeekBody: 'Sieger letzte Woche: {name} ({points} Punkte). Die neue Woche läuft!', iqWeekWin: 'Du hast letzte Woche gewonnen ({points} Punkte)! Die neue Woche läuft.', tipRemind: 'Schon getippt?', tipRemindBody: '{event} · {when}. Dein Tipp fehlt noch.', tipPts: 'Dein Tipp {tip}: +{pts} Punkte.', tipZero: 'Dein Tipp {tip}: diesmal keine Punkte.', tipWeek: 'Tippspiel', tipWeekBody: 'Bester Tipper letzte Woche: {name} ({points} Punkte).', tipWeekWin: 'Du warst letzte Woche der beste Tipper ({points} Punkte)!', task: 'Neue Aufgabe: {title}', taskBody: 'Dein Trainer hat dir eine Aufgabe gegeben.', rate: 'Abpfiff: {score}', rateBody: 'Bewerte die Spieler – deine Stimmen entscheiden den Spieler des Spiels.',
  },
  en: {
    joinReq: 'New join request', joinReqBody: '{name} wants to join the app.', joinReqN: '{n} people want to join the app.', fbIdea: '💡 New idea', fbBug: '🐞 Bug reported', fbBody: '{name} sent you a message.', 
    storyClub: 'New story from the club', 
    story: '{name} shared a story', storyBody: 'Have a look at the club stories.', storyReport: 'A story was reported', storyReportBody: 'The story by {name} was reported as inappropriate.', 
    awards: 'The season awards are out!', awardsBody: 'Top scorer, player of the season, prediction champion … See the winners.', 
    goalUs: 'GOAL for TTSC! {score}', goalThem: 'Goal against · {score}', goalBody: "{min}th minute", 
    newEvent: 'New event', newEvents: '{n} new events', training: 'Training', match: 'Match', event: 'Event',
    coachNote: 'New note from your coach', coachNoteBody: '{name} wrote you a note.',
    feedback: 'Feedback from a player', feedbackBody: '{name} wrote to the coaches.',
    remind: 'Your answer is missing', remindBody: '{event} · {when}. Are you in?', board: 'Board',
    iqWeek: 'Football IQ league', iqWeekBody: 'Last week\'s winner: {name} ({points} points). A new week has started!', iqWeekWin: 'You won last week ({points} points)! A new week has started.', tipRemind: 'Made your prediction?', tipRemindBody: '{event} · {when}. Your score prediction is missing.', tipPts: 'Your tip {tip}: +{pts} points.', tipZero: 'Your tip {tip}: no points this time.', tipWeek: 'Prediction game', tipWeekBody: "Last week's best predictor: {name} ({points} points).", tipWeekWin: 'You were the best predictor last week ({points} points)!', task: 'New task: {title}', taskBody: 'Your coach has given you a task.', rate: 'Full time: {score}', rateBody: 'Rate the players – your votes pick the player of the match.',
  },
  fr: {
    joinReq: 'Nouvelle demande', joinReqBody: '{name} veut rejoindre l’app.', joinReqN: '{n} personnes veulent rejoindre l’app.', fbIdea: '💡 Nouvelle idée', fbBug: '🐞 Bug signalé', fbBody: '{name} t’a écrit.', 
    storyClub: 'Nouvelle story du club', 
    story: '{name} a partagé une story', storyBody: 'Regarde les stories du club.', storyReport: 'Une story a été signalée', storyReportBody: 'La story de {name} a été signalée.', 
    awards: 'Les trophées de la saison sont là !', awardsBody: 'Meilleur buteur, homme de la saison, roi du prono … Découvre les gagnants.', 
    goalUs: 'BUT pour TTSC ! {score}', goalThem: 'But encaissé · {score}', goalBody: "{min}e minute", 
    newEvent: 'Nouvel événement', newEvents: '{n} nouveaux événements', training: 'Entraînement', match: 'Match', event: 'Événement',
    coachNote: 'Nouvelle note de ton entraîneur', coachNoteBody: '{name} t’a écrit une note.',
    feedback: 'Retour d’un joueur', feedbackBody: '{name} a écrit aux entraîneurs.',
    remind: 'Ta réponse manque', remindBody: '{event} · {when}. Tu viens ?', board: 'Comité',
    iqWeek: 'Ligue QI football', iqWeekBody: 'Vainqueur de la semaine dernière : {name} ({points} points). Nouvelle semaine !', iqWeekWin: 'Tu as gagné la semaine dernière ({points} points) ! Nouvelle semaine.', tipRemind: 'Pronostic fait ?', tipRemindBody: '{event} · {when}. Il manque ton pronostic.', tipPts: 'Ton pronostic {tip} : +{pts} points.', tipZero: 'Ton pronostic {tip} : pas de points cette fois.', tipWeek: 'Pronostics', tipWeekBody: 'Meilleur pronostiqueur la semaine dernière : {name} ({points} points).', tipWeekWin: 'Tu as été le meilleur pronostiqueur la semaine dernière ({points} points) !', task: 'Nouvelle tâche : {title}', taskBody: 'Ton entraîneur t’a donné une tâche.', rate: 'Fin du match : {score}', rateBody: 'Note les joueurs – tes votes désignent le joueur du match.',
  },
};
const LOC = { tr: 'tr-TR', de: 'de-DE', en: 'en-GB', fr: 'fr-FR' };
const tx = (lang, k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll('{' + a + '}', b), (TXT[lang] || TXT.de)[k] || TXT.de[k]);
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

const MEMBER = ['player', 'coach', 'board', 'admin'];
const isMember = p => MEMBER.includes(p.role);
const isBoard = p => p.role === 'board' || p.role === 'admin';
const isPlaying = p => p.role === 'player' || (p.plays && isMember(p));

function when(e, lang) {
  const d = new Date(e.date + 'T12:00:00Z');
  const day = d.toLocaleDateString(LOC[lang] || 'de-DE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  return `${day} ${String(e.time || '').slice(0, 5)}`.trim();
}
function title(e, lang) {
  if (e.type === 'match') return e.home ? `TTSC – ${e.opponent}` : `${e.opponent} – TTSC`;
  if (e.type === 'event') return e.title || tx(lang, 'event');
  return tx(lang, 'training');
}

/**
 * @param {object} a
 * @param {'messages'|'events'|'notes'|'reminders'|'rate'|'tasks'|'iqweek'|'tipremind'|'tipweek'} a.type
 * @param {object[]} [a.rows]    new rows (for messages/events/notes)
 * @param {object[]} a.profiles  {id, name, role, plays, lang}
 * @param {object[]} [a.events]  upcoming events (reminders)
 * @param {object[]} [a.rsvps]   {event_id, player_id} (reminders)
 * @param {string}   [a.today]   YYYY-MM-DD (reminders)
 * @param {string[]} [a.raters]  who already rated the match (rate)
 * @returns {{to: string, title: string, body: string, url: string, tag: string}[]}
 */
// prediction points: exact 4, goal difference 3, outcome 2; doubled with a joker
export function tipPoints(t, e) {
  if (e.result_us == null) return 0;
  const d = t.us - t.them, r = e.result_us - e.result_them;
  return (t.us === e.result_us && t.them === e.result_them ? 4 : d === r ? 3 : Math.sign(d) === Math.sign(r) ? 2 : 0) * (t.joker ? 2 : 1);
}
// fussball.de live ticker (JSON from ajax.liveticker) -> our live state. Score is home:guest there.
// Goals come from score changes between events (covers penalties and own goals); final only with the second-half end event,
// because tickers are sometimes left unfinished.
const localIso = s => s ? s.replace(/^(\d\d)\.(\d\d)\.(\d{4}) (\d\d:\d\d:\d\d)$/, '$3-$2-$1T$4') : null;
export function parseTicker(j, home) {
  if (!j || !Array.isArray(j.events)) return null;
  const ev = [...j.events].sort((a, b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')) || (a.minute || 0) - (b.minute || 0));
  const sc = x => { const m = /^(\d+):(\d+)$/.exec(String(x || '')); return m ? [+m[1], +m[2]] : null; };
  const side = ([h, g]) => home ? { us: h, them: g } : { us: g, them: h };
  const has = (t, sec) => ev.some(e => e.type_id === t && e.section_type_id === sec);
  const goals = []; let prev = [0, 0];
  for (const e of ev) {
    const s = sc(e.score); if (!s) continue;
    if (s[0] + s[1] > prev[0] + prev[1]) { const homeScored = s[0] > prev[0]; goals.push({ min: e.minute || 0, mine: homeScored === home, ...side(s) }); }
    prev = s;
  }
  const now = sc(j.score) || prev;
  const phase = has(29, 3) ? 'end' : has(28, 3) || j.actualKickoffSecondHalf ? '2' : has(29, 2) ? 'ht' : has(28, 2) || j.actualKickoffFirstHalf ? '1' : 'pre';
  return { ...side(now), phase, k1: localIso(j.actualKickoffFirstHalf), k2: localIso(j.actualKickoffSecondHalf), goals, final: phase === 'end' };
}
const scoreLine = (e, us, them) => e.home ? `TTSC ${us}:${them} ${e.opponent}` : `${e.opponent} ${them}:${us} TTSC`;

export function plan({ type, rows = [], profiles, events = [], rsvps = [], today, raters = [], tips = [] }) {
  const byId = Object.fromEntries(profiles.map(p => [p.id, p]));
  const out = [];
  const push = (p, t, body, url, tag) => out.push({ to: p.id, title: t, body, url, tag });

  if (type === 'messages') {
    for (const m of rows) {
      const from = byId[m.from_id];
      const who = m.channel === 'board' ? profiles.filter(isBoard) : profiles.filter(isMember);
      for (const p of who) if (p.id !== m.from_id)
        push(p, (from?.name || 'TTSC') + (m.channel === 'board' ? ' · ' + tx(p.lang, 'board') : ''), clip(m.text || '', 180), '#/msg/' + m.channel, 'chat-' + m.channel);
    }
  }

  if (type === 'events' && rows.length) {
    const creator = rows[0].created_by;
    for (const p of profiles.filter(x => isMember(x) || x.role === 'member')) {
      if (p.id === creator) continue;
      // club members (not in the team) hear about matches and club events, not trainings
      const evs = isMember(p) ? rows : rows.filter(e => e.type !== 'training');
      if (evs.length === 1) push(p, tx(p.lang, 'newEvent'), `${title(evs[0], p.lang)} · ${when(evs[0], p.lang)}`, '#/ev/' + evs[0].id, 'ev-' + evs[0].id);
      else if (evs.length) push(p, tx(p.lang, 'newEvents', { n: evs.length }), evs.slice(0, 3).map(e => `${title(e, p.lang)} · ${when(e, p.lang)}`).join('\n'), '#/cal', 'ev-batch');
    }
  }

  if (type === 'notes') {
    for (const n of rows) {
      const from = byId[n.from_id];
      if (n.kind === 'coach' && byId[n.to_id]) {
        const p = byId[n.to_id];
        push(p, tx(p.lang, 'coachNote'), tx(p.lang, 'coachNoteBody', { name: from?.name || '' }), '#/msg/notes', 'note');
      }
      if (n.kind === 'toCoach') for (const p of profiles.filter(x => x.role === 'coach' && x.id !== n.from_id))
        push(p, tx(p.lang, 'feedback'), tx(p.lang, 'feedbackBody', { name: from?.name || '' }), '#/msg/notes', 'feedback');
    }
  }

  // Monday: last week's football-IQ winner, to the whole club (the winner gets his own line)
  if (type === 'iqweek') for (const w of rows)
    for (const p of profiles.filter(x => isMember(x) || x.role === 'member'))
      push(p, tx(p.lang, 'iqWeek'), tx(p.lang, p.id === w.player_id ? 'iqWeekWin' : 'iqWeekBody', { name: w.name, points: w.points }), '#/games', 'iq-week');

  // a new task from the coach: to the players it is for (everyone who plays, or the chosen ones)
  if (type === 'tasks') for (const k of rows)
    for (const p of profiles.filter(isPlaying)) if (p.id !== k.created_by && (!k.players || k.players.includes(p.id)))
      push(p, tx(p.lang, 'task', { title: k.title }), k.body ? String(k.body).slice(0, 80) : tx(p.lang, 'taskBody'), '#/tasks', 'task-' + k.id);

  // the score is in: everyone in the club who has not rated the players yet (turned-off notifications: their choice)
  // (also: everyone who tipped hears his points; one notification with both parts)
  if (type === 'rate') for (const e of rows) {
    const done = new Set(raters), score = `TTSC ${e.result_us}:${e.result_them} ${e.opponent || ''}`.trim();
    for (const p of profiles.filter(x => isMember(x) || x.role === 'member')) {
      const tip = tips.find(x => x.user_id === p.id), parts = [];
      if (tip) { const pts = tipPoints(tip, e); parts.push(tx(p.lang, pts ? 'tipPts' : 'tipZero', { tip: `${tip.us}:${tip.them}`, pts })); }
      if (!done.has(p.id)) parts.push(tx(p.lang, 'rateBody'));
      if (parts.length) push(p, tx(p.lang, 'rate', { score }), parts.join(' '), '#/ev/' + e.id, 'rate-' + e.id);
    }
  }
  // a day before kick-off: everyone in the club who has not tipped yet
  if (type === 'tipremind') for (const e of rows)
    for (const p of profiles.filter(x => isMember(x) || x.role === 'member'))
      if (!tips.some(x => x.user_id === p.id && x.event_id === e.id)) push(p, tx(p.lang, 'tipRemind'), tx(p.lang, 'tipRemindBody', { event: title(e, p.lang), when: when(e, p.lang) }), '#/tips', 'tip-' + e.id);
  // Monday: last week's best tipper
  if (type === 'tipweek') for (const w of rows)
    for (const p of profiles.filter(x => isMember(x) || x.role === 'member'))
      push(p, tx(p.lang, 'tipWeek'), tx(p.lang, p.id === w.player_id ? 'tipWeekWin' : 'tipWeekBody', { name: w.name, points: w.points }), '#/tips', 'tip-week');

  // live goals: the whole club (team and members); one notification per match, each goal replaces the last
  if (type === 'goal') for (const { event: e, goal: g } of rows)
    for (const p of profiles.filter(x => isMember(x) || x.role === 'member'))
      push(p, tx(p.lang, g.mine ? 'goalUs' : 'goalThem', { score: scoreLine(e, g.us, g.them) }), tx(p.lang, 'goalBody', { min: g.min }), '#/ev/' + e.id, 'live-' + e.id);

  if (type === 'awards') for (const p of profiles.filter(x => isMember(x) || x.role === 'member'))
    push(p, tx(p.lang, 'awards'), tx(p.lang, 'awardsBody'), '#/stats/awards', 'awards');

  // stories: the club hears about a new one (not the author); a report goes to the admins with the author's name
  if (type === 'stories') for (const st of rows)
    for (const p of profiles.filter(x => (isMember(x) || x.role === 'member') && x.id !== st.user_id))
      push(p, st.club ? tx(p.lang, 'storyClub') : tx(p.lang, 'story', { name: st.name || '' }), tx(p.lang, 'storyBody'), '#/story/' + st.id, 'story');
  if (type === 'story_reports') for (const r of rows)
    for (const p of profiles.filter(x => x.role === 'admin'))
      push(p, tx(p.lang, 'storyReport'), tx(p.lang, 'storyReportBody', { name: r.author || '' }), '#/story/' + r.story_id, 'story-report');

  // someone asked to join (not invited, so role 'pending'): the admins approve on the members page
  if (type === 'profiles') {
    const req = rows.filter(r => r.role === 'pending');
    if (req.length) for (const p of profiles.filter(x => x.role === 'admin'))
      push(p, tx(p.lang, 'joinReq'), req.length === 1 ? tx(p.lang, 'joinReqBody', { name: req[0].name || '' }) : tx(p.lang, 'joinReqN', { n: req.length }), '#/members', 'join');
  }
  // an idea or a bug report: only who and what kind, never the text
  if (type === 'feedback') for (const f of rows)
    for (const p of profiles.filter(x => x.role === 'admin' && x.id !== f.user_id))
      push(p, tx(p.lang, f.kind === 'bug' ? 'fbBug' : 'fbIdea'), tx(p.lang, 'fbBody', { name: f.name || '' }), '#/ideas', 'feedback');

  // test from the database workflow: only the admins
  if (type === 'test') for (const p of profiles.filter(x => x.role === 'admin'))
    push(p, 'TTSC 🔔', ({ tr: 'Bildirimler çalışıyor!', de: 'Benachrichtigungen funktionieren!', en: 'Notifications work!', fr: 'Les notifications marchent !' })[p.lang] || 'Benachrichtigungen funktionieren!', '#/me', 'test');

  if (type === 'reminders') {
    const end = new Date(today + 'T12:00:00Z'); end.setUTCDate(end.getUTCDate() + 2);
    const last = end.toISOString().slice(0, 10);
    const soon = events.filter(e => e.type !== 'event' && e.date > today && e.date <= last);
    const answered = new Set(rsvps.map(r => r.event_id + '/' + r.player_id));
    for (const e of soon) for (const p of profiles.filter(isPlaying))
      if (!answered.has(e.id + '/' + p.id)) push(p, tx(p.lang, 'remind'), tx(p.lang, 'remindBody', { event: title(e, p.lang), when: when(e, p.lang) }), '#/ev/' + e.id, 'remind-' + e.id);
  }
  return out;
}

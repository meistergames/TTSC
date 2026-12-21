// Kahoot-style club quiz. One phone/laptop hosts (shown on a TV or projector), everyone else joins with a 6-digit code.
// The host holds all state and scores (by its own clock); players only send their choice. Each player sees the
// question in their own language. Nothing is stored on the server; messages go through a live room (js/rt.js).
import { t, T, getLang } from './i18n.js';
import { CLUB } from './club.js';
import { BANK } from './quiz-bank.js';
import { room } from './rt.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LANGS4 = ['tr', 'de', 'en', 'fr'];
const COLORS = ['#E21B3C', '#1368CE', '#D89E00', '#26890C'];
const SHAPES = ['M12 3l9 16H3z', 'M12 2l10 10-10 10L2 12z', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M4 4h16v16H4z'];
const shape = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPES[i]}" fill="#fff"/></svg>`;
export const CATS = [
  { k: 'club', from: ['club'] }, { k: 'de', from: ['de'] }, { k: 'eu', from: ['eu'] }, { k: 'wo', from: ['wo'] }, { k: 'tr', from: ['tr'] },
  { k: 'fbx', from: ['fb'] }, { k: 'car', from: ['car'] }, { k: 'gk', from: ['hist', 'geo', 'sci', 'spo', 'art', 'gen'] },
];
// a text in my language: plain string, or {tr, de, en, fr?} (French falls back to English)
export const txt = (o, l = getLang()) => typeof o === 'string' || typeof o === 'number' ? String(o) : (o?.[l] ?? o?.en ?? o?.de ?? '');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const all4 = (key, vars = {}) => Object.fromEntries(LANGS4.map(l => { let s = T[l]?.[key] ?? T.de[key]; for (const k in vars) s = s.replaceAll('{' + k + '}', txt(vars[k], l)); return [l, s]; }));
const uniq = a => [...new Set(a.map(String))];

// ---------- questions about the club, made from the app's own data ----------
// d = { players:[{name,num}], scorers:[{name,goals}], results:[{opp,us,them,date}], place, motm:[{name,n}] }
export function clubQuestions(d) {
  const out = [], add = (key, vars, right, wrong) => { const w = uniq(wrong).filter(x => x !== String(right)).slice(0, 3); if (w.length === 3) out.push({ c: 'club', q: all4(key, vars), a: [String(right), ...w] }); };
  const near = (n, step = 1) => shuffle([-3, -2, -1, 1, 2, 3].map(k => n + k * step)).filter(x => x >= 0);
  add('qz_c_founded', { c: CLUB.name }, CLUB.founded, [CLUB.founded - 6, CLUB.founded + 4, CLUB.founded + 11, CLUB.founded - 13]);
  const sc = (d.scorers || []).filter(r => r.goals > 0).sort((a, b) => b.goals - a.goals);
  if (sc.length >= 4 && sc[0].goals > sc[1].goals) add('qz_c_top', { c: CLUB.short }, sc[0].name, sc.slice(1).map(r => r.name));
  shuffle(sc.slice(0, 6)).slice(0, 2).forEach(r => add('qz_c_goals', { p: r.name }, r.goals, near(r.goals)));
  shuffle(d.results || []).slice(0, 3).forEach(r => { const s = (u, th) => `${CLUB.short} ${u}:${th}`;
    add('qz_c_result', { o: r.opp }, s(r.us, r.them), [s(r.them, r.us), s(r.us + 1, r.them), s(r.us, r.them + 1), s(Math.max(0, r.us - 1), r.them)]); });
  if (d.place) add('qz_c_place', { c: CLUB.short }, d.place + '.', near(d.place).filter(x => x > 0).map(x => x + '.'));
  const mo = d.motm || [];
  if (mo.length >= 4 && mo[0].n > mo[1].n) add('qz_c_motm', {}, mo[0].name, mo.slice(1).map(m => m.name));
  const pl = (d.players || []).filter(p => p.num);
  shuffle(pl).slice(0, 2).forEach(p => add('qz_c_num', { n: p.num }, p.name, shuffle(pl.filter(x => x !== p)).map(x => x.name)));
  return out;
}

// n questions from the chosen categories, mixed evenly; answers shuffled, the right index kept on the host only
export function pickQuestions(cats, n, extra, club) {
  const seen = new Set(), fresh = q => { const k = txt(q.q, 'en').toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; };
  const pools = cats.map(k => { const from = CATS.find(c => c.k === k)?.from || []; return shuffle(k === 'club' ? club : [...BANK, ...extra].filter(q => from.includes(q.c))); }).filter(p => p.length);
  const out = [];
  while (out.length < n && pools.some(p => p.length)) for (const p of pools) { while (p.length && out.length < n) { const q = p.pop(); if (fresh(q)) { out.push(q); break; } } }
  return out.map(q => { const order = shuffle([0, 1, 2, 3]); return { c: q.c, q: q.q, a: order.map(i => q.a[i]), right: order.indexOf(0) }; });
}
export const points = (ok, ms, total, streak) => ok ? Math.round(1000 * (1 - Math.min(1, ms / total) / 2)) + Math.min(300, 100 * Math.max(0, streak - 1)) : 0;

// ---------- the overlay ----------
let cur = null;
function overlay() {
  cur?.close?.();
  const el = document.createElement('div'); el.id = 'qz'; el.className = 'qz'; document.body.appendChild(el);
  return el;
}
const top = (inner, close = true) => `<div class="qz-top"><b>${t('qz_title')}</b>${inner || ''}${close ? `<button class="qz-x" data-q="x" aria-label="×">×</button>` : ''}</div>`;

// ---------- host ----------
// opts: { me, demo, token, bots:[names] (demo only), club: data for clubQuestions }
export async function host(opts) {
  const el = overlay();
  const st = { phase: 'setup', cats: ['club', 'de', 'eu', 'wo', 'tr'], n: 10, time: 20, code: '', players: new Map(), qs: [], i: -1, qAt: 0, answers: new Map(), timer: null, rt: null };
  let extra = [];
  import('./quiz-extra.js').then(m => { extra = m.EXTRA; }).catch(() => {});
  const club = clubQuestions(opts.club || {});
  const close = () => { clearInterval(st.timer); st.rt?.send('bye', {}); st.rt?.close(); el.remove(); document.removeEventListener('keydown', key); cur = null; };
  cur = { close };
  const key = e => { if (e.key === 'Escape') close(); if ((e.key === ' ' || e.key === 'Enter') && st.phase === 'reveal') next(); };
  document.addEventListener('keydown', key);
  const board = () => [...st.players.values()].sort((a, b) => b.pts - a.pts);
  const lobbyMsg = () => ({ players: [...st.players.values()].map(p => ({ id: p.id, name: p.name })) });
  const qMsg = () => { const q = st.qs[st.i]; return { i: st.i, n: st.qs.length, c: q.c, q: q.q, a: q.a, t: st.time, left: Math.max(0, st.time * 1000 - (Date.now() - st.qAt)) }; };
  const revealMsg = () => { const q = st.qs[st.i], counts = [0, 0, 0, 0]; st.answers.forEach(a => counts[a.c]++);
    const b = board(), you = {}; b.forEach((p, r) => { you[p.id] = { pts: p.pts, gain: p.gain, ok: p.ok, rank: r + 1, streak: p.streak }; });
    return { i: st.i, n: st.qs.length, right: q.right, counts, you, top: b.slice(0, 5).map(p => ({ name: p.name, pts: p.pts })) }; };
  const endMsg = () => { const b = board(), you = {}; b.forEach((p, r) => { you[p.id] = { pts: p.pts, rank: r + 1 }; }); return { top: b.map(p => ({ name: p.name, pts: p.pts })), you }; };
  const state = () => st.phase === 'lobby' ? ['lobby', lobbyMsg()] : st.phase === 'q' ? ['q', qMsg()] : st.phase === 'reveal' ? ['reveal', revealMsg()] : st.phase === 'end' ? ['end', endMsg()] : null;
  function onMsg(ev, p) {
    if (!p || typeof p.id !== 'string') return;
    if (ev === 'join') {
      const name = String(p.name || '?').slice(0, 24);
      if (!st.players.has(p.id)) st.players.set(p.id, { id: p.id, name, pts: 0, gain: 0, ok: false, streak: 0 });
      st.rt.send('lobby', lobbyMsg()); const s = state(); if (s && s[0] !== 'lobby') st.rt.send(...s);
      if (st.phase === 'lobby') draw();
    } else if (ev === 'ans' && st.phase === 'q' && p.i === st.i && !st.answers.has(p.id) && st.players.has(p.id) && p.c >= 0 && p.c < 4) {
      st.answers.set(p.id, { c: p.c, ms: Date.now() - st.qAt });
      const tally = el.querySelector('.qz-tally'); if (tally) tally.textContent = t('qz_answers', { n: st.answers.size });
      if (st.answers.size >= st.players.size) reveal();
    }
  }
  function open() {
    st.qs = pickQuestions(st.cats, st.n, extra, club);
    if (st.qs.length < Math.min(5, st.n)) { el.querySelector('.qz-err').textContent = t('qz_none'); return; }
    st.code = String(Math.floor(100000 + Math.random() * 900000));
    st.rt = room('quiz-' + st.code, onMsg, { demo: opts.demo, token: opts.token, onUp: v => { if (v) { const s = state(); if (s) st.rt.send(...s); } } });
    st.phase = 'lobby'; draw();
    if (opts.demo) (opts.bots || []).forEach((name, k) => setTimeout(() => onMsg('join', { id: 'bot' + k, name }), 400 + k * 250));
  }
  function ask() {
    st.i++; st.answers.clear(); st.qAt = Date.now(); st.phase = 'q';
    st.rt.send('q', qMsg()); draw();
    if (opts.demo) [...st.players.keys()].filter(id => id.startsWith('bot')).forEach(id => setTimeout(() => {
      if (st.phase !== 'q') return; const q = st.qs[st.i]; onMsg('ans', { id, i: st.i, c: Math.random() < 0.6 ? q.right : Math.floor(Math.random() * 4) }); }, 700 + Math.random() * 2500));
    clearInterval(st.timer);
    st.timer = setInterval(() => { const left = st.time - (Date.now() - st.qAt) / 1000; const c = el.querySelector('.qz-clock'); if (c) c.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) reveal(); }, 250);
  }
  function reveal() {
    if (st.phase !== 'q') return; clearInterval(st.timer);
    const q = st.qs[st.i];
    st.players.forEach(p => { const a = st.answers.get(p.id); p.ok = !!a && a.c === q.right; p.streak = p.ok ? p.streak + 1 : 0; p.gain = a ? points(p.ok, a.ms, st.time * 1000, p.streak) : 0; p.pts += p.gain; });
    st.phase = 'reveal'; st.rt.send('reveal', revealMsg()); draw();
  }
  function next() { if (st.i + 1 < st.qs.length) ask(); else { st.phase = 'end'; st.rt.send('end', endMsg()); draw(); } }
  function draw() {
    const lang = getLang();
    if (st.phase === 'setup') {
      el.innerHTML = top() + `<div class="qz-body qz-setup"><h2>${t('qz_host')}</h2><p class="qz-muted">${t('qz_host_d')}</p>
        <div class="qz-lbl">${t('qz_cats')}</div><div class="qz-chips">${CATS.map(c => `<button class="qz-chip ${st.cats.includes(c.k) ? 'on' : ''}" data-q="cat" data-v="${c.k}">${t('qz_cat_' + c.k)}</button>`).join('')}</div>
        <div class="qz-lbl">${t('qz_count')}</div><div class="qz-chips">${[10, 15, 20].map(n => `<button class="qz-chip ${st.n === n ? 'on' : ''}" data-q="n" data-v="${n}">${n}</button>`).join('')}</div>
        <div class="qz-lbl">${t('qz_time')}</div><div class="qz-chips">${[15, 20, 30].map(n => `<button class="qz-chip ${st.time === n ? 'on' : ''}" data-q="time" data-v="${n}">${n}</button>`).join('')}</div>
        <p class="qz-err"></p><button class="qz-big" data-q="open">${t('qz_open')}</button></div>`;
    } else if (st.phase === 'lobby') {
      el.innerHTML = top() + `<div class="qz-body qz-lobby"><p class="qz-muted">${t('qz_how')}</p><div class="qz-code">${st.code.replace(/(\d{3})(\d{3})/, '$1 $2')}</div>
        <div class="qz-lbl">${t('qz_players', { n: st.players.size })}</div><div class="qz-names">${[...st.players.values()].map(p => `<span>${esc(p.name)}</span>`).join('')}</div>
        <p class="qz-err"></p><button class="qz-big" data-q="start">${t('qz_start')}</button></div>`;
    } else if (st.phase === 'q') {
      const q = st.qs[st.i];
      el.innerHTML = top(`<span>${t('qz_q', { i: st.i + 1, n: st.qs.length })} · ${t('qz_cat_' + (CATS.find(c => c.from.includes(q.c))?.k || 'gk'))}</span>`) + `<div class="qz-body qz-q">
        <h1 class="qz-qt">${esc(txt(q.q, lang))}</h1><div class="qz-mid"><span class="qz-clock">${st.time}</span><span class="qz-tally">${t('qz_answers', { n: 0 })}</span></div>
        <div class="qz-grid">${q.a.map((a, k) => `<div class="qz-a" style="--c:${COLORS[k]}">${shape(k)}<span>${esc(txt(a, lang))}</span></div>`).join('')}</div>
        <button class="qz-skip" data-q="skip">›</button></div>`;
    } else if (st.phase === 'reveal') {
      const q = st.qs[st.i], m = revealMsg(), max = Math.max(1, ...m.counts);
      el.innerHTML = top(`<span>${t('qz_q', { i: st.i + 1, n: st.qs.length })}</span>`) + `<div class="qz-body qz-rev">
        <h2 class="qz-qt sm">${esc(txt(q.q, lang))}</h2>
        <div class="qz-bars">${q.a.map((a, k) => `<div class="qz-bar ${k === q.right ? 'ok' : 'no'}" style="--c:${COLORS[k]}"><i style="height:${Math.round(m.counts[k] / max * 100)}%"></i><b>${m.counts[k]}</b><span>${shape(k)} ${esc(txt(a, lang))}</span></div>`).join('')}</div>
        <ol class="qz-board">${m.top.map(p => `<li><span>${esc(p.name)}</span><b>${p.pts}</b></li>`).join('')}</ol>
        <button class="qz-big" data-q="next">${st.i + 1 < st.qs.length ? t('qz_next') : t('qz_final')}</button></div>`;
    } else if (st.phase === 'end') {
      const b = board();
      el.innerHTML = top() + `<div class="qz-body qz-end"><h2>${t('qz_final')}</h2>
        <div class="qz-podium">${[1, 0, 2].map(r => b[r] ? `<div class="qz-pod p${r + 1}"><span>${esc(b[r].name)}</span><b>${b[r].pts}</b><i>${r + 1}</i></div>` : '<div></div>').join('')}</div>
        <ol class="qz-board" start="4">${b.slice(3).map(p => `<li><span>${esc(p.name)}</span><b>${p.pts}</b></li>`).join('')}</ol>
        <button class="qz-big" data-q="x">${t('qz_end')}</button></div>`;
    }
  }
  el.onclick = e => {
    const b = e.target.closest('[data-q]'); if (!b) return; const v = b.dataset.v;
    switch (b.dataset.q) {
      case 'x': close(); break;
      case 'cat': st.cats = st.cats.includes(v) ? st.cats.filter(x => x !== v) : [...st.cats, v]; draw(); break;
      case 'n': st.n = +v; draw(); break;
      case 'time': st.time = +v; draw(); break;
      case 'open': if (!st.cats.length) { el.querySelector('.qz-err').textContent = t('qz_none'); break; } open(); break;
      case 'start': if (!st.players.size) { el.querySelector('.qz-err').textContent = t('qz_need1'); break; } ask(); break;
      case 'skip': reveal(); break;
      case 'next': next(); break;
    }
  };
  el.requestFullscreen?.().catch(() => {});
  draw();
}

// ---------- player ----------
// opts: { code, me:{id,name}, demo, token }
export function join(opts) {
  const el = overlay(), lang = getLang();
  const st = { phase: 'connecting', joined: false, q: null, mine: null, last: null, rt: null, wait: null };
  const close = () => { clearInterval(st.wait); st.rt?.close(); el.remove(); cur = null; };
  cur = { close };
  const sendJoin = () => st.rt.send('join', { id: opts.me.id, name: opts.me.name });
  function onMsg(ev, p) {
    if (ev === 'lobby') { const inn = (p.players || []).some(x => x.id === opts.me.id); if (inn && !st.joined) { st.joined = true; clearInterval(st.wait); if (st.phase === 'connecting' || st.phase === 'nohost') { st.phase = 'wait'; draw(); } } return; }
    if (ev === 'q') { if (st.q?.i === p.i) return; st.q = p; st.mine = null; st.phase = 'q'; st.qEnd = Date.now() + (p.left ?? p.t * 1000); draw(); }
    else if (ev === 'reveal') { st.last = p; st.phase = 'reveal'; draw(); }
    else if (ev === 'end') { st.last = p; st.phase = 'end'; draw(); }
    else if (ev === 'bye') { st.phase = 'closed'; draw(); }
  }
  st.rt = room('quiz-' + opts.code, onMsg, { demo: opts.demo, token: opts.token, onUp: v => { if (v) sendJoin(); } });
  let tries = 0;
  st.wait = setInterval(() => { if (st.joined) return; if (++tries > 6 && st.phase === 'connecting') { st.phase = 'nohost'; draw(); } sendJoin(); }, 1500);
  function draw() {
    const head = top(`<span>${esc(opts.me.name)}</span>`);
    if (st.phase === 'connecting') el.innerHTML = head + `<div class="qz-body qz-center"><div class="qz-spin"></div><p>${t('qz_connecting')}</p></div>`;
    else if (st.phase === 'nohost') el.innerHTML = head + `<div class="qz-body qz-center"><p>${t('qz_nohost')}</p><p class="qz-muted">${t('qz_code')}: ${esc(opts.code)}</p><button class="qz-big" data-q="x">OK</button></div>`;
    else if (st.phase === 'wait') el.innerHTML = head + `<div class="qz-body qz-center"><div class="qz-ok-ic">✓</div><p>${t('qz_waiting')}</p></div>`;
    else if (st.phase === 'q') {
      const q = st.q;
      el.innerHTML = head + `<div class="qz-body qz-pq"><div class="qz-mid"><span>${t('qz_q', { i: q.i + 1, n: q.n })}</span><span class="qz-clock"></span></div>
        <h2 class="qz-qt sm">${esc(txt(q.q, lang))}</h2>
        ${st.mine == null ? `<div class="qz-grid qz-ph">${q.a.map((a, k) => `<button class="qz-a" data-q="ans" data-v="${k}" style="--c:${COLORS[k]}">${shape(k)}<span>${esc(txt(a, lang))}</span></button>`).join('')}</div>`
          : `<div class="qz-center"><div class="qz-a picked" style="--c:${COLORS[st.mine]}">${shape(st.mine)}<span>${esc(txt(q.a[st.mine], lang))}</span></div><p>${t('qz_sent')}</p></div>`}</div>`;
      const tick = () => { const c = el.querySelector('.qz-clock'); if (!c || st.phase !== 'q') return; c.textContent = Math.max(0, Math.ceil((st.qEnd - Date.now()) / 1000)); requestAnimationFrame(() => setTimeout(tick, 250)); };
      tick();
    } else if (st.phase === 'reveal') {
      const y = st.last.you?.[opts.me.id], q = st.q, ok = !!y?.ok, none = st.mine == null;
      el.innerHTML = head + `<div class="qz-body qz-center qz-res ${ok ? 'ok' : 'no'}"><div class="qz-ok-ic">${ok ? '✓' : '✗'}</div><h2>${ok ? t('qz_right') : none ? t('qz_late') : t('qz_wrong')}</h2>
        ${y ? `<p class="qz-gain">+${y.gain}</p>${y.streak > 1 ? `<p class="qz-muted">🔥 ${t('qz_streak', { n: y.streak })}</p>` : ''}<p>${t('qz_rank', { n: y.rank })} · ${t('qz_pts', { n: y.pts })}</p>` : ''}
        ${q ? `<div class="qz-a picked sm" style="--c:${COLORS[st.last.right]}">${shape(st.last.right)}<span>${esc(txt(q.a[st.last.right], lang))}</span></div>` : ''}</div>`;
    } else if (st.phase === 'end') {
      const y = st.last.you?.[opts.me.id];
      el.innerHTML = head + `<div class="qz-body qz-center"><div class="qz-ok-ic">${y && y.rank <= 3 ? ['🥇', '🥈', '🥉'][y.rank - 1] : '🏁'}</div><h2>${y ? t('qz_rank', { n: y.rank }) : t('qz_final')}</h2>${y ? `<p>${t('qz_pts', { n: y.pts })}</p>` : ''}
        <ol class="qz-board">${(st.last.top || []).slice(0, 5).map(p => `<li><span>${esc(p.name)}</span><b>${p.pts}</b></li>`).join('')}</ol><button class="qz-big" data-q="x">${t('qz_end')}</button></div>`;
    } else if (st.phase === 'closed') el.innerHTML = head + `<div class="qz-body qz-center"><p>${t('qz_closed')}</p><button class="qz-big" data-q="x">OK</button></div>`;
  }
  el.onclick = e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    if (b.dataset.q === 'x') close();
    else if (b.dataset.q === 'ans' && st.phase === 'q' && st.mine == null) { st.mine = +b.dataset.v; st.rt.send('ans', { id: opts.me.id, i: st.q.i, c: st.mine }); navigator.vibrate?.(30); draw(); }
  };
  draw();
}

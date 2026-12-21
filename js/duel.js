// Düello: 1-on-1 head-ball game. Now: against the computer. Next: two phones online, then club tournaments.
// The engine (js/duel/engine.js) is sport-neutral; football lives in js/duel/football.js.
import { t } from './i18n.js';
import * as S from './store.js';
import { CLUB } from './club.js';
import { STEP, newState, step, cpu, throwChaos, canThrow, CHAOS } from './duel/engine.js';
import { football, draw } from './duel/football.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KITS = {
  home: { main: CLUB.colors.accent, alt: '#111', shoe: CLUB.colors.accent, skin: '#E9B98F', hair: '#2b1d14' },
  cpu: { main: '#1F6FEB', alt: '#F2C14E', shoe: '#1F6FEB', skin: '#C98B5E', hair: '#111' },
};
const first = n => String(n || '').split(' ')[0];
const record = () => { try { return JSON.parse(S.pref('duel-cpu') || '{}'); } catch (e) { return {}; } };
const saveRecord = (k) => { const r = record(); r[k] = (r[k] || 0) + 1; S.setPref('duel-cpu', JSON.stringify(r)); };

// ---------- sounds made on the fly (no files): kicks, referee whistle, crowd roar / boos, fan horn ----------
let ac = null, noiseBuf = null;
function audio() {
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = 0.985 * b + 0.15 * (Math.random() * 2 - 1); d[i] = b; } }
  return ac;
}
function tone(type, f0, f1, dur, vol, at = 0) {
  const a = audio(), o = a.createOscillator(), g = a.createGain(), now = a.currentTime + at; o.connect(g); g.connect(a.destination);
  o.type = type; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(f1, now + dur);
  g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur); o.start(now); o.stop(now + dur);
}
// referee whistle: a high tone with the fast warble of the pea inside
function whistle(dur = 0.35, at = 0) {
  const a = audio(), now = a.currentTime + at, o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), g = a.createGain();
  o.type = 'sine'; o.frequency.value = 2950; lfo.frequency.value = 38; lg.gain.value = 140; lfo.connect(lg); lg.connect(o.frequency);
  o.connect(g); g.connect(a.destination);
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.22, now + 0.03); g.gain.setValueAtTime(0.22, now + dur - 0.06); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.start(now); lfo.start(now); o.stop(now + dur); lfo.stop(now + dur);
}
// the crowd: filtered noise that swells and fades. cheer = bright roar, boo = low "buuuh"
function crowd(kind, at = 0) {
  const a = audio(), now = a.currentTime + at, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), dur = kind === 'boo' ? 2.6 : 2.4;
  src.buffer = noiseBuf; f.type = kind === 'boo' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'boo' ? 420 : 1100; f.Q.value = kind === 'boo' ? 1.2 : 0.5;
  src.connect(f); f.connect(g); g.connect(a.destination);
  const peak = kind === 'boo' ? 1.1 : 0.9;
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(peak, now + 0.35); g.gain.setValueAtTime(peak, now + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.start(now); src.stop(now + dur);
  if (kind === 'boo') { // many low voices: "buuuh"
    [110, 131, 147, 98].forEach((hz, i) => { const o = a.createOscillator(), lp = a.createBiquadFilter(), og = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * 1.08, now); o.frequency.linearRampToValueAtTime(hz * 0.92, now + dur);
      lp.type = 'lowpass'; lp.frequency.value = 380; o.connect(lp); lp.connect(og); og.connect(a.destination);
      og.gain.setValueAtTime(0.0001, now); og.gain.exponentialRampToValueAtTime(0.05, now + 0.4 + i * 0.05); og.gain.exponentialRampToValueAtTime(0.0001, now + dur); o.start(now); o.stop(now + dur); });
  }
}
function sound(kind) {
  try {
    if (kind === 'shot') tone('triangle', 180, 60, 0.12, 0.5);
    else if (kind === 'head' || kind === 'touch') tone('sine', 240, 120, 0.08, 0.25);
    else if (kind === 'post') tone('square', 900, 600, 0.15, 0.12);
    else if (kind === 'beep') tone('sine', 880, 880, 0.15, 0.2);
    else if (kind === 'whistle') whistle(0.5);
    else if (kind === 'end') { whistle(0.3); whistle(0.3, 0.4); whistle(0.8, 0.8); }
    else if (kind === 'goal') { whistle(0.35); crowd('cheer', 0.15); }
    else if (kind === 'cheer') crowd('cheer');
    else if (kind === 'boo') crowd('boo');
    else if (kind === 'horn') { [0, 0.28, 0.56].forEach((at, i) => { tone('square', i === 2 ? 392 : 440, i === 2 ? 390 : 438, i === 2 ? 0.55 : 0.2, 0.09, at); tone('square', i === 2 ? 494 : 554, i === 2 ? 492 : 552, i === 2 ? 0.55 : 0.2, 0.07, at); }); }
    else if (kind === 'drop') tone('sine', 1400, 300, 0.7, 0.12);
    else if (kind === 'boom') { tone('sawtooth', 120, 30, 0.6, 0.4); crowd('cheer'); }
    else if (kind === 'frozen') { tone('sine', 1800, 3200, 0.35, 0.12); tone('sine', 2400, 4000, 0.35, 0.08, 0.08); }
    else if (kind === 'slip') tone('sine', 700, 180, 0.45, 0.18);
  } catch (e) { /* no sound */ }
}

// confetti that floats down from the top (club colours and white)
function confettiBurst(list) {
  const cols = [CLUB.colors.accent, '#ffffff', CLUB.colors.gold || '#F2C14E', CLUB.colors.accentDeep || '#7E0718'];
  for (let i = 0; i < 110; i++) list.push({ x: Math.random() * 1000, y: -20 - Math.random() * 220, vx: (Math.random() - 0.5) * 60, vy: 70 + Math.random() * 90, a: Math.random() * 6, va: (Math.random() - 0.5) * 9, w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: cols[i % cols.length], ph: Math.random() * 6 });
}
function confettiDraw(c, list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i]; p.ph += dt * 3; p.x += (p.vx + Math.sin(p.ph) * 40) * dt; p.y += p.vy * dt; p.a += p.va * dt;
    if (p.y > 580) { list.splice(i, 1); continue; }
    c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.abs(Math.cos(p.ph))); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
  }
}

// big countdown number over the frozen pitch
function countdown(c, big, small) {
  c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, 1000, 560);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 10;
  c.font = '800 160px "Barlow Condensed", sans-serif'; c.strokeText(big, 500, 250); c.fillText(big, 500, 250);
  if (small) { c.font = '600 28px "Barlow Condensed", sans-serif'; c.fillText(small, 500, 360); }
  c.restore();
}
let cur = null;
export function open(u) {
  cur?.close();
  const el = document.createElement('div'); el.id = 'du'; el.className = 'du'; document.body.appendChild(el);
  const st = { level: +(S.pref('duel-level') ?? 1), target: +(S.pref('duel-target') || 5), mode: S.pref('duel-mode') === 'chaos' ? 'chaos' : 'normal', game: null, raf: 0 };
  const me = { name: first(u.name), img: null };
  const src = S.avatarSrc(u.id); if (src) { me.img = new Image(); me.img.src = src; }
  const close = () => { cancelAnimationFrame(st.raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); el.remove(); cur = null; };
  cur = { close };
  const keys = {};
  const kd = e => { if (e.key === 'Escape') { st.game ? menu() : close(); return; } keys[e.code] = true; if (st.game && ['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); };
  const ku = e => { keys[e.code] = false; };
  document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);

  function menu() {
    cancelAnimationFrame(st.raf); st.game = null;
    const r = record();
    el.innerHTML = `<div class="du-menu"><button class="du-x" data-d="x" aria-label="×">×</button>
      <h1>DÜELLO</h1><p class="du-sub">${t('du_intro')}</p>
      <div class="du-card"><h2>${t('du_cpu')}</h2>
        <div class="du-lbl">${t('du_level')}</div><div class="du-chips">${['du_easy', 'du_mid', 'du_hard'].map((k, i) => `<button class="du-chip ${st.level === i ? 'on' : ''}" data-d="lvl" data-v="${i}">${t(k)}</button>`).join('')}</div>
        <div class="du-lbl">${t('du_mode')}</div><div class="du-chips">${['normal', 'chaos'].map(m => `<button class="du-chip ${st.mode === m ? 'on' : ''}" data-d="mode" data-v="${m}">${m === 'chaos' ? '🌪️ ' : ''}${t('du_' + m)}</button>`).join('')}</div>
        ${st.mode === 'chaos' ? `<p class="du-rec">${t('du_chaos_hint')}</p>` : ''}
        <div class="du-lbl">${t('du_target')}</div><div class="du-chips">${[5, 10, 15, 20].map(n => `<button class="du-chip ${st.target === n ? 'on' : ''}" data-d="target" data-v="${n}">${n}</button>`).join('')}</div>
        <p class="du-rec">${t('du_target_hint')}</p>
        ${r.w || r.d || r.l ? `<p class="du-rec">${t('du_record', { w: r.w || 0, d: r.d || 0, l: r.l || 0 })}</p>` : ''}
        <button class="du-go" data-d="play">${t('du_start')}</button></div>
      <div class="du-card off"><h2>${t('du_online')}</h2><span>${t('du_soon')}</span></div>
      <div class="du-card off"><h2>${t('du_cup')}</h2><span>${t('du_soon')}</span></div>
      <p class="du-keys">${t('du_keys')}</p></div>`;
  }

  function play() {
    S.logPlay('Düello');
    football.accent = CLUB.colors.accent;
    const s = newState(football, { length: 180, target: st.target }), ai = {};
    const names = [me.name, t('du_cpu_name')], chaos = st.mode === 'chaos';
    el.innerHTML = `<div class="du-stage"><canvas class="du-cv"></canvas><button class="du-x du-pause" data-d="menu" aria-label="×">×</button>
      <p class="du-turn">${t('du_turn')}</p>
      <div class="du-fan">${[['confetti', '🎉'], ['horn', '📣'], ['boo', '👎'], ['cheer', '🙌']].map(([k, e]) => `<button data-f="${k}" aria-label="${t('du_fan_' + k)}">${e}</button>`).join('')}${chaos ? `<button data-f="throw" class="thr" aria-label="${t('du_throw')}">🎲<i>3</i></button>` : ''}</div>
      <div class="du-toast" aria-live="polite"></div>
      <div class="du-zone joy" data-z="joy"><div class="du-joy"><div class="du-knob"></div></div></div>
      <div class="du-zone shoot" data-z="shoot"><span class="du-shoot-hint">⚽<small>${t('du_kick')}</small></span></div></div></div>`;
    const cv = el.querySelector('canvas'), c = cv.getContext('2d'), touch = { l: false, r: false, j: false, k: false };
    // left side: a floating joystick (slide left/right to run, up to jump); right side: tap anywhere to shoot
    const zj = el.querySelector('[data-z="joy"]'), joy = el.querySelector('.du-joy'), knob = el.querySelector('.du-knob'), zs = el.querySelector('[data-z="shoot"]');
    let jid = null, ox = 0, oy = 0;
    const home = () => { joy.style.left = ''; joy.style.top = ''; joy.classList.remove('on'); knob.style.transform = ''; touch.l = touch.r = touch.j = false; jid = null; };
    zj.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { zj.setPointerCapture(jid); } catch (x) { /* ignore */ }
      const r = zj.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; joy.style.left = (ox - r.left) + 'px'; joy.style.top = (oy - r.top) + 'px'; joy.classList.add('on'); });
    zj.addEventListener('pointermove', e => { if (e.pointerId !== jid) return;
      let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), R = 50; if (d > R) { dx *= R / d; dy *= R / d; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`; touch.l = dx < -14; touch.r = dx > 14; touch.j = dy < -28; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => zj.addEventListener(ev, e => { if (e.pointerId === jid) home(); }));
    zs.addEventListener('pointerdown', e => { e.preventDefault(); touch.k = true; zs.classList.add('on'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => zs.addEventListener(ev, () => { touch.k = false; zs.classList.remove('on'); }));
    el.querySelectorAll('.du-zone').forEach(z => z.addEventListener('contextmenu', e => e.preventDefault()));
    // the crowd: fan buttons (no effect on the game, at most one press a second) and, in chaos mode, throws
    const conf = [], fx = { boo: 0 }, toastEl = el.querySelector('.du-toast');
    let fanAt = 0, myThrows = 3, toastT = null;
    const toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2200); };
    const itemText = k => `${t('du_it_' + k)} ${{ bomb: '💣', ice: '🧊', oil: '🛢️', banana: '🍌', big: '🎈', light: '🪶', wind: '💨' }[k]}`;
    const fan = k => { if (k === 'confetti') confettiBurst(conf); else if (k === 'boo') { sound('boo'); fx.boo = 1.6; } else sound(k); };
    const throwOne = who => { const k = CHAOS[Math.floor(Math.random() * CHAOS.length)]; if (!throwChaos(s, k)) return false; sound('drop'); toast(t(who === 'me' ? 'du_you_threw' : 'du_crowd_threw', { x: itemText(k) })); return true; };
    el.querySelector('.du-fan').addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-f]'); if (!b) return; e.preventDefault(); e.stopPropagation();
      if (b.dataset.f === 'throw') {
        if (myThrows <= 0 || cd > 0) return;
        if (!throwOne('me')) { toast(t('du_wait')); return; }
        myThrows--; b.querySelector('i').textContent = myThrows; if (!myThrows) b.disabled = true; return;
      }
      const now = performance.now(); if (now - fanAt < 1000) return; fanAt = now; fan(b.dataset.f);
    });
    // virtual crowd in chaos mode: 6–8 throws a match, plus some confetti and horns now and then
    const crowdPlan = { n: chaos ? 6 + Math.floor(Math.random() * 3) : 0, done: 0, next: 9 + Math.random() * 8, fanNext: 15 + Math.random() * 15 };
    const fit = () => { const k = Math.min(innerWidth / 1000, innerHeight / 560), dpr = Math.min(2, devicePixelRatio || 1);
      cv.style.width = 1000 * k + 'px'; cv.style.height = 560 * k + 'px'; cv.width = Math.round(1000 * k * dpr); cv.height = Math.round(560 * k * dpr); c.setTransform(cv.width / 1000, 0, 0, cv.height / 560, 0, 0); };
    fit(); addEventListener('resize', fit);
    el.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    st.game = s;
    // 3-2-1 before kick-off (upright phones can play too; they just get a hint to turn sideways)
    let cd = 3.99, lastN = 0;
    const upright = () => matchMedia('(orientation: portrait) and (pointer: coarse)').matches;
    const opts = { names, kits: [KITS.home, KITS.cpu], imgs: [me.img, null], goalText: t('du_goal'), boardText: `${CLUB.name} · DÜELLO`.toUpperCase(), targetText: t('du_to', { n: st.target }), goldenText: t('du_golden') };
    let last = performance.now(), acc = 0;
    const frame = now => {
      if (st.game !== s) { removeEventListener('resize', fit); return; }
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (cd > 0) {
        cd -= dt;
        const n = Math.ceil(cd - 1);
        if (n !== lastN) { lastN = n; sound(n > 0 ? 'beep' : 'whistle'); }
        draw(c, s, opts); confettiDraw(c, conf, dt); countdown(c, n > 0 ? String(n) : t('du_go'), upright() ? t('du_turn') : '');
        st.raf = requestAnimationFrame(frame); return;
      }
      acc += dt;
      while (acc >= STEP) {
        const mine = { l: touch.l || keys.KeyA || keys.ArrowLeft, r: touch.r || keys.KeyD || keys.ArrowRight, j: touch.j || keys.KeyW || keys.ArrowUp, k: touch.k || keys.Space || keys.KeyS || keys.ArrowDown };
        step(s, [mine, cpu(s, 1, st.level, ai)], football); acc -= STEP;
        if (s.event) { sound(s.event); if (s.event === 'goal' && s.lastGoal === 0) confettiBurst(conf); }
        if (s.cev && ['boom', 'frozen', 'slip'].includes(s.cev.type)) sound(s.cev.type);
        if (chaos && crowdPlan.done < crowdPlan.n && s.t >= crowdPlan.next && canThrow(s) && throwOne('crowd')) { crowdPlan.done++; crowdPlan.next = s.t + 14 + Math.random() * 12; }
        if (chaos && s.t >= crowdPlan.fanNext) { fan(Math.random() < 0.6 ? 'confetti' : 'horn'); crowdPlan.fanNext = s.t + 18 + Math.random() * 20; }
        if (s.over) break;
      }
      draw(c, s, opts); confettiDraw(c, conf, dt);
      if (fx.boo > 0) { fx.boo -= dt; c.save(); c.globalAlpha = Math.min(1, fx.boo * 2); c.translate(500 + Math.sin(now / 25) * 8, 230 + Math.cos(now / 31) * 5); c.rotate(Math.sin(now / 60) * 0.05);
        c.font = '800 96px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#000'; c.strokeText(t('du_boo_text'), 0, 0); c.fillStyle = '#ff5a5a'; c.fillText(t('du_boo_text'), 0, 0); c.restore(); }
      if (s.over) { sound('end'); setTimeout(() => result(s), 700); return; }
      st.raf = requestAnimationFrame(frame);
    };
    st.raf = requestAnimationFrame(frame);
  }

  function result(s) {
    if (st.game !== s) return;
    const [a, b] = s.score, k = a > b ? 'w' : a === b ? 'd' : 'l'; saveRecord(k);
    st.game = null;
    el.innerHTML = `<div class="du-menu du-end ${k}"><div class="du-big">${k === 'w' ? '🏆' : k === 'd' ? '🤝' : '😤'}</div><h1>${t(k === 'w' ? 'du_win' : k === 'd' ? 'du_draw' : 'du_lose')}</h1>
      <div class="du-final"><span>${esc(me.name)}</span><b>${a} : ${b}</b><span>${esc(t('du_cpu_name'))}</span></div>
      <button class="du-go" data-d="play">${t('du_again')}</button><button class="du-ghost" data-d="menu">${t('du_menu')}</button></div>`;
  }

  el.onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b) return; const v = b.dataset.v;
    switch (b.dataset.d) {
      case 'x': close(); break;
      case 'menu': menu(); break;
      case 'lvl': st.level = +v; S.setPref('duel-level', v); menu(); break;
      case 'target': st.target = +v; S.setPref('duel-target', v); menu(); break;
      case 'mode': st.mode = v; S.setPref('duel-mode', v); menu(); break;
      case 'play': play(); break;
    }
  };
  menu();
}

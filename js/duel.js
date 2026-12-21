// Düello: 1-on-1 head-ball game. Now: against the computer. Next: two phones online, then club tournaments.
// The engine (js/duel/engine.js) is sport-neutral; football lives in js/duel/football.js.
import { t } from './i18n.js';
import * as S from './store.js';
import { CLUB } from './club.js';
import { STEP, newState, step, cpu } from './duel/engine.js';
import { football, draw } from './duel/football.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KITS = {
  home: { main: CLUB.colors.accent, alt: '#111', shoe: CLUB.colors.accent, skin: '#E9B98F', hair: '#2b1d14' },
  cpu: { main: '#1F6FEB', alt: '#F2C14E', shoe: '#1F6FEB', skin: '#C98B5E', hair: '#111' },
};
const first = n => String(n || '').split(' ')[0];
const record = () => { try { return JSON.parse(S.pref('duel-cpu') || '{}'); } catch (e) { return {}; } };
const saveRecord = (k) => { const r = record(); r[k] = (r[k] || 0) + 1; S.setPref('duel-cpu', JSON.stringify(r)); };

// ---------- little sounds made on the fly (no files) ----------
let ac = null;
function sound(kind) {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime; o.connect(g); g.connect(ac.destination);
    const set = (type, f0, f1, dur, vol) => { o.type = type; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(f1, now + dur); g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur); o.start(now); o.stop(now + dur); };
    if (kind === 'shot') set('triangle', 180, 60, 0.12, 0.5);
    else if (kind === 'head' || kind === 'touch') set('sine', 240, 120, 0.08, 0.25);
    else if (kind === 'post') set('square', 900, 600, 0.15, 0.12);
    else if (kind === 'beep') set('sine', 880, 880, 0.15, 0.2);
    else if (kind === 'whistle') set('sine', 2400, 2300, 0.45, 0.18);
    else if (kind === 'goal') set('sawtooth', 300, 900, 0.5, 0.15);
  } catch (e) { /* no sound */ }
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
  const st = { level: +(S.pref('duel-level') ?? 1), target: +(S.pref('duel-target') || 5), game: null, raf: 0 };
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
    const names = [me.name, t('du_cpu_name')];
    el.innerHTML = `<div class="du-stage"><canvas class="du-cv"></canvas><button class="du-x du-pause" data-d="menu" aria-label="×">×</button>
      <p class="du-turn">${t('du_turn')}</p>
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
    const fit = () => { const k = Math.min(innerWidth / 1000, innerHeight / 560), dpr = Math.min(2, devicePixelRatio || 1);
      cv.style.width = 1000 * k + 'px'; cv.style.height = 560 * k + 'px'; cv.width = Math.round(1000 * k * dpr); cv.height = Math.round(560 * k * dpr); c.setTransform(cv.width / 1000, 0, 0, cv.height / 560, 0, 0); };
    fit(); addEventListener('resize', fit);
    el.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    st.game = s;
    // 3-2-1 before kick-off; on a phone held upright it waits until the phone is turned sideways
    let cd = 3.99, lastN = 0;
    const upright = () => matchMedia('(orientation: portrait) and (pointer: coarse)').matches;
    const opts = { names, kits: [KITS.home, KITS.cpu], imgs: [me.img, null], goalText: t('du_goal'), boardText: `${CLUB.name} · DÜELLO`.toUpperCase(), targetText: t('du_to', { n: st.target }), goldenText: t('du_golden') };
    let last = performance.now(), acc = 0;
    const frame = now => {
      if (st.game !== s) { removeEventListener('resize', fit); return; }
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (cd > 0) {
        if (!upright()) cd -= dt;
        const n = Math.ceil(cd - 1);
        if (n !== lastN && !upright()) { lastN = n; sound(n > 0 ? 'beep' : 'whistle'); }
        draw(c, s, opts); countdown(c, upright() ? '⟲' : n > 0 ? String(n) : t('du_go'), upright() ? t('du_turn') : '');
        st.raf = requestAnimationFrame(frame); return;
      }
      acc += dt;
      while (acc >= STEP) {
        const mine = { l: touch.l || keys.KeyA || keys.ArrowLeft, r: touch.r || keys.KeyD || keys.ArrowRight, j: touch.j || keys.KeyW || keys.ArrowUp, k: touch.k || keys.Space || keys.KeyS || keys.ArrowDown };
        step(s, [mine, cpu(s, 1, st.level, ai)], football); acc -= STEP;
        if (s.event) sound(s.event === 'goal' ? 'goal' : s.event);
        if (s.over) break;
      }
      draw(c, s, opts);
      if (s.over) { sound('whistle'); setTimeout(() => result(s), 700); return; }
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
      case 'play': play(); break;
    }
  };
  menu();
}

// Düello: 1-on-1 head-ball game. Now: against the computer. Next: two phones online, then club tournaments.
// The engine (js/duel/engine.js) is sport-neutral; football lives in js/duel/football.js.
import { t, locale } from './i18n.js';
import * as S from './store.js';
import { CLUB } from './club.js';
import { STEP, newState, step, cpu, throwChaos, canThrow, CHAOS } from './duel/engine.js';
import { football, draw, hud, player, sprite } from './duel/football.js';
import * as CR from './duel/career.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KITS = {
  home: { main: CLUB.colors.accent, alt: '#111', shoe: CLUB.colors.accent, skin: '#E9B98F', hair: '#2b1d14' },
  cpu: { main: '#1F6FEB', alt: '#F2C14E', shoe: '#1F6FEB', skin: '#C98B5E', hair: '#111', shoeImg: 'assets/duel/shoe-2.webp' },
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
  c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, 1000, 3000);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 10;
  c.font = '800 160px "Barlow Condensed", sans-serif'; c.strokeText(big, 500, 250); c.fillText(big, 500, 250);
  if (small) { c.font = '600 28px "Barlow Condensed", sans-serif'; c.fillText(small, 500, 360); }
  c.restore();
}
// goal celebrations from the locker
function burstDraw(c, list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i]; b.t += dt; if (b.t > 1.6) { list.splice(i, 1); continue; }
    if (b.kind === 'fireworks') {
      b.parts ||= Array.from({ length: 3 }, (_, k) => ({ x: 250 + k * 250, y: 140 + (k % 2) * 60, c: ['#ff4d4d', '#ffd23f', '#5ad1ff'][k], at: k * 0.25 }));
      for (const f of b.parts) { const u = b.t - f.at; if (u < 0 || u > 1.2) continue; c.globalAlpha = 1 - u / 1.2; c.fillStyle = f.c;
        for (let j = 0; j < 18; j++) { const a = j / 18 * 6.283, r = 20 + u * 140; c.beginPath(); c.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r + u * u * 40, 3.5, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
    } else if (b.kind === 'lightning') {
      if (b.t < 0.18 || (b.t > 0.3 && b.t < 0.4)) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 0, 1000, 560); }
      if (b.t < 0.6) { c.strokeStyle = '#fff6a8'; c.lineWidth = 6; c.beginPath(); let x = 500, y = 0; c.moveTo(x, y); b.zig ||= Array.from({ length: 8 }, () => (Math.random() - 0.5) * 90);
        b.zig.forEach((d, k) => { x += d; y += 60; c.lineTo(x, y); }); c.stroke(); }
    } else if (b.kind === 'stars') {
      b.parts ||= Array.from({ length: 26 }, () => ({ x: 500, y: 300, vx: (Math.random() - 0.5) * 700, vy: -300 - Math.random() * 400 }));
      c.font = '26px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const f of b.parts) { f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = Math.max(0, 1 - b.t / 1.6); c.fillText('⭐', f.x, f.y); }
      c.globalAlpha = 1;
    }
  }
}
// a picked picture, made small (max 480 px, JPEG) before it is uploaded
async function shrink(file) {
  const bmp = await createImageBitmap(file), k = Math.min(1, 480 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85));
}
// the following camera for upright phones is switched off: the whole pitch is always shown (owner's choice)
const CAMERA = false;
let cur = null;
// match music: one song that loops quietly under the whistle and crowd sounds; on/off is kept on the phone
const music = { a: null, src: '' };
const musicOn = () => S.pref('duel-music') !== 'off';
function musicPlay(kind = music.kind || 'menu') { // 'menu' (locker room), 'match' or 'chaos'
  music.kind = kind;
  if (!musicOn()) return;
  const src = `assets/duel/music-${kind}.mp3`;
  if (!music.a) { music.a = new Audio(); music.a.loop = true; music.a.preload = 'auto'; }
  music.a.volume = kind === 'menu' ? 0.4 : 0.32;
  if (music.src !== src) { music.a.src = src; music.src = src; }
  music.a.play().catch(() => {});
}
function musicStop() { if (music.a) { music.a.pause(); music.a.currentTime = 0; } }
const musicPause = () => { if (document.hidden && music.a) music.a.pause(); else if (!document.hidden && cur) musicPlay(); };
document.addEventListener('visibilitychange', musicPause);
export function open(u) {
  cur?.close();
  const el = document.createElement('div'); el.id = 'du'; el.className = 'du'; document.body.appendChild(el);
  const st = { level: +(S.pref('duel-level') ?? 1), target: +(S.pref('duel-target') || 5), mode: S.pref('duel-mode') === 'chaos' ? 'chaos' : 'normal', game: null, raf: 0 };
  const me = { name: first(u.name), img: null };
  const loadPhoto = () => { const src = S.avatarSrc(u.id); if (src && me.img?.src !== src) { me.img = new Image(); me.img.src = src; } };
  loadPhoto();
  // the picture links may still be on their way right after the app starts (or older than 50 minutes): get them, then redraw
  S.signPictures().then(() => { loadPhoto(); if (!st.game && el.querySelector('.du-menu:not(.du-end):not(.du-faceed)')) menu(); }).catch(() => {});
  const ownImg = () => { const o = S.duelHeadSrc(u.id); if (!o) return null; if (me.own?.src !== o) { me.own = new Image(); me.own.src = o; } return me.own; };
  // head: 'photo' (a picture added for Düello, else the profile photo) or 'toon' (a drawn character)
  const anyPic = () => !!(S.duelHeadSrc(u.id) || me.img);
  const headOf = prof => { const h = prof.gear.head === 'toon' ? 'toon' : prof.gear.head ? 'photo' : anyPic() ? 'photo' : 'toon'; return h; };
  const headImg = prof => headOf(prof) === 'photo' ? ownImg() || me.img : null;
  const faceKey = () => S.duelHeadSrc(u.id) ? 'faceOwn' : 'face';
  const close = () => { cancelAnimationFrame(st.raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); el.remove(); cur = null; musicStop(); };
  cur = { close, playing: () => !!st.game };
  const keys = {};
  const kd = e => { if (e.key === 'Escape') { st.game ? menu() : close(); return; } keys[e.code] = true; if (st.game && ['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); };
  const ku = e => { keys[e.code] = false; };
  document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
  // phones treat a quick second tap as "zoom in" (and two fingers as pinch-zoom): not during a match
  let lastTouch = 0;
  el.addEventListener('touchend', e => { const now = Date.now(); if (st.game && now - lastTouch < 400) e.preventDefault(); lastTouch = now; }, { passive: false });
  ['gesturestart', 'gesturechange', 'dblclick'].forEach(ev => el.addEventListener(ev, e => e.preventDefault(), { passive: false }));

  // the look I wear: club colours unless I picked something from the locker
  const myKit = prof => { const sh = CR.gearOf(prof, 'shoe'), bd = CR.gearOf(prof, 'band');
    return { ...KITS.home, shoe: sh.g || sh.c || KITS.home.shoe, band: bd.g || bd.c || null, shoeImg: sh.img, bandImg: bd.img, hat: !!bd.hat, tint: CLUB.colors.accent, face: prof.gear[faceKey()] || null, char: headOf(prof) === 'toon' ? CR.charOf(prof.gear.char || 1) : null }; };
  const swatch = (kind, g) => kind === 'fx' ? `<span class="du-sw fx">${g.e}</span>` : `<img class="du-sw sw-${kind}" src="${g.tint ? sprite(g.img, CLUB.colors.accent).src || g.img : g.img}" alt="" loading="lazy">`;
  const bar = (n, max) => `<span class="du-bar">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

  function menu() {
    cancelAnimationFrame(st.raf); st.game = null; musicPlay('menu');
    const r = record(), prof = S.duelOf(u.id), lv = CR.level(prof.xp), lo = CR.xpAt(lv), hi = CR.xpAt(lv + 1), opp = CR.opponent(prof);
    el.innerHTML = `<div class="du-menu"><button class="du-x" data-d="x" aria-label="×">×</button><button class="du-x du-mus ${musicOn() ? '' : 'off'}" data-d="mus" aria-label="${t('du_music')}">♫</button>
      <h1>DÜELLO</h1>
      <div class="du-card du-me"><div class="du-me-row"><b class="du-lv">${t('du_lvl', { n: lv })}</b><span class="du-xp"><i style="width:${Math.round((prof.xp - lo) / (hi - lo) * 100)}%"></i></span><small>${prof.xp - lo} / ${hi - lo} XP</small></div>
        <div class="du-mv"><span>${t('du_mv')}</span><b>${CR.money(CR.marketValue(prof), locale())}</b></div></div>
      <div class="du-card"><h2>🏆 ${t('du_career')}</h2>
        <p class="du-rec">${t('du_career_hint')}</p>
        <div class="du-lg"><b>${prof.champ ? '👑 ' : ''}${opp.league}</b><span class="du-dots">${[0, 1, 2].map(i => `<i class="${i < opp.op ? 'on' : i === opp.op ? 'cur' : ''}"></i>`).join('')}</span></div>
        <p class="du-next">${t('du_next', { o: esc(opp.name) })}</p>
        ${['shot', 'speed', 'jump'].map(k => `<div class="du-stat"><span>${t('du_st_' + k)}</span>${bar(prof.pts[k], CR.MAX_PTS)}${prof.free > 0 && prof.pts[k] < CR.MAX_PTS ? `<button class="du-plus" data-d="pt" data-v="${k}" aria-label="+">+</button>` : ''}</div>`).join('')}
        ${prof.free > 0 ? `<p class="du-free">${t('du_pts_free', { n: prof.free })}</p>` : ''}
        <button class="du-go" data-d="career">${t('du_career_play')}</button></div>
      <div class="du-card"><h2>⚡ ${t('du_quick')}</h2>
        <div class="du-lbl">${t('du_level')}</div><div class="du-chips">${['du_easy', 'du_mid', 'du_hard'].map((k, i) => `<button class="du-chip ${st.level === i ? 'on' : ''}" data-d="lvl" data-v="${i}">${t(k)}</button>`).join('')}</div>
        <div class="du-lbl">${t('du_mode')}</div><div class="du-chips">${['normal', 'chaos'].map(m => `<button class="du-chip ${st.mode === m ? 'on' : ''}" data-d="mode" data-v="${m}">${m === 'chaos' ? '🌪️ ' : ''}${t('du_' + m)}</button>`).join('')}</div>
        ${st.mode === 'chaos' ? `<p class="du-rec">${t('du_chaos_hint')}</p>` : ''}
        <div class="du-lbl">${t('du_target')}</div><div class="du-chips">${[5, 10, 15, 20].map(n => `<button class="du-chip ${st.target === n ? 'on' : ''}" data-d="target" data-v="${n}">${n}</button>`).join('')}</div>
        <p class="du-rec">${t('du_target_hint')}</p>
        ${r.w || r.d || r.l ? `<p class="du-rec">${t('du_record', { w: r.w || 0, d: r.d || 0, l: r.l || 0 })}</p>` : ''}
        <button class="du-go" data-d="play">${t('du_start')}</button></div>
      <div class="du-card"><h2>👟 ${t('du_locker')}</h2><p class="du-rec">${t('du_locker_hint')}</p>
        <div class="du-lbl">${t('du_head')}</div><div class="du-chips">${['photo', 'toon'].map(h => `<button class="du-chip ${headOf(prof) === h ? 'on' : ''}" data-d="head" data-v="${h}">${h === 'photo' ? '📷 ' + t('du_head_photo') : '🙂 ' + t('du_head_toon')}</button>`).join('')}</div>
        ${headOf(prof) === 'toon' ? `<div class="du-gear">${Array.from({ length: CR.CHARS }, (_, i) => i + 1).map(n => `<button class="du-g ch ${(prof.gear.char || 1) === n ? 'on' : ''}" data-d="char" data-v="${n}"><img class="du-sw sw-ch" src="${CR.charOf(n).n}" alt="" loading="lazy"></button>`).join('')}</div>`
          : `<div class="du-row2">${anyPic() ? `<button class="du-ghost" data-d="face">✋ ${t('du_face')}</button>` : ''}<label class="du-ghost du-up">⬆️ ${t('du_own_pick')}<input type="file" accept="image/*" hidden class="du-ownf"></label></div>`}
        ${Object.entries(CR.GEAR).map(([kind, list]) => `<div class="du-lbl">${t('du_g_' + kind)}</div><div class="du-gear">${list.map(g => {
          const open = g.lv <= lv, on = CR.gearOf(prof, kind).id === g.id;
          return `<button class="du-g ${on ? 'on' : ''} ${open ? '' : 'lock'}" ${open ? `data-d="gear" data-k="${kind}" data-v="${g.id}"` : 'disabled'}>${swatch(kind, g)}${open ? '' : `<small>🔒 ${g.lv}</small>`}</button>`; }).join('')}</div>`).join('')}</div>
      <div class="du-card off"><h2>${t('du_online')}</h2><span>${t('du_soon')}</span></div>
      <div class="du-card off"><h2>${t('du_cup')}</h2><span>${t('du_soon')}</span></div>
      <p class="du-keys">${t('du_keys')}</p></div>`;
  }

  function play(career = false) {
    S.logPlay('Düello');
    football.accent = CLUB.colors.accent;
    const prof = S.duelOf(u.id), lv = CR.level(prof.xp), opp = career ? CR.opponent(prof) : null;
    const target = career ? 5 : st.target, aiLv = career ? opp.lv : st.level;
    // stat points only count in the career; quick matches are equal (as online and tournaments will be)
    const s = newState(football, { length: 180, target, mods: career ? [CR.statMods(prof.pts), opp.mods] : [] }), ai = {};
    const names = [`${me.name} · ${lv}`, career ? opp.name : t('du_cpu_name')], chaos = !career && st.mode === 'chaos';
    st.run = { career, opp, target, aiLv };
    musicPlay(chaos ? 'chaos' : 'match');
    el.innerHTML = `<div class="du-stage"><canvas class="du-cv"></canvas><button class="du-x du-pause" data-d="menu" aria-label="×">×</button><button class="du-x du-mus ${musicOn() ? '' : 'off'}" data-d="mus" aria-label="${t('du_music')}">♫</button>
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
    // sideways: the whole pitch. Upright phone: a camera that follows the ball and fills the screen width
    const off = document.createElement('canvas'), oc = off.getContext('2d');
    let view = { cam: false }, camX = 500;
    const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1);
      if (!CAMERA || innerHeight <= innerWidth * 1.1) { const k = Math.min(innerWidth / 1000, innerHeight / 560);
        cv.style.width = 1000 * k + 'px'; cv.style.height = 560 * k + 'px'; cv.width = Math.round(1000 * k * dpr); cv.height = Math.round(560 * k * dpr); view = { cam: false }; return; }
      // show 680 of the 1000 units across (both players stay in view) and the lower 440 (pitch + front stands)
      const cssW = innerWidth, cssH = Math.round(innerWidth * 440 / 680);
      cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px'; cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
      const sc = cv.width / 680; off.width = Math.ceil(1000 * sc); off.height = Math.ceil(560 * sc);
      view = { cam: true, sc, vw: cv.width / sc, vh: cv.height / sc }; };
    fit(); addEventListener('resize', fit);
    el.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    st.game = s;
    // 3-2-1 before kick-off (upright phones can play too; they just get a hint to turn sideways)
    let cd = 3.99, lastN = 0;
    const upright = () => matchMedia('(orientation: portrait) and (pointer: coarse)').matches;
    const ballSt = CR.gearOf(prof, 'ball'), fxSt = CR.gearOf(prof, 'fx').id;
    // my goal celebration from the locker
    const goalFx = () => { if (fxSt === 'confetti') confettiBurst(conf); else bursts.push({ kind: fxSt, t: 0 }); };
    const bursts = [];
    const paint = (dt, top) => {
      const wc = view.cam ? oc : c;
      if (view.cam) oc.setTransform(view.sc, 0, 0, view.sc, 0, 0); else c.setTransform(cv.width / 1000, 0, 0, cv.height / 560, 0, 0);
      draw(wc, s, worldOpts); confettiDraw(wc, conf, dt); burstDraw(wc, bursts, dt);
      if (view.cam) {
        camX += (s.ball.x * 0.65 + (s.p[0].x + s.p[1].x) * 0.175 - camX) * Math.min(1, dt * 4);
        const x0 = Math.max(0, Math.min(1000 - view.vw, camX - view.vw / 2)), y0 = 560 - view.vh;
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(off, Math.round(x0 * view.sc), Math.round(y0 * view.sc), cv.width, cv.height, 0, 0, cv.width, cv.height);
        // ball above the picture: a little arrow at the top edge
        if (s.ball.y < y0 + 10) { const ax = (s.ball.x - x0) * view.sc, k = view.sc; c.fillStyle = '#F2C14E'; c.beginPath(); c.moveTo(ax, 6 * k); c.lineTo(ax - 9 * k, 20 * k); c.lineTo(ax + 9 * k, 20 * k); c.fill(); }
        c.setTransform(cv.width / 1000, 0, 0, cv.width / 1000, 0, 0);
      }
      hud(c, s, opts); if (top) top();
    };
    // the computer's face: the career opponent's own, else a random one (never the same as mine)
    let cpuChar = career ? opp.charN : 1 + Math.floor(Math.random() * CR.CHARS);
    if (headOf(prof) === 'toon' && cpuChar === (prof.gear.char || 1)) cpuChar = cpuChar % CR.CHARS + 1;
    ['n', 'a', 'h'].forEach(m => { sprite(CR.charOf(cpuChar)[m]); if (headOf(prof) === 'toon') sprite(CR.charOf(prof.gear.char || 1)[m]); });
    let moodT = 0;
    const opts = { ballStyle: ballSt, names, kits: [myKit(prof), { ...(career ? opp.kit : KITS.cpu), char: CR.charOf(cpuChar) }], imgs: [headImg(prof), null], moods: ['n', 'n'], goalText: t('du_goal'), boardText: `${CLUB.name} · DÜELLO`.toUpperCase(), targetText: t('du_to', { n: target }), goldenText: t('du_golden') }, worldOpts = { ...opts, noHud: true };
    let last = performance.now(), acc = 0;
    const frame = now => {
      if (st.game !== s) { removeEventListener('resize', fit); return; }
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (cd > 0) {
        cd -= dt;
        const n = Math.ceil(cd - 1);
        if (n !== lastN) { lastN = n; sound(n > 0 ? 'beep' : 'whistle'); }
        paint(dt, () => countdown(c, n > 0 ? String(n) : t('du_go'), ''));
        st.raf = requestAnimationFrame(frame); return;
      }
      acc += dt;
      while (acc >= STEP) {
        const mine = { l: touch.l || keys.KeyA || keys.ArrowLeft, r: touch.r || keys.KeyD || keys.ArrowRight, j: touch.j || keys.KeyW || keys.ArrowUp, k: touch.k || keys.Space || keys.KeyS || keys.ArrowDown };
        step(s, [mine, cpu(s, 1, aiLv, ai)], football); acc -= STEP;
        if (s.event) { sound(s.event); if (s.event === 'goal') { if (s.lastGoal === 0) goalFx(); opts.moods = s.lastGoal === 0 ? ['h', 'a'] : ['a', 'h']; worldOpts.moods = opts.moods; moodT = 2.6; } }
        if (moodT > 0 && (moodT -= STEP) <= 0) { opts.moods = ['n', 'n']; worldOpts.moods = opts.moods; }
        if (s.cev && ['boom', 'frozen', 'slip'].includes(s.cev.type)) sound(s.cev.type);
        if (chaos && crowdPlan.done < crowdPlan.n && s.t >= crowdPlan.next && canThrow(s) && throwOne('crowd')) { crowdPlan.done++; crowdPlan.next = s.t + 14 + Math.random() * 12; }
        if (chaos && s.t >= crowdPlan.fanNext) { fan(Math.random() < 0.6 ? 'confetti' : 'horn'); crowdPlan.fanNext = s.t + 18 + Math.random() * 20; }
        if (s.over) break;
      }
      paint(dt, () => { if (fx.boo > 0) { fx.boo -= dt; c.save(); c.globalAlpha = Math.min(1, fx.boo * 2); c.translate(500 + Math.sin(now / 25) * 8, 230 + Math.cos(now / 31) * 5); c.rotate(Math.sin(now / 60) * 0.05);
        c.font = '800 96px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#000'; c.strokeText(t('du_boo_text'), 0, 0); c.fillStyle = '#ff5a5a'; c.fillText(t('du_boo_text'), 0, 0); c.restore(); } });
      if (s.over) { sound('end'); setTimeout(() => result(s), 700); return; }
      st.raf = requestAnimationFrame(frame);
    };
    st.raf = requestAnimationFrame(frame);
  }

  // "adjust my face": drag the photo and zoom so the face fills the circle; the chosen headband/hat shows on top
  function faceEditor() {
    const prof = S.duelOf(u.id), f = { z: 1, x: 0, y: 0, ...(prof.gear[faceKey()] || {}) }, kit = myKit(prof), himg = headImg(prof);
    el.innerHTML = `<div class="du-menu du-faceed"><h1>${t('du_face')}</h1><p class="du-rec">${t('du_face_hint')}</p>
      <canvas class="du-facecv" width="560" height="560"></canvas>
      <label class="du-lbl">${t('du_zoom')}<input type="range" min="1" max="4" step="0.02" value="${f.z}" class="du-zoom"></label>
      <button class="du-go" data-d="face-save">${t('du_save')}</button><button class="du-ghost" data-d="face-reset">${t('du_reset')}</button><button class="du-ghost" data-d="menu">${t('du_menu')}</button></div>`;
    const cv = el.querySelector('.du-facecv'), c = cv.getContext('2d'), R = 170, zoom = el.querySelector('.du-zoom');
    const paintFace = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 560, 560); c.fillStyle = '#1d6b2e'; c.fillRect(0, 0, 560, 560);
      player(c, { x: 280, y: 300, r: R, dir: 1, kickT: 0 }, { x: 600, y: 300 }, { ...kit, face: f }, himg); };
    const redraw = () => requestAnimationFrame(paintFace);
    let drag = null;
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, fx: f.x, fy: f.y, k: 560 / cv.getBoundingClientRect().width }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; f.x = drag.fx + (e.clientX - drag.x) * drag.k / R; f.y = drag.fy + (e.clientY - drag.y) * drag.k / R; redraw(); });
    cv.addEventListener('pointerup', () => { drag = null; });
    zoom.addEventListener('input', () => { f.z = +zoom.value; redraw(); });
    st.face = f;
    if (himg && !himg.complete) himg.onload = redraw;
    redraw();
  }

  function result(s) {
    if (st.game !== s) return;
    musicStop(); setTimeout(() => { if (!st.game && cur) musicPlay('menu'); }, 1800);
    const run = st.run, [a, b] = s.score, k = a > b ? 'w' : a === b ? 'd' : 'l';
    if (!run.career) saveRecord(k);
    st.game = null;
    // XP, level, career step, market value — saved on the server so it follows you to any phone
    const prof = S.duelOf(u.id), lvBefore = CR.level(prof.xp), mvBefore = CR.marketValue(prof);
    const gain = CR.xpGain({ won: k === 'w', draw: k === 'd', goals: a, diff: run.career ? run.aiLv : run.aiLv, career: run.career });
    prof.xp += gain; prof.games = (prof.games || 0) + 1; prof.goals = (prof.goals || 0) + a; if (k === 'w') prof.wins = (prof.wins || 0) + 1;
    const cstep = run.career ? CR.careerResult(prof, k === 'w') : {};
    S.saveDuel(prof);
    const lvAfter = CR.level(prof.xp), mvAfter = CR.marketValue(prof), next = CR.opponent(prof);
    const lines = [`<p class="du-gain">+${gain} XP</p>`];
    if (lvAfter > lvBefore) lines.push(`<p class="du-up">⬆️ ${t('du_lvlup', { n: lvAfter })}</p>`);
    if (cstep.promoted) lines.push(`<p class="du-up">🎉 ${t('du_promo', { l: next.league })}</p>`);
    if (cstep.champion) lines.push(`<p class="du-up">👑 ${t('du_champ')}</p>`);
    if (run.career && k === 'w') lines.push(`<p class="du-rec">${t('du_pt_won')}</p>`);
    if (mvAfter !== mvBefore) lines.push(`<p class="du-rec">${t('du_mv')}: <b>${CR.money(mvAfter, locale())}</b></p>`);
    el.innerHTML = `<div class="du-menu du-end ${k}"><div class="du-big">${cstep.champion ? '👑' : k === 'w' ? '🏆' : k === 'd' ? '🤝' : '😤'}</div><h1>${t(k === 'w' ? 'du_win' : k === 'd' ? 'du_draw' : 'du_lose')}</h1>
      <div class="du-final"><span>${esc(me.name)}</span><b>${a} : ${b}</b><span>${esc(run.career ? run.opp.name : t('du_cpu_name'))}</span></div>
      ${lines.join('')}
      ${run.career ? `<button class="du-go" data-d="career">${k === 'w' ? t('du_continue') + ' · ' + esc(next.name) : t('du_retry')}</button>` : `<button class="du-go" data-d="play">${t('du_again')}</button>`}
      <button class="du-ghost" data-d="menu">${t('du_menu')}</button></div>`;
  }

  el.addEventListener('change', async e => {
    if (!e.target.classList.contains('du-ownf') || !e.target.files[0]) return;
    const blob = await shrink(e.target.files[0]); await S.setDuelHead(blob);
    const p = S.duelOf(u.id); p.gear.head = 'photo'; delete p.gear.faceOwn; S.saveDuel(p); faceEditor();
  });
  el.onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b) return; const v = b.dataset.v;
    switch (b.dataset.d) {
      case 'x': close(); break;
      case 'mus': { const on = !musicOn(); S.setPref('duel-music', on ? 'on' : 'off'); b.classList.toggle('off', !on); if (on) musicPlay(); else musicStop(); break; }
      case 'menu': menu(); break;
      case 'lvl': st.level = +v; S.setPref('duel-level', v); menu(); break;
      case 'target': st.target = +v; S.setPref('duel-target', v); menu(); break;
      case 'mode': st.mode = v; S.setPref('duel-mode', v); menu(); break;
      case 'play': play(); break;
      case 'career': play(true); break;
      case 'pt': { const p = S.duelOf(u.id); if (p.free > 0 && p.pts[v] < CR.MAX_PTS) { p.pts[v]++; p.free--; S.saveDuel(p); } menu(); break; }
      case 'head': { const p = S.duelOf(u.id); p.gear.head = v; S.saveDuel(p); menu(); break; }
      case 'char': { const p = S.duelOf(u.id); p.gear.char = +v; S.saveDuel(p); menu(); break; }
      case 'face': faceEditor(); break;
      case 'face-save': { const p = S.duelOf(u.id), f = st.face; p.gear[faceKey()] = { z: +f.z.toFixed(2), x: +f.x.toFixed(3), y: +f.y.toFixed(3) }; S.saveDuel(p); menu(); break; }
      case 'face-reset': { st.face.z = 1; st.face.x = 0; st.face.y = 0; const p = S.duelOf(u.id); delete p.gear[faceKey()]; S.saveDuel(p); faceEditor(); break; }
      case 'gear': { const p = S.duelOf(u.id); p.gear[b.dataset.k] = v; S.saveDuel(p); menu(); break; }
    }
  };
  menu();
}

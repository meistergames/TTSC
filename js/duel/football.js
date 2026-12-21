// Düello · football: the field, the goals, the goal rule and the drawing. Other sports get a file like this one.
import { foot } from './engine.js';

const W = 1000, H = 560, GROUND = 500, GOAL_D = 72, BAR_Y = 335;
export const football = {
  id: 'football',
  field: { W, H, ground: GROUND, goalD: GOAL_D, headR: 36, ballR: 15, footH: 10, wallPad: 0,
    solids: [{ x: 0, y: BAR_Y, w: GOAL_D, h: 8 }, { x: W - GOAL_D, y: BAR_Y, w: GOAL_D, h: 8 }] },
  // the top of each goal is a closed roof: a ball coming from above stays on top (it can't drop into the net
  // from behind the bar), and a ball stuck up there in the corner is nudged back onto the pitch after a moment
  constrain(s, px, py, dt) {
    const b = s.ball;
    for (const side of [0, 1]) {
      const inX = side ? b.x > W - GOAL_D - b.r * 0.6 : b.x < GOAL_D + b.r * 0.6;
      if (!inX) continue;
      if (py + b.r <= BAR_Y + 6 && b.y + b.r > BAR_Y) { b.y = BAR_Y - b.r; if (b.vy > 0) b.vy = -b.vy * 0.45; }
      const resting = b.y + b.r >= BAR_Y - 2 && b.y < BAR_Y && Math.abs(b.vy) < 120;
      s.roofT = resting ? (s.roofT || 0) + dt : 0;
      if (s.roofT > 1.2) { s.roofT = 0; b.vx = side ? -320 : 320; b.vy = -380; }
      return;
    }
    s.roofT = 0;
  },
  // a goal when the whole ball is behind the line and under the bar; left goal is player 0's own goal
  scored(s) {
    const b = s.ball;
    if (b.y - b.r * 0.2 > BAR_Y + 8) { if (b.x + b.r < GOAL_D) return 1; if (b.x - b.r > W - GOAL_D) return 0; }
    return null;
  },
};

let bg = null, bgText = '';
function background(text) {
  if (bg && bgText === text) return bg;
  bgText = text; const accent = football.accent || '#C8102E';
  bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const c = bg.getContext('2d');
  let g = c.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#07070a'); g.addColorStop(0.55, '#1a0d12'); g.addColorStop(1, '#2a1016'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // stands with a crowd of little dots (fixed pattern)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#121216'; c.beginPath(); c.moveTo(0, 150); c.lineTo(W, 150); c.lineTo(W, 330); c.lineTo(0, 330); c.fill();
  for (let row = 0; row < 9; row++) for (let x = 6; x < W; x += 13) {
    const y = 162 + row * 18 + (rnd() * 4 - 2); const k = rnd();
    c.fillStyle = k < 0.22 ? accent : k < 0.3 ? '#F2C14E' : k < 0.55 ? '#3a3a44' : '#26262e';
    c.beginPath(); c.arc(x + rnd() * 4, y, 4.2, 0, 7); c.fill();
  }
  c.fillStyle = '#0d0d10'; c.fillRect(0, 330, W, 12);
  // ad board
  c.fillStyle = accent; c.fillRect(0, 342, W, 26); c.fillStyle = '#fff'; c.font = '700 17px "Barlow Condensed", sans-serif'; c.textBaseline = 'middle';
  for (let x = 30; x < W; x += 250) c.fillText(text, x, 356);
  // floodlights
  [[90, 40], [W - 90, 40]].forEach(([x, y]) => { const r = c.createRadialGradient(x, y, 4, x, y, 260); r.addColorStop(0, 'rgba(255,245,220,.55)'); r.addColorStop(1, 'rgba(255,245,220,0)'); c.fillStyle = r; c.fillRect(x - 260, 0, 520, 320);
    c.fillStyle = '#fff8e6'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) c.fillRect(x - 18 + i * 13, y - 8 + j * 9, 10, 7); });
  // grass with stripes
  for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#1f7a33' : '#238a3a'; c.fillRect(0 + i * W / 10, 368, W / 10, GROUND - 368); }
  g = c.createLinearGradient(0, 368, 0, GROUND); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 368, W, GROUND - 368);
  c.fillStyle = '#1a6a2c'; c.fillRect(0, GROUND, W, H - GROUND);
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, GROUND); c.lineTo(W, GROUND); c.moveTo(W / 2, 372); c.lineTo(W / 2, GROUND); c.stroke();
  c.beginPath(); c.ellipse(W / 2, GROUND - 2, 110, 16, 0, Math.PI, 0); c.stroke();
  // back of the goals (net)
  [0, 1].forEach(side => { const x0 = side ? W - GOAL_D : 0;
    c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x0, BAR_Y, GOAL_D, GROUND - BAR_Y);
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1;
    for (let x = x0; x <= x0 + GOAL_D; x += 12) { c.beginPath(); c.moveTo(x, BAR_Y); c.lineTo(x, GROUND); c.stroke(); }
    for (let y = BAR_Y; y <= GROUND; y += 12) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + GOAL_D, y); c.stroke(); } });
  return bg;
}
function goalFront(c) {
  [0, 1].forEach(side => { const x0 = side ? W - GOAL_D : 0, post = side ? W - GOAL_D : GOAL_D;
    c.fillStyle = '#f4f4f4'; c.fillRect(x0, BAR_Y, GOAL_D, 8); c.fillRect(post - 4, BAR_Y, 8, GROUND - BAR_Y);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0, BAR_Y + 6, GOAL_D, 2); });
}
function ball(c, b, st) {
  st ||= { c: '#ffffff', p: '#16161a' };
  // shadow on the ground
  const h = Math.max(0, GROUND - b.y), k = Math.max(0.25, 1 - h / 400);
  c.fillStyle = `rgba(0,0,0,${0.35 * k})`; c.beginPath(); c.ellipse(b.x, GROUND + 3, b.r * k * 1.1, 4 * k, 0, 0, 7); c.fill();
  c.save(); c.translate(b.x, b.y); c.rotate(b.spin);
  if (st.img && ready(st.im ||= sprite(st.img))) { c.drawImage(st.im, -b.r, -b.r, b.r * 2, b.r * 2); c.restore(); return; }
  c.fillStyle = st.c; c.beginPath(); c.arc(0, 0, b.r, 0, 7); c.fill();
  c.fillStyle = st.p; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; c.lineTo(Math.cos(a) * b.r * 0.42, Math.sin(a) * b.r * 0.42); } c.fill();
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.63; c.beginPath(); c.arc(Math.cos(a) * b.r * 0.98, Math.sin(a) * b.r * 0.98, b.r * 0.3, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, b.r - 0.7, 0, 7); c.stroke();
  c.restore();
}
// pictures from the locker (assets/duel/*.webp). The club's own boot and headband are drawn red;
// for a club with another colour they are recoloured once here.
const sprites = {};
export function sprite(src, tintTo) {
  const key = src + (tintTo || ''); if (sprites[key]) return sprites[key];
  const im = new Image(); sprites[key] = im;
  if (!tintTo || !needsTint(tintTo)) { im.src = src; return im; }
  const raw = new Image(); raw.onload = () => { try {
    const cv = document.createElement('canvas'); cv.width = raw.naturalWidth; cv.height = raw.naturalHeight; const x = cv.getContext('2d'); x.drawImage(raw, 0, 0);
    const d = x.getImageData(0, 0, cv.width, cv.height), px = d.data, [tr, tg, tb] = hex(tintTo);
    for (let i = 0; i < px.length; i += 4) { const r = px[i], g = px[i + 1], b = px[i + 2]; if (r > g + 40 && r > b + 40) { const l = r / 200; px[i] = Math.min(255, tr * l); px[i + 1] = Math.min(255, tg * l); px[i + 2] = Math.min(255, tb * l); } }
    x.putImageData(d, 0, 0); im.src = cv.toDataURL(); } catch (e) { im.src = src; } };
  raw.src = src; return im;
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function needsTint(h) { const [r, g, b] = hex(h); return !(r > 150 && g < 80 && b < 90); } // already red: keep the picture
const ready = im => im && im.complete && im.naturalWidth;
// a colour or a gradient (list of colours) across a width
const paint = (c, v, w) => { if (!Array.isArray(v)) return v; const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); v.forEach((col, i) => g.addColorStop(i / (v.length - 1), col)); return g; };
// a player: shoe + big head (photo in a ring of the team colour, or a drawn face with a headband)
export function player(c, p, look, kit, img) {
  const ft = foot(p);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(p.x, GROUND + 3, p.r * 0.9, 6, 0, 0, 7); c.fill();
  // shoe
  c.save(); c.translate(ft.x, ft.y); c.scale(p.dir, 1); c.rotate(-ft.a * 0.8);
  const si = kit.shoeImg && sprite(kit.shoeImg, kit.tint);
  // tall ones (boots, heels) are kept to the same height so they stay under the head
  if (ready(si)) { const ar = si.naturalHeight / si.naturalWidth, w = Math.min(50, 36 / ar), h = w * ar; c.drawImage(si, -w / 2 + 5, 8 - h, w, h); c.restore(); }
  else { c.fillStyle = paint(c, kit.shoe, 38); c.beginPath(); c.ellipse(4, 0, 19, 10, 0, 0, 7); c.fill();
  if (kit.shine && Math.sin(Date.now() / 180) > 0.4) { c.fillStyle = '#fff'; c.beginPath(); c.arc(12, -4, 2.5, 0, 7); c.fill(); }
  c.fillStyle = '#fff'; c.fillRect(-6, -3, 16, 3); c.fillStyle = '#111'; c.fillRect(-12, 7, 32, 3);
  c.restore(); }
  // head
  const bi = kit.bandImg && sprite(kit.bandImg, kit.tint);
  c.save(); c.translate(p.x, p.y);
  if (img && img.complete && img.naturalWidth) {
    c.save(); c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.clip();
    // the face as placed in "adjust my face": zoom z, offset x/y in head radii
    const f = kit.face || {}, z = f.z || 1, s = Math.max(p.r * 2 / img.naturalWidth, p.r * 2 / img.naturalHeight) * z;
    c.fillStyle = '#222'; c.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
    c.drawImage(img, -img.naturalWidth * s / 2 + (f.x || 0) * p.r, -img.naturalHeight * s / 2 + (f.y || 0) * p.r, img.naturalWidth * s, img.naturalHeight * s); c.restore();
    c.lineWidth = 3; c.strokeStyle = kit.main; c.beginPath(); c.arc(0, 0, p.r - 1.5, 0, 7); c.stroke();
  } else if (kit.char && ready(sprite(kit.char[kit.mood] || kit.char.n))) {
    // a drawn character: normal, happy after scoring, angry after conceding; mirrored when facing left
    const im = sprite(kit.char[kit.mood] || kit.char.n), h = p.r * 2.4, w = h * im.naturalWidth / im.naturalHeight;
    c.save(); if (p.dir < 0) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2 - p.r * 0.06, w, h); c.restore();
  } else {
    c.fillStyle = kit.skin; c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill();
    c.fillStyle = kit.hair; c.beginPath(); c.arc(0, -4, p.r, Math.PI * 1.03, Math.PI * 1.97); c.fill();
    if (!ready(bi)) { c.fillStyle = paint(c, kit.band || kit.main, p.r * 2); c.fillRect(-p.r, -p.r * 0.42, p.r * 2, p.r * 0.28);
      c.fillStyle = kit.alt; c.fillRect(-p.r, -p.r * 0.2, p.r * 2, 3); }
    // eyes follow the ball
    const ex = Math.max(-1, Math.min(1, (look.x - p.x) / 200)), ey = Math.max(-1, Math.min(1, (look.y - p.y) / 200));
    [-1, 1].forEach(k => { const x = p.dir * 10 + k * 11; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, 4, 7, 8, 0, 0, 7); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(x + ex * 3, 5 + ey * 3, 3.4, 0, 7); c.fill(); });
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2.5; c.beginPath(); c.arc(p.dir * 10, 18, 7, 0.2, Math.PI - 0.2); c.stroke();
  }
  // headband picture across the forehead
  if (ready(bi)) { if (kit.hat) { const w = p.r * 2.1, h = w * bi.naturalHeight / bi.naturalWidth; c.drawImage(bi, -w / 2, -p.r * 0.35 - h, w, h); }
    else { const photo = ready(img), w = p.r * (photo ? 1.8 : 1.95), h = w * bi.naturalHeight / bi.naturalWidth * (photo ? 0.65 : 0.8); c.drawImage(bi, -w / 2, -p.r * (photo ? 0.86 : 0.55) - h / 2, w, h); } }
  c.restore();
}
// draws a whole frame. names: [left, right], kits: [{main, alt, shoe, skin, hair}], imgs: [Image|null]
export function draw(c, s, o) {
  c.drawImage(background(o.boardText || 'DÜELLO'), 0, 0);
  chaosGround(c, s);
  s.p.forEach((p, i) => { player(c, p, s.ball, o.moods ? { ...o.kits[i], mood: o.moods[i] } : o.kits[i], o.imgs[i]); effects(c, p, s.t); });
  chaosAir(c, s);
  ball(c, s.ball, o.ballStyle);
  goalFront(c);
  if (!o.noHud) hud(c, s, o);
}
// scoreboard and the GOAL banner, in a 1000-wide space (drawn over the camera view on an upright phone)
export function hud(c, s, o) {
  const m = Math.floor(Math.ceil(s.left) / 60), sec = String(Math.ceil(s.left) % 60).padStart(2, '0');
  c.fillStyle = 'rgba(10,10,14,.82)'; roundRect(c, W / 2 - 230, 14, 460, 58, 12); c.fill();
  c.fillStyle = o.kits[0].main; c.fillRect(W / 2 - 230, 14, 8, 58); c.fillStyle = o.kits[1].main; c.fillRect(W / 2 + 222, 14, 8, 58);
  c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 20px "Barlow Condensed", sans-serif';
  c.textAlign = 'right'; c.fillText(fit(c, o.names[0], 130).toUpperCase(), W / 2 - 64, 43);
  c.textAlign = 'left'; c.fillText(fit(c, o.names[1], 130).toUpperCase(), W / 2 + 64, 43);
  c.textAlign = 'center'; c.font = '800 36px "Barlow Condensed", sans-serif'; c.fillText(`${s.score[0]}  ${s.score[1]}`, W / 2, 39);
  c.font = '600 14px "Barlow Condensed", sans-serif'; c.fillStyle = s.golden ? '#F2C14E' : 'rgba(255,255,255,.75)'; c.fillText(s.golden ? o.goldenText : `${m}:${sec}${o.targetText ? '  ·  ' + o.targetText : ''}`, W / 2, 63);
  if (s.pause > 0 && s.lastGoal != null) {
    const k = Math.min(1, (1.6 - s.pause) * 4);
    c.save(); c.globalAlpha = Math.min(1, s.pause * 2); c.translate(W / 2, H * 0.42); c.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
    c.font = '800 110px "Barlow Condensed", sans-serif'; c.lineWidth = 10; c.strokeStyle = '#000'; c.strokeText(o.goalText, 0, 0); c.fillStyle = s.lastGoal === 0 ? '#fff' : '#F2C14E'; c.fillText(o.goalText, 0, 0); c.restore();
  }
  c.textAlign = 'left';
}
// ---------- chaos drawing ----------
const ICON = { bomb: '💣', ice: '🧊', oil: '🛢️', banana: '🍌', big: '🎈', light: '🪶', wind: '💨' };
function emoji(c, e, x, y, size) { c.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, x, y); }
function chaosGround(c, s) {
  const ch = s.chaos; if (!ch) return;
  if (ch.phase === 'warn' && ['bomb', 'ice', 'oil', 'banana'].includes(ch.kind)) {
    // a blinking shadow where it will land
    const k = 1 - ch.t, a = 0.25 + 0.35 * Math.abs(Math.sin(ch.t * 14));
    c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(ch.x, GROUND + 2, 16 + k * 40, 5 + k * 4, 0, 0, 7); c.fill();
    c.globalAlpha = 0.5 + 0.5 * k; emoji(c, ICON[ch.kind], ch.x, 120 + k * 60, 30); c.globalAlpha = 1;
  }
  if (ch.phase === 'live' && ch.kind === 'oil') {
    const fade = Math.min(1, ch.t / 1.2);
    c.save(); c.globalAlpha = fade;
    const g = c.createRadialGradient(ch.x - 20, GROUND - 2, 4, ch.x, GROUND, ch.w / 2);
    g.addColorStop(0, '#3a3a46'); g.addColorStop(0.5, '#111115'); g.addColorStop(1, '#050507');
    c.fillStyle = g; c.beginPath(); c.ellipse(ch.x, GROUND + 1, ch.w / 2, 9, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(160,120,255,.35)'; c.beginPath(); c.ellipse(ch.x - 18, GROUND - 1, 18, 2.5, 0, 0, 7); c.fill();
    c.restore();
  }
  if (ch.phase === 'live' && ch.kind === 'banana') emoji(c, '🍌', ch.x, GROUND - 10, 30);
}
function chaosAir(c, s) {
  const ch = s.chaos; if (!ch) return;
  if (ch.phase === 'live' && (ch.kind === 'bomb' || ch.kind === 'ice')) {
    if (ch.kind === 'ice') { c.fillStyle = 'rgba(160,220,255,.35)'; c.beginPath(); c.arc(ch.x, ch.y, ch.r + 6, 0, 7); c.fill(); }
    emoji(c, ICON[ch.kind], ch.x, ch.y, ch.r * 2.1);
    if (ch.kind === 'bomb' && Math.sin(s.t * 30) > 0) { c.fillStyle = '#FFB020'; c.beginPath(); c.arc(ch.x + 10, ch.y - ch.r, 3, 0, 7); c.fill(); }
  }
  if (ch.phase === 'warn' && ['big', 'light', 'wind'].includes(ch.kind)) { c.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(ch.t * 10)); emoji(c, ICON[ch.kind], s.ball.x, s.ball.y - 40, 32); c.globalAlpha = 1; }
  if (s.bfx?.kind === 'wind') {
    // wind streaks across the pitch
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const y = 120 + ((i * 53) % 360), x = ((s.t * 900 * s.bfx.dir + i * 173) % (W + 200) + W + 200) % (W + 200) - 100;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - s.bfx.dir * 60, y); c.stroke(); }
  }
  if (s.bfx?.kind === 'light') { c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(s.ball.x, s.ball.y, s.ball.r + 10, 0, 7); c.fill(); }
}
function effects(c, p, t) {
  if (p.freeze > 0) {
    c.save(); c.globalAlpha = 0.55; c.fillStyle = '#9fdcff'; c.beginPath(); c.arc(p.x, p.y, p.r + 4, 0, 7); c.fill();
    c.globalAlpha = 1; c.strokeStyle = '#e8f7ff'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.r + 4, 0, 7); c.stroke();
    emoji(c, '❄️', p.x, p.y - p.r - 14, 22); c.restore();
  }
  if (p.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; emoji(c, '💫', p.x + Math.cos(a) * 26, p.y - p.r - 8 + Math.sin(a) * 6, 18); }
  if (p.slide || p.trip > 0) { c.fillStyle = 'rgba(20,20,26,.6)'; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(p.x - (p.slide || p.tripDir) * i * 16, GROUND - 3, 5 - i, 0, 7); c.fill(); } }
}
const fit = (c, t, w) => { t = String(t || ''); while (t.length > 3 && c.measureText(t).width > w) t = t.slice(0, -2) + '…'; return t; };
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

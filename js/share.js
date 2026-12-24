// Match graphics for Instagram (story 1080×1920, post 1080×1350), drawn on a canvas in the browser.
// Style follows the club's feed: red/black, condensed capitals, torn paper edges, big MATCHDAY / ENDSTAND.
// A photo the user picks stays on the phone; nothing is uploaded.

const RED = '#C8102E', DEEP = '#7E0718', INK = '#0B0B0D';
const COND = '"Barlow Condensed", "Arial Narrow", sans-serif';
const GOLD = '#F2C14E', FOOT = 'TTSC BUCHEN E.V. · SEIT 1972';
// the club slogan picked in the studio (empty = none); it goes in front of the club line at the bottom
let SLOGAN = '';
export const setSlogan = v => { SLOGAN = String(v || '').toUpperCase(); };
function clubLine(ctx, x, y, { align = 'left', size = 34, maxW = 940, alpha = 0.75, sloganColor = GOLD } = {}) {
  ctx.save(); ctx.textAlign = 'left';
  const parts = SLOGAN ? [[SLOGAN, sloganColor, 1], ['  ·  ' + FOOT, '#fff', alpha]] : [[FOOT, '#fff', alpha]];
  let sz = size, w;
  for (;;) { ctx.font = `600 ${sz}px ${COND}`; w = parts.reduce((a, [t]) => a + ctx.measureText(t).width, 0); if (w <= maxW || sz <= 18) break; sz -= 2; }
  let cx = align === 'center' ? x - w / 2 : x;
  for (const [t, c, a] of parts) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillText(t, cx, y); cx += ctx.measureText(t).width; }
  ctx.restore();
}
const DAYS = ['SONNTAG', 'MONTAG', 'DIENSTAG', 'MITTWOCH', 'DONNERSTAG', 'FREITAG', 'SAMSTAG'];

let logo = null;
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
export async function ready() {
  if (!logo) logo = await loadImg('assets/logo.png');
  await Promise.all([document.fonts.load(`700 100px ${COND}`), document.fonts.load(`600 100px ${COND}`)]).catch(() => {});
}

// deterministic "random" so the torn edge looks the same every time for the same match
function rng(seed) { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function cover(ctx, img, x, y, w, h) {
  const r = Math.max(w / img.width, h / img.height), iw = img.width * r, ih = img.height * r;
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}
// a band with a torn edge (top or bottom)
function tornBand(ctx, W, y0, y1, edge, fill, R) {
  ctx.beginPath();
  const tear = y => { const pts = []; for (let x = 0; x <= W + 30; x += 18 + R() * 26) pts.push([x, y + (R() - 0.5) * 34 + Math.sin(x / 90) * 10]); return pts; };
  if (edge === 'bottom') { ctx.moveTo(0, y0); ctx.lineTo(W, y0); tear(y1).reverse().forEach(([x, y]) => ctx.lineTo(x, y)); }
  else { tear(y0).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(W, y1); ctx.lineTo(0, y1); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  // paper fibre: thin light line along the tear
  ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}
function fitText(ctx, text, maxW, size, weight = 700) {
  let s = size; do { ctx.font = `${weight} ${s}px ${COND}`; s -= 2; } while (ctx.measureText(text).width > maxW && s > 20);
  return s + 2;
}
const initials = name => name.replace(/^(SpG|SV|TSV|FC|VfR|SpVgg|TSG|FV|SC|VfB|SG)\s+/i, '').split(/[\s/-]+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
function badge(ctx, x, y, r, name, us, img = null) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = us ? RED : '#2a2a2e'; ctx.stroke();
  if (!us && img) { const s = r * 1.45, k = Math.min(s / img.width, s / img.height), w = img.width * k, h = img.height * k; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, x - w / 2, y - h / 2, w, h); }
  else if (us && logo) { const h = r * 1.32, w = h * logo.width / logo.height; ctx.drawImage(logo, x - w / 2, y - h / 2, w, h); }
  else { ctx.fillStyle = '#2a2a2e'; ctx.font = `700 ${r * 0.8}px ${COND}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(initials(name), x, y + r * 0.05); }
  ctx.restore();
}
function ribbon(ctx, W, y, h, text, color, name, us, img = null) {
  ctx.save();
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(W * 0.18, y); ctx.lineTo(W - 70, y); ctx.lineTo(W - 70, y + h); ctx.lineTo(W * 0.18 - 40, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  fitText(ctx, text, W * 0.56, h * 0.72); ctx.fillText(text, W - 70 - h * 1.25, y + h / 2 + 3);
  badge(ctx, W - 70 - h * 0.35, y + h / 2, h * 0.78, name, us, img);
  ctx.restore();
}
function background(ctx, W, H, photo, R) {
  if (photo) { cover(ctx, photo, 0, 0, W, H); return; }
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2A0208'); g.addColorStop(0.55, '#0E0E11'); g.addColorStop(1, '#3B0510');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(W / 2, H * 0.55, 40, W / 2, H * 0.55, H * 0.6); rg.addColorStop(0, 'rgba(200,16,46,.55)'); rg.addColorStop(1, 'rgba(200,16,46,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // floodlight haze and pitch lines
  ctx.save(); ctx.globalAlpha = 0.12; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.82, W * 0.55, H * 0.09, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, H * 0.82); ctx.lineTo(W + 50, H * 0.82); ctx.stroke(); ctx.restore();
  if (logo) { ctx.save(); ctx.globalAlpha = 0.16; const h = H * 0.42, w = h * logo.width / logo.height; ctx.drawImage(logo, (W - w) / 2, H * 0.3, w, h); ctx.restore(); }
  for (let i = 0; i < 140; i++) { ctx.fillStyle = `rgba(255,${60 + R() * 60 | 0},${60 + R() * 40 | 0},${R() * 0.35})`; ctx.fillRect(R() * W, H * 0.25 + R() * H * 0.5, 2 + R() * 3, 2 + R() * 3); }
}
const homeAway = (e, us = 'TTSC BUCHEN') => (e.home ? [us, e.opponent.toUpperCase()] : [e.opponent.toUpperCase(), us]);

// ---------- MATCHDAY ----------
export function matchday(canvas, e, { format = 'story', photo = null, opp = null } = {}) {
  const W = 1080, H = format === 'story' ? 1920 : 1350, ctx = canvas.getContext('2d'), R = rng(e.id); ctx.imageSmoothingQuality = 'high';
  canvas.width = W; canvas.height = H;
  background(ctx, W, H, photo, R);
  // darken photo for legibility
  const sh = ctx.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(0,0,0,.15)'); sh.addColorStop(0.5, 'rgba(0,0,0,.05)'); sh.addColorStop(1, 'rgba(0,0,0,.45)');
  ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
  const topH = format === 'story' ? 520 : 380;
  tornBand(ctx, W, 0, topH, 'bottom', 'rgba(200,16,46,.88)', R);

  // venue (left) and date/time (right)
  const pad = 64, ty = format === 'story' ? 150 : 110, lh = format === 'story' ? 74 : 62, fs = format === 'story' ? 70 : 58;
  const place = (e.place || (e.home ? 'Sportplatz Buchen' : 'Auswärts')).toUpperCase();
  const venue = [e.home ? 'HEIMSPIEL' : 'AUSWÄRTSSPIEL', ...place.split(/,\s*/)].slice(0, 4);
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  venue.forEach((l, i) => { fitText(ctx, l, W * 0.5, fs, i ? 600 : 700); ctx.fillText(l, pad, ty + i * lh); });
  const d = new Date(e.date + 'T12:00:00');
  ctx.textAlign = 'right';
  ctx.font = `700 ${fs}px ${COND}`; ctx.fillText(`${DAYS[d.getDay()]}, ${e.date.split('-').reverse().join('.')}`, W - pad, ty);
  ctx.font = `700 ${fs * 1.5}px ${COND}`; ctx.fillText(`${e.time} UHR`, W - pad, ty + lh * 1.45);
  if (e.note) { ctx.font = `600 ${fs * 0.62}px ${COND}`; ctx.globalAlpha = 0.9; ctx.fillText(e.note.toUpperCase(), W - pad, ty + lh * 2.3); ctx.globalAlpha = 1; }

  // MATCHDAY, big and diagonal: outline in front, filled behind
  ctx.save(); ctx.translate(W * 0.5, H * (format === 'story' ? 0.56 : 0.5)); ctx.rotate(-Math.PI * 0.34);
  const big = format === 'story' ? 300 : 230; ctx.font = `700 ${big}px ${COND}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillText('MATCHDAY', 0, -big * 0.46);
  ctx.lineWidth = 7; ctx.strokeStyle = RED; ctx.strokeText('MATCHDAY', 0, big * 0.56);
  ctx.globalAlpha = 0.3; ctx.fillStyle = RED; ctx.fillText('MATCHDAY', 0, big * 0.56);
  ctx.restore();

  // teams
  const botY = H - (format === 'story' ? 470 : 380);
  tornBand(ctx, W, botY, H, 'top', 'rgba(11,11,13,.82)', R);
  const story = format === 'story', [a, b] = homeAway(e), rh = story ? 118 : 92, gap = story ? 46 : 28, y0 = botY + (story ? 110 : 70);
  ribbon(ctx, W, y0, rh, a, a === 'TTSC BUCHEN' ? RED : '#2a2a2e', a, a === 'TTSC BUCHEN', opp);
  ribbon(ctx, W, y0 + rh + gap, rh, b, b === 'TTSC BUCHEN' ? RED : '#2a2a2e', b, b === 'TTSC BUCHEN', opp);
  if (story) clubLine(ctx, pad, H - 54, { maxW: W - pad * 2 });
}

// ---------- ENDSTAND ----------
export function endstand(canvas, e, { format = 'story', photo = null, scorers = [], opp = null } = {}) {
  const W = 1080, H = format === 'story' ? 1920 : 1350, ctx = canvas.getContext('2d'), R = rng(e.id + 'x'); ctx.imageSmoothingQuality = 'high';
  canvas.width = W; canvas.height = H;
  // frame: red and black brush strokes with the shield as watermark
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#5E0512'); g.addColorStop(0.5, INK); g.addColorStop(1, '#8E0A1E');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) {
    ctx.save(); ctx.globalAlpha = 0.1 + R() * 0.22; ctx.fillStyle = R() > 0.5 ? RED : '#000';
    ctx.translate(R() * W, R() * H); ctx.rotate(-0.55 + R() * 0.2); ctx.fillRect(-W, -6 - R() * 26, W * 2, 12 + R() * 50); ctx.restore();
  }
  if (logo) { ctx.save(); ctx.globalAlpha = 0.12; const h = H * 0.5, w = h * logo.width / logo.height; ctx.drawImage(logo, -w * 0.55, H * 0.22, w, h); ctx.drawImage(logo, W - w * 0.45, H * 0.22, w, h); ctx.restore(); }

  // photo card
  const m = 80, top = format === 'story' ? 150 : 90, cw = W - 2 * m, ch = H - top - (format === 'story' ? 210 : 110), r = 70;
  const card = () => { ctx.beginPath(); ctx.roundRect(m, top, cw, ch, r); };
  ctx.save(); card(); ctx.clip();
  if (photo) cover(ctx, photo, m, top, cw, ch);
  else { const cg = ctx.createLinearGradient(0, top, 0, top + ch); cg.addColorStop(0, '#26262B'); cg.addColorStop(1, '#0E0E11'); ctx.fillStyle = cg; ctx.fillRect(m, top, cw, ch);
    if (logo) { ctx.globalAlpha = 0.9; const st = format === 'story', h = ch * (st ? 0.34 : 0.27), w = h * logo.width / logo.height; ctx.drawImage(logo, (W - w) / 2, top + (st ? ch * 0.12 : 140), w, h); ctx.globalAlpha = 1; } }
  const sh = ctx.createLinearGradient(0, top + ch * 0.45, 0, top + ch); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.78)');
  ctx.fillStyle = sh; ctx.fillRect(m, top, cw, ch);
  ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; card(); ctx.stroke();

  // ENDSTAND pill, score, team names
  const [a, b] = homeAway(e);
  const us = e.result.us, them = e.result.them, [la, lb] = e.home ? [us, them] : [them, us];
  const cy = top + ch * (format === 'story' ? 0.6 : 0.52);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const pw = 520, ph = 128; ctx.fillStyle = 'rgba(126,7,24,.92)'; ctx.beginPath(); ctx.roundRect(W / 2 - pw / 2, cy - ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `700 112px ${COND}`; ctx.fillText('ENDSTAND', W / 2, cy + 6);
  // both clubs' badges next to the pill, home on the left
  badge(ctx, W / 2 - 375, cy, 62, a, a === 'TTSC BUCHEN', opp); badge(ctx, W / 2 + 375, cy, 62, b, b === 'TTSC BUCHEN', opp);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  const sy = cy + (format === 'story' ? 250 : 215), sf = format === 'story' ? 300 : 250;
  ctx.font = `700 ${sf}px ${COND}`; ctx.fillText(String(la), W / 2 - 210, sy); ctx.fillText(String(lb), W / 2 + 210, sy); ctx.fillText(':', W / 2, sy - 12);
  ctx.font = `700 56px ${COND}`;
  [[a, W / 2 - 210], [b, W / 2 + 210]].forEach(([n, x]) => { fitText(ctx, n, 390, 56); ctx.fillText(n, x, sy + sf * 0.62); });

  // TTSC scorers (from the match report), outcome word
  const k = us > them ? 'SIEG' : us === them ? 'UNENTSCHIEDEN' : '';
  if (scorers.length) {
    ctx.font = `600 44px ${COND}`; ctx.globalAlpha = 0.95;
    const line = '⚽ ' + scorers.map(s => s.name.split(' ').slice(-1)[0].toUpperCase() + (s.g > 1 ? ` ${s.g}×` : '')).join('  ·  ');
    fitText(ctx, line, cw - 80, 44, 600); ctx.fillText(line, W / 2, sy + sf * 0.62 + 84); ctx.globalAlpha = 1;
  }
  if (k) { ctx.save(); ctx.translate(W / 2, top + 70); ctx.fillStyle = k === 'SIEG' ? RED : '#2a2a2e'; ctx.beginPath(); ctx.roundRect(-150, -38, 300, 76, 38); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 54px ${COND}`; ctx.fillText(k, 0, 4); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `600 36px ${COND}`; ctx.textAlign = 'center';
  ctx.fillText(`${e.note ? e.note.toUpperCase() + ' · ' : ''}${e.date.split('-').reverse().join('.')}`, W / 2, H - (format === 'story' ? 110 : 52));
}

// ---------- shared pieces for the other graphics ----------
const setup = (canvas, format) => { const W = 1080, H = format === 'story' ? 1920 : 1350; canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d'); ctx.imageSmoothingQuality = 'high'; return { W, H, ctx, story: format === 'story' }; };
// red torn band at the top with the kicker (e.g. SPIELER DES SPIELS) and a smaller line under it
function head(ctx, W, story, kicker, sub, R) {
  const h = story ? 400 : 290; tornBand(ctx, W, 0, h, 'bottom', 'rgba(200,16,46,.92)', R);
  if (logo) { const lh = story ? 170 : 130, lw = lh * logo.width / logo.height; ctx.drawImage(logo, W - 64 - lw, story ? 70 : 46, lw, lh); }
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const ks = fitText(ctx, kicker, W - 300, story ? 128 : 104); ctx.fillText(kicker, 64, (story ? 150 : 110) + ks * 0.55);
  if (sub) { fitText(ctx, sub, W - 300, story ? 50 : 42, 600); ctx.globalAlpha = 0.92; ctx.fillText(sub, 66, (story ? 150 : 110) + ks * 0.55 + (story ? 70 : 56)); ctx.globalAlpha = 1; }
  return h;
}
function foot(ctx, W, H, story, R, line) {
  const y = H - (story ? 190 : 140); tornBand(ctx, W, y, H, 'top', 'rgba(11,11,13,.86)', R);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (line) { fitText(ctx, line, W - 140, story ? 52 : 44); ctx.fillText(line, W / 2, y + (story ? 80 : 62)); }
  clubLine(ctx, W / 2, H - (story ? 50 : 36), { align: 'center', size: story ? 34 : 28, maxW: W - 120, alpha: 0.7 });
}
// round medal with a line icon (24×24 SVG path) inside
function medal(ctx, x, y, r, path) {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#ec3a55'); g.addColorStop(1, '#8e0a1e');
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#f2c14e'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(242,193,78,.55)'; ctx.stroke();
  if (path) { const k = r * 1.05 / 24; ctx.translate(x - 12 * k, y - 12 * k); ctx.scale(k, k); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.9; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(new Path2D(path)); }
  ctx.restore();
}

// ---------- POSTER: one person or one thing (player of the match, award, badge, my season, my tip, IQ) ----------
// o: { seed, kicker, sub, icon (svg path), title, value, valueLabel, stats: [[value, label]], line, photo }
export function poster(canvas, o, { format = 'story', photo = null } = {}) {
  const { W, H, ctx, story } = setup(canvas, format), R = rng(o.seed || o.title);
  background(ctx, W, H, photo, R);
  const sh = ctx.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(0,0,0,.2)'); sh.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
  const top = head(ctx, W, story, o.kicker, o.sub, R);
  let y = top + (story ? 150 : 90);
  if (o.icon) { const r = story ? 150 : 110; medal(ctx, W / 2, y + r, r, o.icon); y += r * 2 + (story ? 70 : 40); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff';
  const ts = fitText(ctx, o.title.toUpperCase(), W - 140, story ? 150 : 120); ctx.fillText(o.title.toUpperCase(), W / 2, y + ts * 0.8); y += ts + (story ? 40 : 20);
  if (o.value != null) {
    const vs = fitText(ctx, String(o.value), W - 200, story ? 260 : 200);
    ctx.lineWidth = 8; ctx.strokeStyle = RED; ctx.fillStyle = '#fff'; ctx.strokeText(String(o.value), W / 2, y + vs * 0.78); ctx.fillText(String(o.value), W / 2, y + vs * 0.78);
    y += vs * 0.85;
    if (o.valueLabel) { ctx.font = `600 ${story ? 56 : 46}px ${COND}`; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillText(o.valueLabel.toUpperCase(), W / 2, y + (story ? 50 : 40)); y += story ? 80 : 60; }
  }
  if (o.stats?.length) {
    const n = o.stats.length, cols = n > 3 ? Math.ceil(n / 2) : n, bw = (W - 128 - (cols - 1) * 20) / cols, bh = story ? 190 : 150;
    y += story ? 50 : 26;
    o.stats.forEach(([v, l], i) => {
      const cx = 64 + (i % cols) * (bw + 20), cy = y + Math.floor(i / cols) * (bh + 20);
      ctx.fillStyle = 'rgba(11,11,13,.72)'; ctx.beginPath(); ctx.roundRect(cx, cy, bw, bh, 26); ctx.fill();
      ctx.fillStyle = RED; ctx.fillRect(cx + 24, cy, bw - 48, 6);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; fitText(ctx, String(v), bw - 30, story ? 110 : 88); ctx.fillText(String(v), cx + bw / 2, cy + bh * 0.6);
      ctx.font = `600 ${story ? 36 : 30}px ${COND}`; ctx.globalAlpha = 0.85; fitText(ctx, l.toUpperCase(), bw - 24, story ? 36 : 30, 600); ctx.fillText(l.toUpperCase(), cx + bw / 2, cy + bh * 0.86); ctx.globalAlpha = 1;
    });
  }
  foot(ctx, W, H, story, R, o.line);
}

// ---------- GREETING: special days (Christmas, New Year, Bayram, Easter, club anniversary, birthday) ----------
// o: { seed, theme: 'xmas'|'newyear'|'eid'|'easter'|'jubilee'|'birthday', kicker, title: [lines], big, sub, line, date }
function star5(ctx, x, y, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
function flake(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.25, -r * 0.8); ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.25, -r * 0.8); ctx.stroke();
  }
  ctx.restore();
}
function burst(ctx, x, y, r, R, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round';
  const n = 18 + (R() * 10 | 0);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + R() * 0.15, r0 = r * (0.18 + R() * 0.12), r1 = r * (0.75 + R() * 0.3);
    ctx.globalAlpha = 0.55 + R() * 0.45; ctx.lineWidth = 3 + R() * 4;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * (r1 + 10), y + Math.sin(a) * (r1 + 10), 4 + R() * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function crescent(ctx, x, y, r) {
  ctx.save(); ctx.fillStyle = GOLD; ctx.shadowColor = 'rgba(242,193,78,.6)'; ctx.shadowBlur = 40;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out'; ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(x + r * 0.42, y - r * 0.12, r * 0.86, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.fillStyle = GOLD; star5(ctx, x + r * 0.62, y - r * 0.05, r * 0.26, 0.3); ctx.restore();
}
function lantern(ctx, x, top, len, s, R) {
  ctx.save(); ctx.strokeStyle = 'rgba(242,193,78,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + len); ctx.stroke();
  const y = top + len, w = 46 * s, h = 86 * s;
  ctx.fillStyle = GOLD; ctx.fillRect(x - w * 0.3, y, w * 0.6, 10 * s);
  const g = ctx.createLinearGradient(0, y + 10 * s, 0, y + 10 * s + h); g.addColorStop(0, '#ffd77a'); g.addColorStop(1, '#c8102e');
  ctx.fillStyle = g; ctx.shadowColor = 'rgba(255,200,90,.7)'; ctx.shadowBlur = 30 * s;
  ctx.beginPath(); ctx.ellipse(x, y + 10 * s + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(11,11,13,.35)'; ctx.lineWidth = 2;
  for (const k of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.ellipse(x, y + 10 * s + h / 2, w / 2 * Math.abs(k) * 2 || 1, h / 2, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = GOLD; ctx.fillRect(x - w * 0.22, y + 10 * s + h - 2, w * 0.44, 9 * s); ctx.fillRect(x - 2, y + 19 * s + h, 4, 22 * s);
  ctx.restore();
}
function egg(ctx, x, y, r, rot, c1, c2) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r, 0, 0, Math.PI * 2); ctx.fillStyle = c1; ctx.fill(); ctx.clip();
  ctx.strokeStyle = c2; ctx.lineWidth = r * 0.16;
  for (const yy of [-0.35, 0.1]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -r + i * r / 6; ctx.lineTo(xx, yy * r + (i % 2 ? -r * 0.12 : r * 0.12)); } ctx.stroke(); }
  ctx.fillStyle = c2; for (const [dx, dy] of [[-0.3, 0.55], [0.3, 0.55], [0, 0.75]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.08, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function confetti(ctx, W, H, R, n) {
  const cols = [RED, '#fff', GOLD, '#ff5a6e'];
  for (let i = 0; i < n; i++) {
    ctx.save(); ctx.translate(R() * W, R() * H); ctx.rotate(R() * Math.PI); ctx.globalAlpha = 0.5 + R() * 0.5; ctx.fillStyle = cols[i % 4];
    if (R() < 0.5) ctx.fillRect(-10, -4, 20, 8); else { ctx.beginPath(); ctx.arc(0, 0, 5 + R() * 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}
function decorate(ctx, W, H, theme, R, story) {
  ctx.save();
  if (theme === 'xmas') {
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.25 + R() * 0.6; flake(ctx, R() * W, R() * H, 12 + R() * 26); }
    ctx.globalAlpha = 1; ctx.fillStyle = GOLD;
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + R() * 0.7; star5(ctx, R() * W, R() * H * 0.7, 3 + R() * 7, R()); }
    // string of lights along the top
    ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 20) ctx.lineTo(x, 40 + Math.sin(x / W * Math.PI * 3) * 28); ctx.stroke();
    for (let x = 30, i = 0; x < W; x += 70, i++) { const y = 46 + Math.sin(x / W * Math.PI * 3) * 28; ctx.fillStyle = [GOLD, RED, '#fff'][i % 3]; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 18; ctx.beginPath(); ctx.ellipse(x, y + 14, 9, 13, 0, 0, Math.PI * 2); ctx.fill(); }
  } else if (theme === 'newyear') {
    const spots = [[0.18, 0.16, 190], [0.8, 0.12, 230], [0.62, 0.32, 150], [0.12, 0.42, 130], [0.88, 0.5, 120]];
    spots.forEach(([x, y, r], i) => burst(ctx, x * W, y * H, r * (story ? 1 : 0.8), R, [GOLD, '#fff', RED, GOLD, '#ff5a6e'][i]));
    ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { ctx.globalAlpha = R() * 0.8; ctx.fillRect(R() * W, R() * H * 0.6, 3, 3); }
  } else if (theme === 'eid') {
    crescent(ctx, W * 0.78, H * (story ? 0.13 : 0.15), story ? 90 : 70);
    [[0.12, 0, 0.13], [0.24, 0, 0.07], [0.36, 0, 0.17], [0.64, 0, 0.1]].forEach(([x, , l], i) => lantern(ctx, x * W, 0, l * H, story ? 1.25 : 1, R));
    ctx.fillStyle = GOLD; for (let i = 0; i < 46; i++) { ctx.globalAlpha = 0.25 + R() * 0.7; star5(ctx, R() * W, R() * H * 0.65, 3 + R() * 6, R()); }
  } else if (theme === 'easter') {
    const C = [['#C8102E', '#fff'], ['#fff', '#C8102E'], ['#F2C14E', '#7E0718'], ['#1b1b20', '#F2C14E']];
    const pos = [[0.1, 0.12], [0.9, 0.1], [0.08, 0.5], [0.92, 0.56], [0.12, 0.8], [0.88, 0.82]];
    pos.forEach(([x, y], i) => { const c = C[i % 4]; egg(ctx, x * W, y * H, (story ? 70 : 56) + R() * 20, (R() - 0.5) * 0.8, c[0], c[1]); });
  } else {
    confetti(ctx, W, H, R, theme === 'birthday' ? 160 : 120);
    if (theme === 'jubilee') { ctx.fillStyle = GOLD; for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.4 + R() * 0.6; star5(ctx, R() * W, R() * H * 0.6, 4 + R() * 8, R()); } }
  }
  ctx.restore();
}
export function greeting(canvas, o, { format = 'story', photo = null } = {}) {
  const { W, H, ctx, story } = setup(canvas, format), R = rng(o.seed || o.theme);
  if (photo) { cover(ctx, photo, 0, 0, W, H); const sh = ctx.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(0.5, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,.75)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H); }
  else {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.theme === 'eid' ? '#12131c' : '#1a0206'); g.addColorStop(0.6, INK); g.addColorStop(1, '#2A0208');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H * 0.45, H * 0.55); rg.addColorStop(0, 'rgba(200,16,46,.5)'); rg.addColorStop(1, 'rgba(200,16,46,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }
  const theme = o.theme === 'ramazan' || o.theme === 'kurban' ? 'eid' : o.theme;
  decorate(ctx, W, H, theme, R, story);
  // the text block is measured first, then drawn centred between the top and the footer band
  const block = draw => {
    let y = 0;
    if (logo) { const lh = story ? 360 : 230, lw = lh * logo.width / logo.height; if (draw) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40; ctx.drawImage(logo, (W - lw) / 2, draw + y, lw, lh); ctx.restore(); } y += lh + (story ? 110 : 60); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (o.kicker) { ctx.fillStyle = GOLD; fitText(ctx, o.kicker.toUpperCase(), W - 200, story ? 60 : 46, 600); if (draw) ctx.fillText(o.kicker.toUpperCase(), W / 2, draw + y); y += story ? 46 : 32; }
    ctx.fillStyle = '#fff';
    for (const l of o.title) {
      const ts = fitText(ctx, l.toUpperCase(), W - 120, story ? 220 : 160);
      if (draw) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 24; ctx.fillText(l.toUpperCase(), W / 2, draw + y + ts * 0.82); ctx.restore(); } y += ts * 0.92;
    }
    if (o.big != null) {
      const big = String(o.big).toUpperCase(), bs = fitText(ctx, big, W - 200, story ? 330 : 230);
      if (draw) { ctx.lineWidth = 10; ctx.strokeStyle = RED; ctx.strokeText(big, W / 2, draw + y + bs * 0.86);
        const gg = ctx.createLinearGradient(0, draw + y, 0, draw + y + bs); gg.addColorStop(0, '#ffe39a'); gg.addColorStop(1, GOLD); ctx.fillStyle = gg; ctx.fillText(big, W / 2, draw + y + bs * 0.86); }
      y += bs * 0.95;
    }
    if (o.sub) { ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = `600 ${story ? 66 : 50}px ${COND}`; for (const l of wrapLines(ctx, o.sub, W - 160)) { y += story ? 82 : 60; if (draw) ctx.fillText(l, W / 2, draw + y); } }
    if (o.date) { // the day of the post, in a small gold-edged pill
      y += story ? 70 : 46; ctx.font = `700 ${story ? 50 : 40}px ${COND}`; const tw = ctx.measureText(o.date).width + (story ? 64 : 48), th = story ? 76 : 60;
      if (draw) { ctx.save(); ctx.beginPath(); ctx.roundRect((W - tw) / 2, draw + y, tw, th, th / 2); ctx.fillStyle = 'rgba(11,11,13,.6)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke();
        ctx.fillStyle = GOLD; ctx.textBaseline = 'middle'; ctx.fillText(o.date, W / 2, draw + y + th / 2 + 2); ctx.restore(); }
      y += th;
    }
    return y;
  };
  const top = story ? 120 : 70, bottom = H - (story ? 190 : 140) - (story ? 60 : 40), hgt = block(0);
  block(Math.max(top, top + (bottom - top - hgt) / 2));
  foot(ctx, W, H, story, R, o.line);
}
function wrapLines(ctx, text, maxW) {
  const out = []; let cur = '';
  for (const w of String(text).split(/\s+/)) { const tryL = cur ? cur + ' ' + w : w; if (ctx.measureText(tryL).width > maxW && cur) { out.push(cur); cur = w; } else cur = tryL; }
  if (cur) out.push(cur); return out.slice(0, 3);
}

// ---------- LIST: a ranking (league table, top scorers) ----------
// o: { seed, kicker, sub, head: [labels], rows: [{ cells: [..], us }], line }   first cell = rank, second = name
export function list(canvas, o, { format = 'story', photo = null } = {}) {
  const { W, H, ctx, story } = setup(canvas, format), R = rng(o.seed || o.kicker);
  background(ctx, W, H, photo, R);
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
  const top = head(ctx, W, story, o.kicker, o.sub, R), bottom = H - (story ? 210 : 160);
  const rows = o.rows, n = rows.length, x0 = 56, x1 = W - 56, hh = story ? 56 : 46;
  const rh = Math.min(story ? 104 : 80, (bottom - top - 60 - hh) / Math.max(n, 1)), extra = o.head.length - 2;
  const colW = story ? 104 : 92, nameX = x0 + 96, nameW = x1 - nameX - extra * colW - 20;
  const cellX = j => j === 0 ? x0 + 44 : j === 1 ? nameX : x1 - (extra - (j - 2)) * colW + colW / 2;
  let y = top + 40;
  ctx.textBaseline = 'middle'; ctx.font = `600 ${story ? 32 : 28}px ${COND}`; ctx.fillStyle = 'rgba(255,255,255,.75)';
  o.head.forEach((h, j) => { ctx.textAlign = j === 1 ? 'left' : 'center'; ctx.fillText(h.toUpperCase(), cellX(j), y + hh / 2); });
  y += hh;
  rows.forEach((r, i) => {
    ctx.fillStyle = r.us ? 'rgba(200,16,46,.95)' : i % 2 ? 'rgba(11,11,13,.55)' : 'rgba(40,40,46,.6)';
    ctx.beginPath(); ctx.roundRect(x0, y + 4, x1 - x0, rh - 8, 16); ctx.fill();
    ctx.fillStyle = '#fff';
    r.cells.forEach((c, j) => {
      const fs = rh * (j === 1 ? 0.5 : 0.48);
      ctx.textAlign = j === 1 ? 'left' : 'center';
      if (j === 1) { fitText(ctx, String(c).toUpperCase(), nameW, fs, r.us ? 700 : 600); ctx.fillText(String(c).toUpperCase(), cellX(j), y + rh / 2 + 2); }
      else { ctx.font = `700 ${fs}px ${COND}`; ctx.fillText(String(c), cellX(j), y + rh / 2 + 2); }
    });
    y += rh;
  });
  foot(ctx, W, H, story, R, o.line);
}

// ---------- PHOTO: someone's own photo in the club frame (studio and in-app stories) ----------
// style 'club': red torn band at the bottom with the text, crest on top; 'plain': the photo with a small crest and the text
export function photoFrame(canvas, { photo = null, caption = '', name = '', style = 'club', seed = 'photo', zoom = 1, ox = 0, oy = 0 } = {}, { format = 'story' } = {}) {
  const { W, H, ctx, story } = setup(canvas, format), R = rng(seed);
  if (photo) { const r = Math.max(W / photo.width, H / photo.height) * zoom, iw = photo.width * r, ih = photo.height * r; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.drawImage(photo, (W - iw) / 2 + ox * W, (H - ih) / 2 + oy * H, iw, ih); }
  else { background(ctx, W, H, null, R); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.textAlign = 'center'; ctx.font = `600 ${story ? 64 : 54}px ${COND}`; ctx.fillText('📷', W / 2, H * 0.45); }
  const cap = (caption || '').trim();
  if (style === 'club') {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.25); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.25);
    if (logo) { const lh = story ? 190 : 150, lw = lh * logo.width / logo.height; ctx.drawImage(logo, 56, story ? 70 : 50, lw, lh); }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.font = `700 ${story ? 58 : 48}px ${COND}`;
    ctx.fillText('TTSC BUCHEN', W - 56, story ? 140 : 110);
    if (name) { ctx.font = `600 ${story ? 40 : 34}px ${COND}`; ctx.globalAlpha = 0.9; ctx.fillText(name.toUpperCase(), W - 56, story ? 192 : 152); ctx.globalAlpha = 1; }
    const bh = cap ? (story ? 330 : 270) : (story ? 150 : 120), y = H - bh;
    tornBand(ctx, W, y, H, 'top', 'rgba(200,16,46,.93)', R);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
    if (cap) { const lines = wrap(ctx, cap.toUpperCase(), W - 120, story ? 86 : 72, 2); lines.forEach((l, i) => ctx.fillText(l, 60, y + (story ? 120 : 100) + i * (story ? 92 : 76))); }
    clubLine(ctx, 60, H - (story ? 44 : 34), { size: story ? 34 : 28, maxW: W - 120, alpha: 0.85, sloganColor: '#fff' });
    ctx.lineWidth = 14; ctx.strokeStyle = RED; ctx.strokeRect(7, 7, W - 14, y + 30);
  } else {
    const g = ctx.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.6, W, H * 0.4);
    if (logo) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; const lh = story ? 120 : 100, lw = lh * logo.width / logo.height; ctx.drawImage(logo, W - 50 - lw, 50, lw, lh); ctx.restore(); }
    if (cap) { ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; const lines = wrap(ctx, cap, W - 120, story ? 72 : 60, 3, 600); lines.forEach((l, i, a) => ctx.fillText(l, 60, H - (story ? 120 : 90) - (a.length - 1 - i) * (story ? 80 : 66))); }
  }
}
// break text into at most n lines that fit, shrinking the font if needed
function wrap(ctx, text, maxW, size, n, weight = 700) {
  for (let s = size; s >= 28; s -= 4) {
    ctx.font = `${weight} ${s}px ${COND}`;
    const lines = []; let cur = '';
    for (const w of text.split(/\s+/)) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width <= maxW) cur = t; else { if (cur) lines.push(cur); cur = w; } }
    if (cur) lines.push(cur);
    if (lines.length <= n && lines.every(l => ctx.measureText(l).width <= maxW)) return lines;
  }
  return [text.slice(0, 60)];
}
// ---------- photo edits: filters, brightness, contrast (done once on a copy, max 1600 px) ----------
export const FILTERS = ['none', 'club', 'bw', 'warm', 'cool', 'vivid', 'fade'];
export function filtered(img, { filter = 'none', bright = 0, contrast = 0 } = {}) {
  const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
  if (filter === 'none' && !bright && !contrast) return c;
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, f = (259 * (contrast * 2.55 + 255)) / (255 * (259 - contrast * 2.55)), b = bright * 2.2;
  const cl = v => v < 0 ? 0 : v > 255 ? 255 : v;
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i], g = p[i + 1], bl = p[i + 2];
    const v = 0.3 * r + 0.59 * g + 0.11 * bl;
    if (filter === 'bw') { r = g = bl = v; }
    else if (filter === 'club') { r = v * 0.85 + 55; g = v * 0.62; bl = v * 0.66; }
    else if (filter === 'warm') { r = r * 1.08 + 12; g = g * 1.02 + 4; bl = bl * 0.86; }
    else if (filter === 'cool') { r = r * 0.9; g = g * 1.0 + 4; bl = bl * 1.1 + 14; }
    else if (filter === 'vivid') { r = v + (r - v) * 1.45; g = v + (g - v) * 1.45; bl = v + (bl - v) * 1.45; }
    else if (filter === 'fade') { r = r * 0.82 + 38; g = g * 0.82 + 36; bl = bl * 0.82 + 40; }
    p[i] = cl(f * (r - 128) + 128 + b); p[i + 1] = cl(f * (g - 128) + 128 + b); p[i + 2] = cl(f * (bl - 128) + 128 + b);
  }
  x.putImageData(d, 0, 0); return c;
}
// ---------- layers on top: texts, emoji, crest, labels; x/y are 0..1 of the canvas, s is the size ----------
// returns the box of each layer, so the editor can pick and drag them; sel draws a dashed frame around one
export function drawLayers(canvas, layers, sel = -1) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, boxes = [];
  layers.forEach((l, i) => {
    const cx = l.x * W, cy = l.y * H; let w = 0, h = 0;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (l.t === 'text') {
      ctx.font = `700 ${Math.round(84 * l.s)}px ${COND}`; const lines = String(l.v).split('\n'); const lh = 90 * l.s;
      w = Math.max(...lines.map(x => ctx.measureText(x).width)) + 30; h = lh * lines.length + 10;
      if (l.bg) { ctx.fillStyle = l.bg; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 18 * l.s); ctx.fill(); }
      else { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; }
      ctx.fillStyle = l.color || '#fff'; lines.forEach((x, j) => ctx.fillText(x, cx, cy - (lines.length - 1) * lh / 2 + j * lh + 4));
    } else if (l.t === 'emoji') {
      const z = Math.round(150 * l.s); ctx.font = `${z}px sans-serif`; ctx.fillText(l.v, cx, cy); w = h = z * 1.1;
    } else if (l.t === 'crest' && logo) {
      h = 300 * l.s; w = h * logo.width / logo.height; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
    } else if (l.t === 'pill') {
      ctx.font = `700 ${Math.round(72 * l.s)}px ${COND}`; w = ctx.measureText(l.v).width + 70 * l.s; h = 104 * l.s;
      ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fill();
      ctx.lineWidth = 5 * l.s; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(l.v, cx, cy + 4 * l.s);
    }
    ctx.restore();
    boxes.push({ x: cx - w / 2, y: cy - h / 2, w, h });
    if (i === sel) { ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.strokeRect(cx - w / 2 - 12, cy - h / 2 - 12, w + 24, h + 24); ctx.restore(); }
  });
  return boxes;
}
export const toJpeg = canvas => new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.85));

// share to Instagram/WhatsApp through the phone's share sheet, or download
// any file (presentation, PDF): the phone's share sheet, or a download
export async function shareBlob(blob, name, type) {
  const file = new File([blob], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancel'; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); return 'downloaded';
}
export async function shareCanvas(canvas, name) {
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return 'shared'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); return 'downloaded';
}

// Presentation maker: slides worked out from the app's data for a date range (season review, Christmas party,
// annual meeting), plus photos from the club album. Shown full screen, printed to PDF or saved as PowerPoint.
// Nothing here is club-specific: name, crest and colours come from club.js. Texts on the slides are German
// (like the graphics), because they are shown to the whole club.
import * as S from './store.js';
import { CLUB } from './club.js';

export const KINDS = ['cover', 'bilanz', 'results', 'goals', 'assists', 'motm', 'training', 'tips', 'photos', 'closing'];
const de = d => d.split('-').reverse().join('.');

// all numbers for the range
export function deckData(from, to) {
  const inR = e => e.date >= from && e.date <= to;
  const past = S.pastEvents().filter(inR).slice().reverse();
  const matches = past.filter(e => e.type === 'match' && e.result), trainings = past.filter(e => e.type === 'training');
  const per = {};
  S.players().forEach(p => { per[p.id] = { name: p.name, g: 0, a: 0, m: 0, t: 0, motm: 0 }; });
  matches.forEach(e => {
    Object.entries(S.matchStats(e.id)).forEach(([pid, x]) => { const r = per[pid]; if (r) { r.g += x.g; r.a += x.a; r.m++; } });
    if (S.rateState(e)?.closed) (S.rateSummary(e.id)?.motm || []).forEach(x => { if (per[x.pid]) per[x.pid].motm++; });
  });
  trainings.forEach(e => S.players().forEach(p => { if (S.attended(e.id, p.id)) per[p.id].t++; }));
  const rows = Object.values(per), top = (k, n = 5) => rows.filter(r => r[k] > 0).sort((a, b) => b[k] - a[k]).slice(0, n).map(r => ({ name: r.name, val: r[k] }));
  const w = matches.filter(e => e.result.us > e.result.them).length, d = matches.filter(e => e.result.us === e.result.them).length;
  const gf = matches.reduce((s, e) => s + e.result.us, 0), ga = matches.reduce((s, e) => s + e.result.them, 0);
  // prediction game: points from the matches in the range only
  const tp = {};
  (S.data().tips || []).forEach(t => { const e = S.event(t.eid); if (!e?.result || !inR(e)) return; (tp[t.uid] ||= { name: t.name || S.user(t.uid)?.name || '', val: 0 }).val += S.tipPoints(t, e); });
  const L = S.league(), us = L?.rows.find(r => r[1] === L.us);
  return {
    from, to, matches, trainings: trainings.length,
    bilanz: { games: matches.length, w, d, l: matches.length - w - d, gf, ga, pts: w * 3 + d, place: us ? us[0] : null, league: L?.league || CLUB.league },
    goals: top('g'), assists: top('a'), motm: top('motm'), training: top('t'),
    tips: Object.values(tp).filter(x => x.val > 0).sort((a, b) => b.val - a.val).slice(0, 5),
    photos: S.album(from, to),
  };
}

// the slides in order; opts: { title, closing, off: Set of kinds to leave out, photoIds: chosen photos or null for all }
export function buildDeck(opts) {
  const D = deckData(opts.from, opts.to), off = opts.off || new Set(), out = [];
  const add = (k, o) => { if (!off.has(k)) out.push({ k, ...o }); };
  add('cover', { title: opts.title, sub: `${de(D.from)} – ${de(D.to)}` });
  if (D.bilanz.games) add('bilanz', { title: 'Bilanz', b: D.bilanz });
  if (D.matches.length) for (let i = 0; i < D.matches.length; i += 6) add('results', { title: 'Unsere Spiele', rows: D.matches.slice(i, i + 6).map(e => ({ date: de(e.date), line: e.home ? `${CLUB.short} ${e.result.us}:${e.result.them} ${e.opponent}` : `${e.opponent} ${e.result.them}:${e.result.us} ${CLUB.short}`, res: e.result.us > e.result.them ? 'w' : e.result.us === e.result.them ? 'd' : 'l' })) });
  if (D.goals.length) add('goals', { title: 'Torjäger', unit: 'Tore', rows: D.goals });
  if (D.assists.length) add('assists', { title: 'Vorlagengeber', unit: 'Vorlagen', rows: D.assists });
  if (D.motm.length) add('motm', { title: 'Spieler des Spiels', unit: '×', rows: D.motm });
  if (D.training.length) add('training', { title: 'Trainingsweltmeister', unit: `von ${D.trainings}`, rows: D.training });
  if (D.tips.length) add('tips', { title: 'Tippkönige', unit: 'Punkte', rows: D.tips });
  const photos = opts.photoIds ? D.photos.filter(p => opts.photoIds.includes(p.id)) : D.photos;
  if (!off.has('photos')) for (let i = 0; i < photos.length; i += 4) out.push({ k: 'photos', title: 'Momente', photos: photos.slice(i, i + 4) });
  add('closing', { title: opts.closingTitle || 'Danke!', sub: opts.closing || '' });
  return { slides: out, data: D };
}

// ---------- HTML (full screen and print): every slide is 1280×720 and scaled to the screen ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function slideHtml(s) {
  const crest = `<img class="dk-crest" src="${CLUB.crest}" alt="">`, head = `<div class="dk-head"><span>${esc(CLUB.name)}</span>${crest}</div>`;
  const list = rows => `<ol class="dk-list">${rows.map((r, i) => `<li class="${i === 0 ? 'first' : ''}"><i>${i + 1}</i><b>${esc(r.name)}</b><span>${esc(r.val)}</span></li>`).join('')}</ol>`;
  switch (s.k) {
    case 'cover': return `<div lang="de" class="dk dk-cover"><img class="dk-big-crest" src="${CLUB.crest}" alt=""><h1>${esc(s.title)}</h1><p>${esc(CLUB.name)} · ${esc(s.sub)}</p></div>`;
    case 'bilanz': { const b = s.b; return `<div lang="de" class="dk">${head}<h2>${esc(s.title)}</h2><div class="dk-stats">
      ${[[b.games, 'Spiele'], [b.w, 'Siege'], [b.d, 'Unentschieden'], [b.l, 'Niederlagen'], [`${b.gf}:${b.ga}`, 'Tore'], [b.pts, 'Punkte']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      ${b.place ? `<p class="dk-note">Tabellenplatz ${b.place} · ${esc(b.league)}</p>` : ''}</div>`; }
    case 'results': return `<div lang="de" class="dk">${head}<h2>${esc(s.title)}</h2><div class="dk-res">${s.rows.map(r => `<div class="${r.res}"><small>${r.date}</small><b>${esc(r.line)}</b></div>`).join('')}</div></div>`;
    case 'goals': case 'assists': case 'motm': case 'training': case 'tips':
      return `<div lang="de" class="dk">${head}<h2>${esc(s.title)}</h2>${list(s.rows.map(r => ({ name: r.name, val: `${r.val} ${s.unit}` })))}</div>`;
    case 'photos': return `<div lang="de" class="dk dk-photos n${s.photos.length}">${head}<h2>${esc(s.title)}</h2><div class="dk-grid">${s.photos.map(p => `<figure><img data-album="${p.id}" alt="">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`).join('')}</div></div>`;
    case 'closing': return `<div lang="de" class="dk dk-cover"><img class="dk-big-crest" src="${CLUB.crest}" alt=""><h1>${esc(s.title)}</h1>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}</div>`;
  }
  return '';
}
export async function fillPhotos(root) {
  for (const img of root.querySelectorAll('img[data-album]')) { const a = S.album().find(x => x.id === img.dataset.album); const url = a && await S.albumUrl(a); if (url) img.src = url; }
}

// ---------- PowerPoint: real, editable slides (texts stay texts) ----------
const toData = async url => { const b = await (await fetch(url)).blob(); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); };
function loadLib() {
  if (window.PptxGenJS) return Promise.resolve();
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/pptxgen.bundle.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
}
export async function toPptx(deck, title) {
  await loadLib();
  const P = new window.PptxGenJS(); P.layout = 'LAYOUT_WIDE'; P.title = title; P.company = CLUB.name;
  const RED = CLUB.colors.accent.replace('#', ''), BG = '0B0B0E', CARD = '1A1A20', FONT = 'Arial';
  const crest = await toData(CLUB.crest), img = d => d.replace(/^data:/, '');
  const head = sl => { sl.addText(CLUB.name.toUpperCase(), { x: 0.5, y: 0.3, w: 8, h: 0.4, fontFace: FONT, fontSize: 14, bold: true, color: 'FF6B7D' });
    sl.addImage({ data: img(crest), x: 12.2, y: 0.25, w: 0.65, h: 0.68 }); };
  const h2 = (sl, t) => { sl.addText(t.toUpperCase(), { x: 0.5, y: 0.75, w: 12, h: 0.9, fontFace: FONT, fontSize: 38, bold: true, color: 'FFFFFF' }); sl.addShape(P.ShapeType.rect, { x: 0.5, y: 1.62, w: 1.2, h: 0.08, fill: { color: RED } }); };
  for (const s of deck.slides) {
    const sl = P.addSlide(); sl.background = { color: BG };
    if (s.k === 'cover' || s.k === 'closing') {
      sl.addShape(P.ShapeType.rect, { x: 0, y: 6.9, w: 13.33, h: 0.6, fill: { color: RED } });
      sl.addImage({ data: img(crest), x: 5.67, y: 0.7, w: 2, h: 2.08 });
      sl.addText(s.title.toUpperCase(), { x: 0.5, y: 3.0, w: 12.33, h: 1.4, align: 'center', fontFace: FONT, fontSize: 54, bold: true, color: 'FFFFFF' });
      if (s.k === 'cover' || s.sub) sl.addText(s.k === 'cover' ? `${CLUB.name} · ${s.sub}` : s.sub, { x: 0.5, y: 4.5, w: 12.33, h: 0.8, align: 'center', fontFace: FONT, fontSize: 22, color: 'CCCCCC' });
      continue;
    }
    head(sl); h2(sl, s.title);
    if (s.k === 'bilanz') { const b = s.b, items = [[b.games, 'Spiele'], [b.w, 'Siege'], [b.d, 'Unentschieden'], [b.l, 'Niederlagen'], [`${b.gf}:${b.ga}`, 'Tore'], [b.pts, 'Punkte']];
      items.forEach(([v, l], i) => { const x = 0.5 + (i % 3) * 4.15, y = 2.1 + Math.floor(i / 3) * 2.15;
        sl.addShape(P.ShapeType.roundRect, { x, y, w: 3.95, h: 1.95, fill: { color: CARD }, rectRadius: 0.15, line: { color: '2A2A32' } });
        sl.addText(String(v), { x, y: y + 0.15, w: 3.95, h: 1.1, align: 'center', fontFace: FONT, fontSize: 48, bold: true, color: i === 1 ? '2FB36A' : 'FFFFFF' });
        sl.addText(l.toUpperCase(), { x, y: y + 1.25, w: 3.95, h: 0.5, align: 'center', fontFace: FONT, fontSize: 14, bold: true, color: '9A9CA5' }); });
      if (b.place) sl.addText(`Tabellenplatz ${b.place} · ${b.league}`, { x: 0.5, y: 6.55, w: 12.3, h: 0.5, fontFace: FONT, fontSize: 16, color: 'CCCCCC' });
    } else if (s.k === 'results') {
      s.rows.forEach((r, i) => { const x = 0.5 + (i % 2) * 6.2, y = 2.0 + Math.floor(i / 2) * 1.5, c = r.res === 'w' ? '2FB36A' : r.res === 'd' ? '9A9CA5' : RED;
        sl.addShape(P.ShapeType.rect, { x, y, w: 6.0, h: 1.2, fill: { color: CARD } }); sl.addShape(P.ShapeType.rect, { x, y, w: 0.1, h: 1.2, fill: { color: c } });
        sl.addText(r.date, { x: x + 0.25, y: y + 0.05, w: 5.6, h: 0.35, fontFace: FONT, fontSize: 12, color: '9A9CA5' });
        sl.addText(r.line, { x: x + 0.25, y: y + 0.38, w: 5.6, h: 0.58, fontFace: FONT, fontSize: 16, fit: 'shrink', bold: true, color: 'FFFFFF' }); });
    } else if (s.k === 'photos') {
      const n = s.photos.length, cells = n === 1 ? [[0.5, 2.0, 12.33, 5.1]] : n === 2 ? [[0.5, 2.0, 6.07, 5.1], [6.77, 2.0, 6.07, 5.1]] : [[0.5, 2.0, 6.07, 2.45], [6.77, 2.0, 6.07, 2.45], [0.5, 4.6, 6.07, 2.45], [6.77, 4.6, 6.07, 2.45]];
      for (let i = 0; i < n; i++) { const a = s.photos[i], url = await S.albumUrl(a).catch(() => null); if (!url) continue; const [x, y, w, h] = cells[i];
        sl.addImage({ data: img(await toData(url)), x, y, w, h, sizing: { type: 'cover', w, h } });
        if (a.caption) sl.addText(a.caption, { x, y: y + h - 0.45, w, h: 0.45, fontFace: FONT, fontSize: 12, color: 'FFFFFF', fill: { color: '000000', transparency: 40 } }); }
    } else {
      const unit = s.unit; s.rows.forEach((r, i) => { const y = 2.0 + i * 0.95;
        sl.addShape(P.ShapeType.roundRect, { x: 0.5, y, w: 12.33, h: 0.8, fill: { color: i === 0 ? RED : CARD }, rectRadius: 0.1 });
        sl.addText(String(i + 1), { x: 0.7, y, w: 0.6, h: 0.8, fontFace: FONT, fontSize: 22, bold: true, color: 'FFFFFF' });
        sl.addText(r.name, { x: 1.4, y, w: 8, h: 0.8, fontFace: FONT, fontSize: 22, bold: true, color: 'FFFFFF' });
        sl.addText(`${r.val} ${unit}`, { x: 9.3, y, w: 3.3, h: 0.8, align: 'right', fontFace: FONT, fontSize: 20, bold: true, color: i === 0 ? 'FFFFFF' : 'F2C14E' }); });
    }
  }
  return P.write({ outputType: 'blob' });
}

// Düello progress: XP and levels, the look you unlock (shoes, headbands, balls, goal effects), the career ladder
// against the computer (Kreisklasse → Bundesliga, invented opponents) and a market value. Stat points from the
// career only count in career matches; online and tournament matches use the look only (everyone equally strong).

export const level = xp => Math.floor((Math.sqrt(1 + 8 * Math.max(0, xp) / 100) - 1) / 2) + 1; // 100, 300, 600, 1000 …
export const xpAt = lv => 100 * (lv - 1) * lv / 2;

// XP for one match. diff: 0 easy … 2 hard (career passes its own strength)
export function xpGain({ won, draw, goals, diff = 1, career = false }) {
  const k = 0.6 + diff * 0.45;
  return Math.round((15 + goals * 5 + (won ? (career ? 70 : 40) : draw ? 15 : 0)) * k);
}

// the look; unlocked by level. Colours only — nothing here changes the game
const IMG = (k, n) => `assets/duel/${k}-${n}.webp`;
export const GEAR = {
  shoe: [{ id: 'club', lv: 1, img: IMG('shoe', 1), tint: true }, { id: 'black', lv: 2, c: '#16161a', img: IMG('shoe', 2) }, { id: 'gold', lv: 3, c: '#F2C14E', img: IMG('shoe', 3) }, { id: 'neon', lv: 5, c: '#39FF14', img: IMG('shoe', 4) },
    { id: 'fire', lv: 7, c: '#ff5a1a', img: IMG('shoe', 5) }, { id: 'ice', lv: 9, c: '#8fe3ff', img: IMG('shoe', 6) }, { id: 'rainbow', lv: 12, g: ['#ff3b3b', '#ffd23f', '#39d353', '#3b8bff', '#b44bff'], img: IMG('shoe', 7) }, { id: 'diamond', lv: 15, c: '#dff8ff', img: IMG('shoe', 8) },
    // the funny ones, for the patient
    { id: 'heel', lv: 16, c: '#d8202a', img: IMG('shoe', 9) }, { id: 'slipper', lv: 17, c: '#5b8fd6', img: IMG('shoe', 10) }, { id: 'clown', lv: 19, c: '#e0352b', img: IMG('shoe', 11) },
    { id: 'rainboot', lv: 21, c: '#f2c81e', img: IMG('shoe', 12) }, { id: 'roller', lv: 23, c: '#f0a8c8', img: IMG('shoe', 13) }, { id: 'bunny', lv: 25, c: '#f6dde6', img: IMG('shoe', 14) }],
  band: [{ id: 'club', lv: 1, img: IMG('band', 1), tint: true }, { id: 'white', lv: 2, c: '#f4f4f4', img: IMG('band', 2) }, { id: 'black', lv: 4, c: '#16161a', img: IMG('band', 3) }, { id: 'gold', lv: 6, c: '#F2C14E', img: IMG('band', 4) }, { id: 'pink', lv: 8, c: '#ff3fa4', img: IMG('band', 5) }, { id: 'rainbow', lv: 11, g: ['#ff3b3b', '#ffd23f', '#39d353', '#3b8bff', '#b44bff'], img: IMG('band', 6) },
    { id: 'biker', lv: 16, c: '#16161a', img: IMG('band', 7), hat: true }, { id: 'pirate', lv: 18, c: '#d8202a', img: IMG('band', 8), hat: true }, { id: 'chef', lv: 19, c: '#f4f4f4', img: IMG('band', 12), hat: true },
    { id: 'viking', lv: 21, c: '#8a8f98', img: IMG('band', 10), hat: true }, { id: 'alien', lv: 23, c: '#7be04a', img: IMG('band', 11), hat: true }, { id: 'crown', lv: 25, c: '#F2C14E', img: IMG('band', 9), hat: true }],
  ball: [{ id: 'classic', lv: 1, c: '#ffffff', p: '#16161a', img: IMG('ball', 1) }, { id: 'retro', lv: 4, c: '#c98b4f', p: '#5a3414', img: IMG('ball', 2) }, { id: 'neon', lv: 7, c: '#e8ff3a', p: '#16161a', img: IMG('ball', 3) }, { id: 'gold', lv: 10, c: '#F2C14E', p: '#7a5a00', img: IMG('ball', 4) }, { id: 'fire', lv: 13, c: '#ff7a1a', p: '#8a1000', img: IMG('ball', 5) },
    { id: 'melon', lv: 16, c: '#3a9a3a', p: '#1d5a1d', img: IMG('ball', 6) }, { id: 'basket', lv: 17, c: '#e0782a', p: '#3a1a0a', img: IMG('ball', 7) }, { id: 'beach', lv: 19, c: '#ffffff', p: '#e0352b', img: IMG('ball', 8) },
    { id: 'pizza', lv: 21, c: '#f2b04a', p: '#b0302a', img: IMG('ball', 10) }, { id: 'tennis', lv: 22, c: '#d8f04a', p: '#ffffff', img: IMG('ball', 11) }, { id: 'disco', lv: 24, c: '#cfd6de', p: '#8a96a4', img: IMG('ball', 9) }],
  fx: [{ id: 'confetti', lv: 1, e: '🎉' }, { id: 'fireworks', lv: 4, e: '🎆' }, { id: 'lightning', lv: 8, e: '⚡' }, { id: 'stars', lv: 12, e: '⭐' }],
};
export const GEAR_FILES = Object.values(GEAR).flat().filter(g => g.img).map(g => g.img);
export const gearOf = (prof, kind) => { const lv = level(prof.xp), list = GEAR[kind]; const g = list.find(x => x.id === prof.gear?.[kind]); return g && g.lv <= lv ? g : list[0]; };

// career: 10 leagues × 3 invented opponents; strength grows on the way up
export const LEAGUES = ['Kreisklasse', 'Kreisliga', 'Bezirksliga', 'Landesliga', 'Verbandsliga', 'Oberliga', 'Regionalliga', '3. Liga', '2. Bundesliga', 'Bundesliga'];
const OPP = [['SV Wiesenbrunn', 'FC Haselgrund', 'TSV Kleinmoor'], ['SpVgg Eichenstedt', 'SC Mühlengrund', 'FV Rotensteig'], ['TuS Grünwalde', 'VfR Steinhain', 'SG Lindenbrunn'],
  ['FC Hochtannen', 'SV Birkenhöhe', 'TSG Sonnenfelden'], ['FC Adlershain', 'VfB Kronenfels', 'SV Eschenmoor'], ['Union Nordhafen', 'FC Wolkenhain', 'SC Silberbrunn'],
  ['SV Sturmhausen', 'FC Donnerstein', 'TSV Mondtal'], ['1. FC Nebelfurt', 'SG Eisenhain', 'FC Goldbrunn'], ['Borussia Tannenfels', 'FC Sternhafen', 'VfL Falkenmoor'],
  ['FC Sonnenau', 'Eintracht Drachenmoor', 'SV Königstal']];
const KIT = ['#1F6FEB', '#2E9E44', '#7A3FD1', '#E08A00', '#0FA3A3', '#D33F8C', '#5B6577', '#B8861B', '#0B4FB3', '#111111'];
export const MAX_PTS = 10;
export function opponent(prof) {
  const lg = Math.min(prof.lg, LEAGUES.length - 1), op = Math.min(prof.op, 2), i = lg * 3 + op;
  // strength grows slowly at first and in the middle leagues, faster near the top; after losses in a row the same
  // opponent gets a little easier (–0.15 per loss, at most –0.45) so nobody stays stuck
  const ease = Math.min(3, prof.lost || 0) * 0.15;
  return { name: OPP[lg][op], league: LEAGUES[lg], lg, op, charN: (i * 5) % 12 + 1, lv: Math.max(0.1, 0.2 + Math.pow(i / 29, 1.4) * 1.9 - ease), ease, mods: { speed: 1 + lg * 0.012, kick: 1 + lg * 0.018, jump: 1 + lg * 0.008 },
    kit: { main: KIT[(i * 7) % KIT.length], alt: '#F2C14E', shoe: KIT[(i * 7) % KIT.length], shoeImg: `assets/duel/shoe-${[2, 2, 4, 2, 3, 6, 2, 5, 7, 8][lg]}.webp`, skin: ['#C98B5E', '#E9B98F', '#8D5A3B', '#F1C9A5'][i % 4], hair: ['#111', '#5a3a1a', '#c9a04f', '#2b1d14'][i % 4] } };
}
export const statMods = pts => ({ kick: 1 + 0.035 * (pts.shot || 0), speed: 1 + 0.025 * (pts.speed || 0), jump: 1 + 0.025 * (pts.jump || 0) });
// after a career match: returns { promoted, champion } and updates prof in place
export function careerResult(prof, won) {
  if (!won) { prof.lost = (prof.lost || 0) + 1; return {}; }
  prof.lost = 0;
  prof.free = (prof.free || 0) + 1;
  if (prof.lg >= LEAGUES.length - 1 && prof.op >= 2) { prof.champ = (prof.champ || 0) + 1; prof.op = 0; return { champion: true }; }
  prof.op++;
  if (prof.op > 2) { prof.op = 0; prof.lg++; prof.free++; return { promoted: true }; }
  return {};
}
// market value in euros: level, career height, stat points, wins
export function marketValue(prof) {
  const pts = (prof.pts.shot || 0) + (prof.pts.speed || 0) + (prof.pts.jump || 0);
  const v = 10000 + prof.xp * 30 + prof.lg * prof.lg * 28000 + (prof.champ || 0) * 400000 + pts * 12000 + (prof.wins || 0) * 1500;
  return Math.round(v / 5000) * 5000;
}
export const money = (v, locale) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', notation: v >= 1e6 ? 'compact' : 'standard', maximumFractionDigits: v >= 1e6 ? 1 : 0 }).format(v);

// the 12 drawn characters (assets/duel/char-N-{n,a,h}.webp: normal, angry, happy)
export const CHARS = 12;
export const charOf = n => ({ n: `assets/duel/char-${n}-n.webp`, a: `assets/duel/char-${n}-a.webp`, h: `assets/duel/char-${n}-h.webp` });

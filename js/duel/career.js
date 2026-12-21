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
    { id: 'fire', lv: 7, c: '#ff5a1a', img: IMG('shoe', 5) }, { id: 'ice', lv: 9, c: '#8fe3ff', img: IMG('shoe', 6) }, { id: 'rainbow', lv: 12, g: ['#ff3b3b', '#ffd23f', '#39d353', '#3b8bff', '#b44bff'], img: IMG('shoe', 7) }, { id: 'diamond', lv: 15, c: '#dff8ff', img: IMG('shoe', 8) }],
  band: [{ id: 'club', lv: 1, img: IMG('band', 1), tint: true }, { id: 'white', lv: 2, c: '#f4f4f4', img: IMG('band', 2) }, { id: 'black', lv: 4, c: '#16161a', img: IMG('band', 3) }, { id: 'gold', lv: 6, c: '#F2C14E', img: IMG('band', 4) }, { id: 'pink', lv: 8, c: '#ff3fa4', img: IMG('band', 5) }, { id: 'rainbow', lv: 11, g: ['#ff3b3b', '#ffd23f', '#39d353', '#3b8bff', '#b44bff'], img: IMG('band', 6) }],
  ball: [{ id: 'classic', lv: 1, c: '#ffffff', p: '#16161a', img: IMG('ball', 1) }, { id: 'retro', lv: 4, c: '#c98b4f', p: '#5a3414', img: IMG('ball', 2) }, { id: 'neon', lv: 7, c: '#e8ff3a', p: '#16161a', img: IMG('ball', 3) }, { id: 'gold', lv: 10, c: '#F2C14E', p: '#7a5a00', img: IMG('ball', 4) }, { id: 'fire', lv: 13, c: '#ff7a1a', p: '#8a1000', img: IMG('ball', 5) }],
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
  return { name: OPP[lg][op], league: LEAGUES[lg], lg, op, lv: 0.2 + i / 29 * 2.05, mods: { speed: 1 + lg * 0.012, kick: 1 + lg * 0.018, jump: 1 + lg * 0.008 },
    kit: { main: KIT[(i * 7) % KIT.length], alt: '#F2C14E', shoe: KIT[(i * 7) % KIT.length], shoeImg: `assets/duel/shoe-${[2, 2, 4, 2, 3, 6, 2, 5, 7, 8][lg]}.webp`, skin: ['#C98B5E', '#E9B98F', '#8D5A3B', '#F1C9A5'][i % 4], hair: ['#111', '#5a3a1a', '#c9a04f', '#2b1d14'][i % 4] } };
}
export const statMods = pts => ({ kick: 1 + 0.035 * (pts.shot || 0), speed: 1 + 0.025 * (pts.speed || 0), jump: 1 + 0.025 * (pts.jump || 0) });
// after a career match: returns { promoted, champion } and updates prof in place
export function careerResult(prof, won) {
  if (!won) return {};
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

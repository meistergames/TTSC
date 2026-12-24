import { CLUB } from './club.js';
import * as DK from './deck.js';
import { NEWS } from './news.js';
import { level as duelLevel, xpAt as duelXpAt, marketValue, money, LEAGUES as DUEL_LEAGUES } from './duel/career.js';
import { t, T, setLang, getLang, locale, LANGS, TAGS, FB_TAGS, REASONS } from './i18n.js';
import * as S from './store.js';

const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
// league table (data/league.json, taken from fussball.de)
let STATIC_LEAGUE = null; // fallback until the daily import has stored the table
fetch('data/league.json').then(r => r.json()).then(j => { STATIC_LEAGUE = j; if (document.querySelector('.view')) render(); }).catch(() => {});
let installEvt = null; // the browser's install offer (Android/desktop Chrome), shown on the home screen

// The club's own games (each is its own app on GitHub Pages).
const GAMES = [
  { name: 'FootWare', url: 'https://meistergames.github.io/FootWare/', icon: 'ball', c: '#16834A',
    desc: { tr: 'Futbol bilgi oyunu: transfer yolu, kim bu, ortak kulüp', de: 'Fußball-Quiz: Transferweg, Wer ist das, gemeinsamer Verein', en: 'Football quiz: transfer path, who is it, shared club', fr: 'Quiz foot : parcours de transferts, qui est-ce, club commun' } },
  { name: 'Pusula', url: 'https://meistergames.github.io/Pusula/', img: 'assets/games/pusula.png',
    desc: { tr: 'Bil ve fethet: bilgi ve strateji', de: 'Wissen und erobern: Quiz und Strategie', en: 'Know and conquer: trivia and strategy', fr: 'Savoir et conquérir : quiz et stratégie' } },
  { name: 'Sancak', url: 'https://meistergames.github.io/sancak/', img: 'assets/games/sancak.png',
    desc: { tr: 'Avrupa haritasında sıra tabanlı strateji', de: 'Rundenstrategie auf der Europakarte', en: 'Turn-based strategy on the map of Europe', fr: "Stratégie au tour par tour sur la carte de l'Europe" } },
  { name: 'Petek Ustası', url: 'https://meistergames.github.io/puzzle-game/', img: 'assets/games/petek.png',
    desc: { tr: 'Arılarla renkli petek bulmacası', de: 'Waben-Farbpuzzle mit Bienen', en: 'Hexagon colour puzzle with bees', fr: 'Puzzle de couleurs en alvéoles avec des abeilles' } },
];
// Football-intelligence games: they live in games/… inside this app, open in an overlay and report
// each finished game with a window message (stored by S.addGameResult, seen by the player and coaches).
const IQ = [
  { id: 'omuz', path: 'games/omuz/index.html', get name() { return t('gn_omuz'); }, sk: 'sk_scan', c: '#C98A0B', icon: 'M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5 21c.5-4.5 3.2-7 7-7s6.5 2.5 7 7M4 9.5C2.8 8 2.8 6 4 4.5M20 9.5c1.2-1.5 1.2-3.5 0-5' },
  { id: 'sonkare', path: 'games/son-kare/index.html', get name() { return t('gn_sonkare'); }, sk: 'sk_antic', c: '#23408E', icon: 'M4 5h16v14H4zM9 5v14M15 5v14M4 12h16M7 8.5h.01M18 15.5h.01' },
  { id: 'kornokta', path: 'games/kor-nokta/index.html', get name() { return t('gn_kornokta'); }, sk: 'sk_offball', c: '#0E6E86', icon: 'M12 4L4 18h16zM12 10v4M12 16.5h.01' },
  { id: 'taktik-karar', path: 'games/taktik/index.html', get name() { return t('gn_taktik'); }, sk: 'sk_decide', c: '#0F6B54', icon: 'M4 4h16v16H4zM4 12h16M12 4v16M8 8l2 2M16 14l-2 2' },
];
// Public club links (website, Instagram, fan shop).
const CLUB_LINKS = [
  { k: 'club_web', url: CLUB.links.website, label: CLUB.links.website.replace(/^https:\/\/|\/$/g, ''), icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z', c: '#C8102E' },
  { k: 'club_insta', url: CLUB.links.instagram, label: '@' + CLUB.links.instagram.split('/').filter(Boolean).pop(), icon: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17.5 6.5h.01', c: '#D62976' },
  { k: 'club_fussball', url: CLUB.links.fussball, label: 'fussball.de', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5l4 3-1.5 4.8h-5L8 10.5z', c: '#16834A' },
  { k: 'club_shop', url: CLUB.links.shop, label: CLUB.links.shop.replace(/^https:\/\/|\/$/g, ''), icon: 'M6 7h12l-1 13H7zM9 7a3 3 0 0 1 6 0', c: '#17181C' },
];

// Module tiles on the home screen. Which ones a person sees comes from S.can().
const ICONS = {
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3',
  msg: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  stats: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  games: 'M6 9h12a3 3 0 0 1 3 3v3a3 3 0 0 1-5.2 2L14 15h-4l-1.8 2A3 3 0 0 1 3 15v-3a3 3 0 0 1 3-3zM8 11v3M6.5 12.5h3M15.5 12h.01M17.5 14h.01',
  players: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
  members: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.6M18 14.8c1.8.7 3 2.4 3.5 5.2',
  building: 'M3 21h18M5 21V10l7-6 7 6v11M10 21v-6h4v6',
  tasks: 'M9 4h6v3H9zM7 5.5H5V21h14V5.5h-2M8.5 12l2 2 4-4M8.5 17.5h7',
  tips: 'M4 6h16v12H4zM12 6v12M4 12h3M17 12h3M9.5 9.5l1 1M14.5 13.5l-1 1M8 3v3M16 3v3',
  album: 'M3 7h4l2-2h6l2 2h4v12H3zM12 10.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  deck: 'M3 4h18v12H3zM12 16v4M8 20h8M7 12l3-3 2 2 4-4',
  share: 'M4 5h16v14H4zM4 15l4.5-4.5 3.5 3.5 2.5-2.5L20 17M15.5 8.5h.01',
  club: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM12 7l1.2 2.5 2.8.3-2 1.9.5 2.8L12 13.2 9.5 14.5l.5-2.8-2-1.9 2.8-.3z',
};
const MODS = [
  { k: 'cal', c: '#C8102E' }, { k: 'msg', c: '#1F6FEB' }, { k: 'tasks', c: '#C8102E' }, { k: 'stats', c: '#16834A' }, { k: 'tips', c: '#C8102E' }, { k: 'share', c: '#7E0718' }, { k: 'album', c: '#B8861B' }, { k: 'games', c: '#E08A00' }, { k: 'club', c: '#9E0B23' },
  { k: 'deck', c: '#C8102E', staff: true }, { k: 'players', c: '#17181C', staff: true }, { k: 'members', c: '#6A3FB5', staff: true }, { k: 'building', c: '#8A5A2B', staff: true },
];
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// Small line icons used inside text and buttons (instead of emoji, so every phone shows the same thing).
const IC = {
  ball: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5l4 3-1.5 4.8h-5L8 10.5zM12 3v4.5M16 10.5l4.3-1.4M14.5 15.3l2.7 3.8M9.5 15.3l-2.7 3.8M8 10.5L3.7 9.1',
  cone: 'M12 3l5.5 15h-11zM4 21h16M9.6 11h4.8M8.4 14.5h7.2',
  flag: 'M5 21V4M5 4h12l-2.5 4L17 12H5',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  cam: 'M4 8h3.5l2-3h5l2 3H20v11H4zM12 10.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20.5h4',
  img: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 8.5h.01',
  print: 'M7 9V4h10v5M6 17H4v-8h16v8h-2M7 13h10v7H7z',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  warn: 'M12 4L3 20h18zM12 10v4M12 17h.01',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',
  down: 'M12 4v11M8 11l4 4 4-4M5 19h14',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  medal: 'M8 3l2.5 6M16 3l-2.5 6M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z',
};
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

// ---------- helpers ----------
const fmtDate = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00:00').toLocaleDateString(locale(), opts);
const fmtTime = iso => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
function relDay(iso) {
  const d = Math.round((new Date(iso + 'T12:00:00') - new Date(S.TODAY() + 'T12:00:00')) / 864e5);
  return d === 0 ? t('today') : d === 1 ? t('tomorrow') : d > 1 && d < 8 ? t('days_left', { n: d }) : '';
}
const initials = n => n.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();
const avatar = (u, cls = '') => { if (!u) return ''; const src = u.id && S.avatarSrc(u.id);
  return src ? `<span class="av ${cls} av-${u.role} has-img" style="background-image:url('${src}')"></span>` : `<span class="av ${cls} av-${u.role}">${S.isPlaying(u) && u.num ? u.num : initials(u.name)}</span>`; };
const evTitle = e => e.type === 'match' ? `${e.home ? 'TTSC' : esc(e.opponent)} – ${e.home ? esc(e.opponent) : 'TTSC'}` : e.type === 'event' ? esc(e.title) : t('training');
const evIcon = e => ic({ match: 'ball', training: 'cone', event: 'flag' }[e.type]);
const evType = e => e.type === 'match' ? t('match') + ' · ' + t(e.home ? 'home' : 'away') : e.type === 'event' ? t('club_event') : t('training');
const chip = (k, on, attr) => `<button type="button" class="chip ${on ? 'on' : ''}" ${attr}>${esc(t(k))}</button>`;
const availBadge = id => { const a = S.availability(id).s; return a === 'fit' ? '' : `<span class="badge b-${a}">${t('avail_' + a)}</span>`; };
const seg = (act, cur, items) => `<div class="seg">${items.map(([v, l]) => `<button class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
const tabsNav = (base, cur, items) => `<div class="seg">${items.map(([v, l, n]) => `<a href="#/${base}/${v}" class="${cur === v ? 'on' : ''}">${l}${n ? ` <i class="nb">${n}</i>` : ''}</a>`).join('')}</div>`;
const resultBadge = e => {
  if (!e.result) return '';
  const { us, them } = e.result, k = us > them ? 'w' : us === them ? 'd' : 'l';
  return `<span class="res res-${k}">${e.home ? us + ':' + them : them + ':' + us}</span>`;
};
const empty = () => `<div class="row muted">${t('no_items')}</div>`;
function toast(msg) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
  document.body.appendChild(el); setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 1800);
}

// ---------- bottom sheet ----------
function sheet(html, onMount) {
  closeSheet();
  const wrap = document.createElement('div'); wrap.className = 'sheet-wrap'; wrap.id = 'sheet';
  wrap.innerHTML = `<div class="sheet-bg" data-act="close-sheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="sheet-top"><div class="grab"></div><button class="sheet-x" data-act="close-sheet" aria-label="${t('close')}">✕</button></div>${html}</div>`;
  document.body.appendChild(wrap); requestAnimationFrame(() => wrap.classList.add('open'));
  onMount && onMount($('.sheet', wrap));
}
function closeSheet() { const s = $('#sheet'); if (s) s.remove(); }
const chosen = (el, sel) => [...el.querySelectorAll(sel + ' .chip.on')].map(b => b.dataset.v);
const btns = id => `<div class="sheet-btns"><button class="btn" data-act="close-sheet">${t('cancel')}</button><button class="btn primary" id="${id}">${t('save')}</button></div>`;

// ---------- badges on the tiles ----------
function badges(u) {
  const b = {};
  b.msg = S.channels(u).reduce((n, ch) => n + S.unreadChat(u, ch), 0) + (S.seesNotes(u) ? S.unreadNotes(u).length : 0);
  if (S.isPlaying(u)) b.cal = S.upcoming().filter(e => relDay(e.date) && !S.rsvp(e.id, u.id)).length;
  if (S.can(u, 'players')) b.players = S.coachAlerts().filter(a => a.level === 'warn').length;
  if (S.isPlaying(u)) b.tasks = S.openTasks(u).length;
  b.tips = S.tipMatches().filter(e => S.tipOpen(e) && !S.myTip(e.id) && relDay(e.date) !== null && e.date <= addDaysIso(7)).length;
  if (S.can(u, 'building')) b.building = S.repairs().filter(r => r.status === 'open').length;
  if (S.can(u, 'members')) b.members = S.memberSummary().open + (S.isAdmin(u) ? S.pendingUsers().length : 0);
  return b;
}

// ---------- router ----------
const routes = { import: viewImport, '': viewHome, cal: viewCal, ev: viewEvent, msg: viewMsg, stats: viewStats, p: viewPlayer, games: viewGames, club: viewClub, players: viewPlayers, members: viewMembers, building: viewBuilding, me: viewMe, tasks: viewTasks, task: viewTask, tips: viewTips, share: viewShare, gfx: viewGfx, story: viewStory, 'story-new': viewStoryNew, slides: viewSlides, album: viewAlbum, deck: viewDeck, ideas: viewIdeas };
const MOD_OF = { import: 'members', cal: 'cal', ev: 'cal', msg: 'msg', stats: 'stats', p: 'stats', games: 'games', club: 'club', players: 'players', members: 'members', building: 'building', tasks: 'tasks', task: 'tasks', tips: 'tips', share: 'share', gfx: 'share', album: 'album', deck: 'deck' };
// The back arrow goes one level up, not to the previous screen: a match → calendar,
// a player → player tracking (staff) or player stats, any module (and its tabs) → home.
function parentOf({ r }, u) {
  if (r === 'ev') return 'cal';
  if (r === 'task') return 'tasks';
  if (r === 'gfx') return 'share';
  if (r === 'story' || r === 'story-new' || r === 'slides') return '';
  if (r === 'p') return S.can(u, 'players') ? 'players' : 'stats/players';
  return '';
}
function parse() { if (/access_token=|error_description=/.test(location.hash)) return { r: '' }; const [r, id] = location.hash.replace(/^#\/?/, '').split('/'); return { r: r || '', id }; }

let lastRoute = null;
export function render() {
  const u = S.me();
  setLang(u ? u.lang : (localStorage.getItem('ttsc-lang') || 'tr'));
  // an import link opened before signing in: keep it for after the login
  if (!u && location.hash.startsWith('#/import/')) { try { sessionStorage.setItem('ttsc-import', location.hash); } catch (e) { /* ignore */ } }
  if (u && u.role !== 'pending') { let k = null; try { k = sessionStorage.getItem('ttsc-import'); sessionStorage.removeItem('ttsc-import'); } catch (e) { /* ignore */ } if (k) { location.hash = k; return; } }
  if (!u || u.role === 'pending') {
    // keep what is being typed on the login screen when a refresh re-renders it
    const keepEm = $('#lem')?.value, keepCode = $('#lco')?.value;
    app.className = ''; lastRoute = null;
    app.innerHTML = S.isDemo() ? viewDemoLogin() : S.signedIn() ? viewWaiting(u) : viewLogin();
    if (keepEm && $('#lem')) $('#lem').value = keepEm;
    if (keepCode && $('#lco')) $('#lco').value = keepCode;
    return;
  }
  const { r, id } = parse();
  const route = r + '/' + (id || '');
  if (route === lastRoute && $('[data-keep]')) return;
  const draft = $('.composer #cm')?.value || '', focused = document.activeElement?.id === 'cm';
  const sy = window.scrollY, chatList = $('.chat-list'), atBottom = !chatList || window.innerHeight + window.scrollY >= document.body.scrollHeight - 80;
  const mod = MOD_OF[r];
  const view = routes[r] || viewHome;
  const body = mod && !S.can(u, mod) ? `<div class="card empty locked">${ic('lock')} ${t('no_access')}</div>` : view(id, u);
  const title = r === '' ? t('appName') : r === 'me' ? t('mod_me') : r === 'ideas' ? t(S.isAdmin(u) ? 'ib_inbox' : 'ib_mine') : r === 'story-new' || r === 'story' ? t('story_new') : r === 'slides' ? t('slides_manage') : t('mod_' + mod);
  app.className = r === 'msg' && id !== 'notes' && S.can(u, 'msg') ? 'chat-mode' : '';
  app.innerHTML = `
    <header class="top">
      ${r === '' ? `<a href="#/" class="brand"><img src="${CLUB.crest}" alt="" width="34" height="35"><div><span>${t('appName')}</span><small><i></i>${esc((S.league() || STATIC_LEAGUE)?.league || CLUB.league)}</small></div></a>`
        : `<button class="back-btn" data-act="back" aria-label="${t('back')}">‹</button><span class="top-t">${esc(title)}</span>`}
      <a class="me-chip" href="#/me">${avatar(u, 'sm')}<span>${esc(u.name.split(' ')[0])}</span></a>
    </header>
    <main class="view ${route === lastRoute ? '' : 'enter'}">${body}</main>${r === 'story' || r === 'story-new' ? '' : navBar(u, r)}${showTour() ? tourHTML(u) : ''}`;
  const same = route === lastRoute; lastRoute = route;
  if (app.className === 'chat-mode') {
    const c = $('.composer #cm'); if (c && same) { c.value = draft; if (focused) c.focus(); }
    if (!same || atBottom) window.scrollTo(0, document.body.scrollHeight); else window.scrollTo(0, sy);
  } else window.scrollTo(0, same ? sy : 0);
}

// ---------- login ----------
let loginStep = 'email', loginEmail = '', loginBusy = false;
const langRow = () => `<div class="lang-row">${Object.entries(LANGS).map(([k, v]) => `<button class="chip ${getLang() === k ? 'on' : ''}" data-act="login-lang" data-v="${k}">${v}</button>`).join('')}</div>`;
const loginHead = () => `<header class="login-head"><img src="assets/logo.png" alt="TTSC Buchen" class="login-logo" width="104" height="108"><h1>${t('appName')}</h1><p>${t('tagline')}</p></header>${langRow()}`;
function viewLogin() {
  const box = loginStep === 'email'
    ? `<form class="card login-box" data-form="login-email">
        <label class="fld"><span>${t('login_email')}</span><input type="email" id="lem" required autocomplete="email" inputmode="email" placeholder="name@example.com" value="${esc(loginEmail)}"></label>
        <button class="btn primary block" ${loginBusy ? 'disabled' : ''}>${loginBusy ? '…' : t('login_send')}</button><small>${t('login_once')}</small></form>`
    : `<form class="card login-box" data-form="login-code">
        <p class="small">${t('login_code_sent', { email: esc(loginEmail) })}</p>
        <label class="fld"><span>${t('login_code')}</span><input id="lco" required inputmode="numeric" autocomplete="one-time-code" maxlength="10" class="code-in" placeholder="123456"></label>
        <button class="btn primary block" ${loginBusy ? 'disabled' : ''}>${loginBusy ? '…' : t('login_verify')}</button>
        <button type="button" class="btn danger-ghost block" data-act="login-restart">${t('login_other_email')}</button></form>`;
  return `<div class="login">${loginHead()}${box}<button class="link-btn" data-act="demo-on">${t('login_try_demo')}</button><a class="link-btn" href="datenschutz.html">${t('privacy')}</a></div>`;
}
function viewWaiting(u) {
  const busy = S.status.loading || !S.data().loaded;
  return `<div class="login">${loginHead()}<section class="card login-box">${busy && !S.status.error
    ? `<p class="center">${t('loading')}</p>`
    : S.status.error ? `<p>${ic('warn')} ${esc(S.status.error)}</p><button class="btn block" data-act="retry">${t('retry')}</button>`
    : !u ? `<p class="center">${t('loading')}</p>`
    : S.pref('intro-' + u.id) ? `<h3>${t('wait_title')}</h3><p class="small">${t('wait_text', { name: esc(u.name) })}</p><button class="btn block" data-act="retry">${t('retry')}</button><button class="link-btn" data-act="intro-edit">${t('wait_edit')}</button>`
    : `<h3>${t('intro_title')}</h3><p class="small">${t('intro_text')}</p>
       <form data-form="intro"><label class="fld"><span>${t('name')}</span><input id="inm" required maxlength="50" autocomplete="name" placeholder="Vorname Nachname"></label>
       <label class="fld"><span>${t('number')} (${t('note_optional').replace(/^[^(]*\(|\)$/g, '')})</span><input id="inu" type="number" inputmode="numeric" min="1" max="99"></label>
       <button class="btn primary block">${t('send')}</button></form>`}
    <button class="btn danger-ghost block" data-act="switch">${t('logout')}</button></section></div>`;
}
function viewDemoLogin() {
  return `<div class="login">${loginHead()}<div class="demo-banner">${t('demo_banner')}</div>
    ${['admin', 'board', 'coach', 'player', 'member'].map(g => `<div class="sec-t">${t('role_' + g)}</div><div class="card list">${S.users().filter(u => u.role === g).map(u => `
      <button class="row" data-act="login" data-id="${u.id}">${avatar(u)}<span class="grow"><b>${esc(u.name)}</b><small>${u.role === 'player' ? t('pos_' + u.pos) : esc(u.title || '')} · ${LANGS[u.lang]}</small></span><span class="chev">›</span></button>`).join('')}</div>`).join('')}
    <button class="btn block" data-act="demo-off">${t('login_back_real')}</button></div>`;
}

// ---------- home ----------
// badges: a round medal with the line icon; the newest earned ones show once on home
const badgeIc = k => k === 'tips' ? svg(ICONS.tips) : ic(k);
function badgeList(uid, mine) {
  const have = new Map(S.badgesOf(uid).map(b => [b.key, b])), list = S.BADGES.filter(b => have.has(b.k) || (mine && (!b.p || S.isPlaying(S.user(uid)))));
  // Düello level and market value, once the person has played
  const dp = S.duelOf(uid), duel = dp.xp > 0 ? `<button type="button" class="card du-prof" data-act="duel"><b>DÜELLO</b><span>${t('du_lvl', { n: duelLevel(dp.xp) })}</span><span>${t('du_mv')} <b>${money(marketValue(dp), locale())}</b></span></button>` : '';
  if (!list.length) return duel;
  return duel + `<div class="sec-t">${t('badges')} · ${have.size}/${list.length}</div><section class="card badges">${list.map(b => `<div class="badge ${have.has(b.k) ? 'got' : ''}" title="${esc(t('bd_' + b.k + '_d'))}"><span class="medal">${badgeIc(b.ic)}</span><b>${t('bd_' + b.k)}</b><small>${t('bd_' + b.k + '_d')}</small></div>`).join('')}</section>`;
}
// season awards: a race during the season, winners once the admin announces them
function awardsView(u) {
  const done = S.awardsAnnounced(), from = S.awardSeason(), season = `${from.slice(0, 4)}/${(+from.slice(2, 4) + 1)}`, info = S.awardsInfo();
  const unit = (a, v) => a.unit === 'min' ? `${v}'` : a.unit === 'x' ? `${v}×` : `${v} ${t('aw_u_' + a.unit)}`;
  const card = a => `<section class="card award ${done && a.top.length ? 'won' : ''}"><span class="medal">${badgeIc(a.ic)}</span><div class="grow"><small>${t('aw_' + a.k)}</small>
    ${a.top.length ? `<b>${a.top.filter(x => x.win).map(x => esc(x.name)).join(' & ')}</b><span class="aw-v">${unit(a, a.top[0].val)}</span>
      ${a.top.filter(x => !x.win).length ? `<div class="aw-rest">${a.top.filter(x => !x.win).map(x => `${esc(x.name)} ${unit(a, x.val)}`).join(' · ')}</div>` : ''}` : `<span class="muted small">${t('aw_none')}</span>`}
    <div class="aw-d">${t('aw_' + a.k + '_d')}</div></div></section>`;
  return `<section class="card aw-head"><b>${done ? t('aw_title_done', { s: season }) : t('aw_title_race', { s: season })}</b><small class="muted">${done ? t('aw_announced', { d: fmtDate(info.at.slice(0, 10)) }) : t('aw_race_hint')}</small></section>
    ${S.seasonAwards(from).map(card).join('')}
    ${S.isAdmin(u) && !done ? `<button class="btn primary block" data-act="aw-announce">${ic('bell')} ${t('aw_announce')}</button>` : ''}`;
}
function viewHome(_, u) {
  S.awardBadges();
  const next = S.upcoming()[0], b = badges(u);
  const today = new Date();
  let html = `<section class="hero"><div class="hero-glow"></div>
      <div class="hero-top"><div><small class="hero-date">${today.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</small>
        <h1 class="hello">${t('hello')}, ${esc(u.name.split(' ')[0])} 👋</h1>${heroLine(u, b)}</div></div>
      ${storyRow(u)}</section>`;
  const slides = homeSlides(u);
  const steps = firstStepsCard(u);
  html += `<div class="home-grid"><div class="home-main">
    <section class="carousel"><div class="car-track">${slides.join('')}</div>
      <div class="car-dots">${slides.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div></section>
    ${S.isAdmin(u) ? `<a class="car-admin" href="#/slides">${ic('pen')} ${t('slides_manage')}</a>` : ''}
    ${steps}${upNext(u)}
  </div><div class="home-side">`;
  if (S.isAdmin(u) && S.pendingUsers().length) html += `<a class="card notice" href="#/members"><span class="dot"></span><b>${t('pending_n', { n: S.pendingUsers().length })}</b><span class="chev">›</span></a>`;
  if (S.isPlaying(u)) {
    const a = S.availability(u.id).s;
    html += `<section class="card avail"><div class="card-h">${t('avail_title')}</div>
      <div class="seg">${['fit', 'limited', 'injured'].map(s => `<button class="${a === s ? 'on s-' + s : ''}" data-act="avail" data-v="${s}">${t('avail_' + s)}</button>`).join('')}</div></section>`;
    S.pendingSelf(u.id).slice(0, 1).forEach(e => { html += `<button class="card notice ghost" data-act="self" data-eid="${e.id}"><span class="notice-ic">${ic('pen')}</span><span class="grow"><b>${t('to_assess')}</b><small>${evIcon(e)} ${evTitle(e)} · ${fmtDate(e.date)}</small></span><span class="chev">›</span></button>`; });
  }
  html += (steps ? '' : installCard() + pushCard(true)) + `</div></div>`;
  setTimeout(initCarousel);
  return html;
}

// ---------- bottom bar and the menu that opens from the right ----------
// bar: home, three main modules the person may use, menu; the menu holds every module (staff ones apart)
const NAV_ICONS = { home: 'M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5', menu: 'M4 7h16M4 12h16M4 17h10' };
function modTile(u, m, b) {
  return `<a class="tile-m ${m.staff ? 'staff' : ''}" href="#/${m.k}" style="--c:${m.c || 'var(--red)'}"><span class="ti">${svg(ICONS[m.k])}</span><span class="tl">${t('mod_' + m.k)}</span>${b[m.k] ? `<i class="tb">${b[m.k]}</i>` : ''}</a>`;
}
function navBar(u, r) {
  const b = badges(u), mods = MODS.filter(m => S.can(u, m.k)), main = ['cal', 'msg', 'stats', 'tips', 'games', 'share'].filter(k => S.can(u, k)).slice(0, 3);
  const cur = MOD_OF[r] || r, rest = Object.entries(b).filter(([k]) => !main.includes(k)).reduce((n, [, v]) => n + (+v || 0), 0);
  const item = (k, href, label, icon, n) => `<a class="${cur === k ? 'on' : ''}" href="${href}">${svg(icon)}<span>${label}</span>${n ? `<i class="tb">${n}</i>` : ''}</a>`;
  return `<nav class="tabbar">${item('', '#/', t('nav_home'), NAV_ICONS.home)}${main.map(k => item(k, '#/' + k, t('mod_' + k), ICONS[k], b[k])).join('')}
      <button type="button" data-act="menu">${svg(NAV_ICONS.menu)}<span>${t('nav_menu')}</span>${rest ? `<i class="tb">${rest}</i>` : ''}</button></nav>
    <div class="drawer" id="drawer"><div class="dr-shade" data-act="menu-close"></div><aside class="dr-panel">
      <div class="dr-head"><a href="#/me" class="dr-me">${avatar(u)}<span><b>${esc(u.name)}</b><small>${t('role_' + u.role)}</small></span></a><button class="dr-x" data-act="menu-close" aria-label="${t('close')}">×</button></div>
      <div class="dr-sec">${t('home_modules')}</div><div class="grid mods dr-grid">${mods.filter(m => !m.staff).map(m => modTile(u, m, b)).join('')}</div>
      ${mods.some(m => m.staff) ? `<div class="dr-sec">${t('nav_admin')}</div><div class="grid mods dr-grid">${mods.filter(m => m.staff).map(m => modTile(u, m, b)).join('')}</div>` : ''}
      <a class="dr-link" href="#/me">${ic('pen')} ${t('mod_me')}</a>
      <a class="dr-link" href="#/ideas">${ic('bulb')} ${t(S.isAdmin(u) ? 'ib_inbox' : 'ib_send')}${S.isAdmin(u) && S.ideasList().filter(f => !f.done).length ? ` <i class="tb">${S.ideasList().filter(f => !f.done).length}</i>` : ''}</a></aside></div>`;
}

// ---------- home slides: the app's own content plus the admin's slides (fanshop, press, news) ----------
const daysTo = d => Math.round((new Date(d + 'T12:00:00') - new Date(S.TODAY() + 'T12:00:00')) / 864e5);
const whenTxt = d => { const n = daysTo(d); return n === 0 ? t('sl_today') : n === 1 ? t('sl_tomorrow') : t('sl_in_days', { n }); };
const oppBadge = name => `<span class="sl-opp">${esc(initials(name))}</span>`;
const crestImg = '<img class="sl-crest" src="assets/logo.png" alt="" width="58" height="60">';
const newsSeen = () => (S.pref('news-seen') || '').split(',').filter(Boolean);
function newsFor(u) {
  const seen = newsSeen(), cut = new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10);
  return NEWS.filter(n => n.date >= cut && !seen.includes(n.id) && (!n.who || n.who(u, S)));
}
function slide(k, href, inner, ext = false) {
  return `<a class="slide sl-${k}" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${inner}</a>`;
}
// "12 Tage · 4 Std." until kick-off; under a day hours and minutes
function countdown(e) {
  const ms = new Date(`${e.date}T${e.time || '15:00'}:00`) - Date.now(); if (ms <= 0) return t('live_now');
  const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
  return d ? t('cd_dh', { d, h }) : t('cd_hm', { h, m });
}
// "Rasenplatz, Frankenlandstadion Buchen (Platz 2), Street 3, 74722 Town" → "Frankenlandstadion Buchen (Platz 2)"
const shortPlace = p => { const a = p.split(',').map(x => x.trim()); return /platz$|rasen$/i.test(a[0]) && a[1] ? a[1] : a[0]; };
function heroLine(u, b) {
  const nm = S.upcoming().find(e => e.type === 'match'), parts = [];
  if (nm) parts.push(t('hero_next', { n: Math.max(0, daysTo(nm.date)) }));
  if (b.msg) parts.push(t('hero_msgs', { n: b.msg }));
  return parts.length ? `<p class="hero-line">${parts.join(' · ')}</p>` : '';
}
// the next things as small rows (training, matches, events), the last result and the team of the week
function upNext(u) {
  const list = S.upcoming().slice(0, 3), lm = S.pastEvents().find(e => e.type === 'match' && e.result), tw = S.lastRatedMatch();
  const row = (href, icon, title, sub, extra = '', act = '') => `<a class="nx-row" href="${href}" ${act}><span class="nx-ic">${icon}</span><span class="grow"><b>${title}</b><small>${sub}</small></span>${extra}<span class="chev">›</span></a>`;
  const rsvp = e => { if (!S.isTeam(u) || e.type === 'event') return ''; const st = S.rsvp(e.id, u.id)?.s;
    return st ? `<span class="nx-st ${st}">${st === 'yes' ? ic('check') : ic('x')}</span>` : `<span class="nx-st q">?</span>`; };
  let h = `<div class="sec-h"><span class="sec-t">${t('nx_title')}</span><a href="#/cal">${t('nx_all')} ›</a></div><div class="nx">`;
  h += list.map(e => row('#/ev/' + e.id, e.type === 'match' ? `<img src="${CLUB.crest}" alt="" width="22" height="23">` : ic(e.type === 'training' ? 'cone' : 'flag'),
    `${evTitle(e)}`, `${fmtDate(e.date, { weekday: 'long' })} · ${e.time}${e.place ? ' · ' + esc(shortPlace(e.place)) : ''}`, rsvp(e))).join('');
  if (lm) { const r = lm.result, k = r.us > r.them ? 'w' : r.us === r.them ? 'd' : 'l';
    h += row('#/ev/' + lm.id, ic('star'), t('nx_last'), `${lm.home ? `${CLUB.short} ${r.us}:${r.them} ${esc(lm.opponent)}` : `${esc(lm.opponent)} ${r.them}:${r.us} ${CLUB.short}`} · ${t('res_' + k)}`); }
  if (tw) h += row('#/', ic('medal'), t('totw_title'), `${evTitle(tw)} · ${fmtDate(tw.date)}`, '', `data-act="totw" data-id="${tw.id}"`);
  return h + '</div>';
}
// team of the week on a pitch: lines from the club's formation (goalkeeper, defence, midfield, attack)
async function totwSheet(eid) {
  const e = S.event(eid), f = CLUB.formation, lines = [f[0], f[1], f.slice(2, -1).reduce((a, b) => a + b, 0), f[f.length - 1]];
  sheet(`<h3>${t('totw_title')}</h3><p class="small muted">${evTitle(e)} · ${fmtDate(e.date)}</p><div class="pitch" id="totw"><div class="muted center">…</div></div><p class="small muted">${t('totw_hint')}</p>
    <div class="sheet-btns"><button class="btn" data-act="close-sheet">${t('close')}</button></div>`);
  const xi = await S.teamOfWeek(eid, lines), box = $('#totw'); if (!box) return;
  if (!xi || !xi.length) { box.innerHTML = `<div class="muted center">${t('totw_none')}</div>`; return; }
  // fill each line with its own position first, then with the flexible picks
  const by = k => xi.filter(x => x.pos === k), ex = by('EX'), take = (arr, n) => { const o = arr.slice(0, n); while (o.length < n && ex.length) o.push(ex.shift()); return o; };
  const L = [take(by('ST'), lines[3]), take(by('MF'), lines[2]), take(by('AB'), lines[1]), take(by('TW'), lines[0])];
  box.innerHTML = L.map(line => `<div class="pl-line">${line.map(x => `<span class="pl">${avatar(S.user(x.pid) || { name: x.name, role: 'player' }, 'sm')}<b>${esc(x.name.split(' ').slice(-1)[0])}</b></span>`).join('')}</div>`).join('');
}
function homeSlides(u) {
  const out = [];
  // live match first
  S.liveMatches().forEach(e => { const l = e.live, min = S.liveMinute(l);
    out.push(slide('live', '#/ev/' + e.id, `<span class="sl-kick"><i class="sl-dot"></i>${l.phase === 'end' ? t('live_end') : t('live_now')}${min ? ' · ' + min + "'" : l.phase === 'ht' ? ' · ' + t('live_ht') : ''}</span>
      <div class="sl-score">${e.home ? crestImg : oppBadge(e.opponent)}<b>${e.home ? `${l.us}:${l.them}` : `${l.them}:${l.us}`}</b>${e.home ? oppBadge(e.opponent) : crestImg}</div>
      <span class="sl-sub">${evTitle(e)}</span>`)); });
  // next match: both crests, countdown, date and place, tip button, what the club tips
  const nm = S.upcoming().find(e => e.type === 'match');
  if (nm) { const tipOpen = S.tipOpen(nm) && !S.myTip(nm.id), us = `<span class="mc-team">${crestImg}<b>${esc(CLUB.name)}</b></span>`,
      them = `<span class="mc-team"><span class="sl-opp" data-logo="${esc(nm.opponent)}">${esc(initials(nm.opponent))}</span><b>${esc(nm.opponent)}</b></span>`;
    out.push(slide('next', tipOpen ? '#/tips' : '#/ev/' + nm.id, `<div class="mc-top"><span class="mc-pill">${ic('flag')} ${t('sl_next')} · ${whenTxt(nm.date)}</span><small>${esc((S.league() || STATIC_LEAGUE)?.league || CLUB.league)}</small></div>
      <div class="mc-teams">${nm.home ? us : them}<span class="mc-mid"><b>VS</b><small>${countdown(nm)}</small><span>${nm.time}</span></span>${nm.home ? them : us}</div>
      <div class="mc-meta"><span>${ic('flag')} ${fmtDate(nm.date, { weekday: 'long' })} · ${nm.home ? t('mc_home') : t('mc_away')}</span>${nm.place ? `<span>📍 ${esc(shortPlace(nm.place))}</span>` : ''}</div>
      <div class="mc-foot">${tipOpen ? `<span class="sl-cta">${t('sl_cta_tip')} ›</span>` : `<span></span>`}<span class="mc-split" data-split="${nm.id}"></span></div>`)); }
  // last result, player of the match, rating
  const lm = S.pastEvents().find(e => e.type === 'match' && e.result);
  if (lm) { const m = S.rateSummary(lm.id)?.motm || [], due = S.rateDue()?.id === lm.id;
    const sc = Object.entries(S.matchStats(lm.id)).filter(([, x]) => x.g).map(([pid, x]) => (S.user(pid)?.name || '').split(' ').slice(-1)[0] + (x.g > 1 ? ' ' + x.g + '×' : ''));
    const r = lm.result, k = r.us > r.them ? 'w' : r.us === r.them ? 'd' : 'l';
    out.push(slide('last r-' + k, '#/ev/' + lm.id, `<span class="sl-kick">${t('sl_last')} · ${fmtDate(lm.date)}</span>
      <div class="sl-score">${lm.home ? crestImg : oppBadge(lm.opponent)}<b>${lm.home ? `${r.us}:${r.them}` : `${r.them}:${r.us}`}</b>${lm.home ? oppBadge(lm.opponent) : crestImg}</div>
      <span class="sl-sub">${sc.length ? '⚽ ' + esc(sc.join(' · ')) : evTitle(lm)}</span>
      ${m.length ? `<span class="sl-motm">${ic('star')} ${esc(m.map(x => x.name).join(' & '))}</span>` : ''}
      ${due ? `<span class="sl-cta">${t('sl_cta_rate')} ›</span>` : ''}`)); }
  // what's new: up to 3 newest features for this person, 21 days, gone once tapped
  newsFor(u).slice(0, 3).forEach(n => out.push(slide('news', n.link, `<span class="sl-kick"><i class="sl-new">${t('news_new')}</i></span><span class="sl-news-ic" style="--c:${n.c}">${n.icon}</span>
    <b class="sl-title">${esc(n.title[getLang()] || n.title.en)}</b><span class="sl-sub">${esc(n.sub[getLang()] || n.sub.en)}</span><span class="sl-cta" data-news="${n.id}">${t('sl_cta_more')} ›</span>`).replace('<a ', `<a data-news="${n.id}" `)));
  // the admin's own slides
  S.homeSlides().forEach(x => out.push(slide('own' + (x.path || x.data ? ' has-img' : ''), x.link || '#/', `${x.path || x.data ? `<img class="sl-img" data-slide="${x.id}" alt="">` : ''}<div class="sl-shade"></div>
    <span class="sl-kick">TTSC BUCHEN</span><b class="sl-title">${esc(x.title)}</b>${x.sub ? `<span class="sl-sub">${esc(x.sub)}</span>` : ''}${x.link ? `<span class="sl-cta">${t('sl_cta_more')} ›</span>` : ''}`, /^https:/.test(x.link))));
  // season awards just announced, my new badge
  const aw = S.awardsInfo();
  if (aw && S.awardsAnnounced() && Date.now() - new Date(aw.at).getTime() < 14 * 864e5) out.push(slide('award', '#/stats/awards', `<span class="sl-kick">${t('awards')}</span><span class="sl-big-ic">${ic('medal')}</span><b class="sl-title">${t('aw_home')}</b><span class="sl-cta">${t('aw_home_sub')} ›</span>`));
  const fresh = S.badgesOf(u.id).filter(x => Date.now() - new Date(x.at).getTime() < 3 * 864e5);
  if (fresh.length) { const bd = S.BADGES.find(x => x.k === fresh[fresh.length - 1].key);
    out.push(slide('badge', '#/me', `<span class="sl-kick">${t('badge_new')}</span><span class="sl-medal">${badgeIc(bd?.ic || 'medal')}</span><b class="sl-title">${fresh.map(x => t('bd_' + x.key)).join(' · ')}</b>`)); }
  // league table: our place and the top
  const L = S.league() || STATIC_LEAGUE, us = L?.rows.find(r => r[1] === L.us);
  if (us) out.push(slide('table', '#/stats', `<span class="sl-kick">${t('sl_table')}</span>
    <div class="sl-place"><b>${us[0]}.</b><span>${t('sl_points', { n: us[7] })}<small>${esc(L.league)}</small></span></div>
    <div class="sl-mini">${L.rows.slice(0, 3).map(r => `<span class="${r[1] === L.us ? 'us' : ''}"><i>${r[0]}</i>${esc(r[1])}<b>${r[7]}</b></span>`).join('')}</div>`));
  // top scorers
  const top = S.players().map(p => ({ p, g: S.playerStats(p.id).g })).filter(x => x.g).sort((a, b) => b.g - a.g).slice(0, 3);
  if (top.length) out.push(slide('scorers', '#/stats/players', `<span class="sl-kick">${t('sl_scorers')}</span>
    <div class="sl-podium">${top.map((x, i) => `<span class="p${i + 1}"><b>${x.g}</b>${esc(x.p.name.split(' ').slice(-1)[0])}</span>`).join('')}</div>`));
  // prediction game, IQ league
  const tt = S.tipTable('season'), mi = tt.findIndex(r => r.uid === u.id);
  if (tt.length) out.push(slide('tips', '#/tips/table', `<span class="sl-kick">${t('sl_tips')}</span>
    <div class="sl-rank">${tt.slice(0, 3).map((r, i) => `<span><i>${i + 1}</i>${esc(r.name)}<b>${r.points}</b></span>`).join('')}</div>${mi >= 0 ? `<span class="sl-sub">${t('sl_your_rank', { n: mi + 1 })}</span>` : ''}`));
  const iq = S.iqLeague(0);
  out.push(slide('iq', '#/games', `<span class="sl-kick">${t('iq_league')}</span>${iq.length ? `<div class="sl-rank">${iq.slice(0, 3).map((r, i) => `<span><i>${i + 1}</i>${esc(r.name)}<b>${r.points}</b></span>`).join('')}</div>` : `<span class="sl-big-ic">${ic('bulb')}</span>`}<span class="sl-cta">${t('sl_cta_play')} ›</span>`));
  const dr = duelRank();
  if (dr.length >= 2) out.push(slide('duel', '#/games/league', `<span class="sl-kick">${t('du_rank')}</span><div class="sl-rank">${dr.slice(0, 3).map((r, i) => `<span><i>${i + 1}</i>${esc(r.u.name)}<b>${money(r.mv, locale())}</b></span>`).join('')}</div><span class="sl-cta">${t('sl_cta_play')} ›</span>`));
  // graphics studio, fanshop, club website
  out.push(slide('studio', '#/share', `<span class="sl-kick">${t('mod_share')}</span><span class="sl-big-ic">${svg(ICONS.share)}</span><b class="sl-title">${t('sl_studio_t')}</b><span class="sl-cta">${t('sl_cta_make')} ›</span>`));
  out.push(slide('shop', CLUB.links.shop, `<span class="sl-kick">FANSHOP</span>${crestImg}<b class="sl-title">${t('sl_shop_t')}</b><span class="sl-sub">${t('sl_shop_s')}</span><span class="sl-cta">${t('sl_cta_shop')} ›</span>`, true));
  out.push(slide('site', CLUB.links.website, `<span class="sl-kick">${CLUB.links.website.replace(/^https:\/\/|\/$/g, '')}</span><b class="sl-title">${t('sl_site_t')}</b><span class="sl-sub">${t('sl_site_s')}</span><span class="sl-cta">${t('sl_cta_site')} ›</span>`, true));
  return out;
}
// sliding: by itself every 5.5 s, by finger any time (then it waits a little); keeps its place when the data refreshes
let carIdx = 0, carTimer = null, carHold = 0;
function initCarousel() {
  const tr = $('.car-track'); if (!tr) return;
  const n = tr.children.length, dots = [...document.querySelectorAll('.car-dots i')];
  const step = () => (tr.children[1]?.offsetLeft ?? tr.scrollWidth) - tr.children[0].offsetLeft;
  const mark = () => dots.forEach((d, i) => d.classList.toggle('on', i === carIdx));
  carIdx = Math.min(carIdx, n - 1); tr.scrollLeft = carIdx * step(); mark();
  tr.onscroll = () => { const i = Math.round(tr.scrollLeft / step()); if (i !== carIdx) { carIdx = i; mark(); } };
  const hold = () => { carHold = Date.now() + 9000; };
  tr.addEventListener('pointerdown', hold, { passive: true }); tr.addEventListener('touchstart', hold, { passive: true });
  dots.forEach((d, i) => { d.onclick = () => { hold(); tr.scrollTo({ left: i * step(), behavior: 'smooth' }); }; });
  clearInterval(carTimer);
  carTimer = setInterval(() => {
    if (!tr.isConnected) { clearInterval(carTimer); return; }
    if (document.hidden || Date.now() < carHold || n < 2) return;
    const i = (carIdx + 1) % n; tr.scrollTo({ left: i * step(), behavior: i ? 'smooth' : 'instant' });
  }, 5500);
  document.querySelectorAll('[data-logo]').forEach(async el => { const src = await S.clubLogo(el.dataset.logo); if (src && el.isConnected) el.outerHTML = `<img class="sl-crest opp" src="${src}" alt="">`; });
  document.querySelectorAll('[data-split]').forEach(async el => { const sp = await S.tipSplit(el.dataset.split); if (!sp || sp.n < 3 || !el.isConnected) return; const w = Math.round(sp.w / sp.n * 100);
    el.innerHTML = `<b>${t('mc_pct', { w })} ${t('mc_win', { c: CLUB.short })}</b><i><u style="width:${w}%"></u></i><small>${t('mc_tips', { n: sp.n })}</small>`; el.classList.add('on'); });
  document.querySelectorAll('a[data-news]').forEach(a => a.addEventListener('click', () => { const seen = newsSeen(); if (!seen.includes(a.dataset.news)) S.setPref('news-seen', [...seen, a.dataset.news].slice(-60).join(',')); }));
  document.querySelectorAll('img[data-slide]').forEach(async img => { const x = S.homeSlides().find(s => s.id === img.dataset.slide); const url = x && await S.slideUrl(x); if (url) img.src = url; });
}
// admin: own slides for the home screen (picture, title, line, link, until)
function viewSlides(_, u) {
  if (!S.isAdmin(u)) return `<div class="card empty locked">${ic('lock')} ${t('no_access')}</div>`;
  const list = S.homeSlides();
  return `<p class="small muted">${t('slides_hint')}</p>
    <button class="btn primary block" data-act="slide-new">${ic('pen')} ${t('slide_new')}</button>
    <section class="card list">${list.length ? list.map(x => `<div class="row"><span class="grow"><b>${esc(x.title)}</b><small>${esc(x.sub || '')}${x.until ? ' · ' + t('slide_until') + ' ' + fmtDate(x.until) : ''}</small></span><button class="btn sm danger-ghost" data-act="slide-del" data-id="${x.id}">${ic('x')}</button></div>`).join('') : `<div class="row muted">${t('slides_empty')}</div>`}</section>`;
}
function slideSheet() {
  let blob = null;
  sheet(`<h3>${t('slide_new')}</h3>
    <label class="btn block"><input type="file" accept="image/*" id="slp" hidden>${ic('img')} ${t('slide_img')}</label><canvas id="slc" class="slide-prev" hidden></canvas>
    <label class="fld"><span>${t('slide_title')}</span><input id="slt" maxlength="80"></label>
    <label class="fld"><span>${t('slide_sub')}</span><input id="sls" maxlength="140"></label>
    <label class="fld"><span>${t('slide_link')}</span><input id="sll" maxlength="300" placeholder="https://…"></label><small class="muted">${t('slide_link_hint')}</small>
    <label class="fld"><span>${t('slide_until')}</span><input id="slu" type="date"></label>
    ${btns('slok')}`, el => {
    $('#slp', el).onchange = ev => { const f = ev.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => {
      const c = $('#slc', el), W = 1200, H = 750, k = Math.max(W / i.width, H / i.height); c.width = W; c.height = H;
      c.getContext('2d').drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); c.hidden = false;
      c.toBlob(b => { blob = b; }, 'image/jpeg', 0.85); }; i.src = URL.createObjectURL(f); };
    $('#slok', el).onclick = async () => {
      const title = $('#slt', el).value.trim(), link = $('#sll', el).value.trim();
      if (!title) { toast(t('slide_need')); return; }
      if (link && !/^(https:\/\/|#\/)/.test(link)) { toast(t('slide_link_hint')); return; }
      $('#slok', el).disabled = true;
      try { await S.addSlide({ title, sub: $('#sls', el).value.trim(), link, until: $('#slu', el).value || null, blob }); closeSheet(); toast(t('tip_saved')); render(); }
      catch (e) { $('#slok', el).disabled = false; toast(t('story_fail')); }
    };
  });
}

// live score from the fussball.de ticker: home team on the left, minute or phase, goals
function liveCard(e, full = false) {
  const l = e.live, min = S.liveMinute(l), [hn, an, hs, as] = e.home ? ['TTSC', esc(e.opponent), l.us, l.them] : [esc(e.opponent), 'TTSC', l.them, l.us];
  const st = l.phase === 'ht' ? t('live_ht') : l.phase === 'end' ? t('live_end') : `${min}'`;
  const goals = full && l.goals?.length ? `<div class="live-goals">${l.goals.map(g => `<span class="${g.mine ? 'us' : ''}">${g.min}' · ${e.home ? `${g.us}:${g.them}` : `${g.them}:${g.us}`}</span>`).join('')}</div>` : '';
  return `<a class="card live ${l.phase === 'end' ? 'over' : ''}" href="#/ev/${e.id}"><div class="live-h"><span class="live-tag">${l.phase === 'end' ? '' : '<i></i>'}${l.phase === 'end' ? t('live_end') : t('live_now')}</span><small>${st === t('live_end') ? '' : st}</small></div>
    <div class="live-s"><span>${hn}</span><b>${hs}:${as}</b><span>${an}</span></div>${goals}${full ? `<small class="muted">${t('live_src')}</small>` : ''}</a>`;
}

function eventCard(e, u, big = false, hero = false) {
  const c = S.rsvpCounts(e.id), mine = S.isPlaying(u) ? S.rsvp(e.id, u.id) : null, rd = relDay(e.date);
  const past = S.isPast(e);
  return `<article class="card ev ${big ? 'big' : ''} ${hero ? 'hero' : ''} ev-${e.type}">
    <a href="#/ev/${e.id}" class="ev-main">
      <span class="ev-date"><b>${new Date(e.date + 'T12:00:00').getDate()}</b><small>${fmtDate(e.date, { month: 'short' })}</small></span>
      <span class="grow"><span class="ev-type">${evIcon(e)} ${evType(e)}${rd ? ` · <em>${rd}</em>` : ''}</span>
        <b class="ev-title">${evTitle(e)}</b><small class="muted">${fmtDate(e.date, { weekday: 'long' })} ${e.time}${e.place ? ' · ' + esc(e.place) : ''}</small></span>
      ${past ? resultBadge(e) : !S.isTeam(u) ? '' : hero ? `<span class="counts wide"><i class="c-yes"><b>${c.yes}</b>${t('coming')}</i><i class="c-no"><b>${c.no}</b>${t('not_coming')}</i><i class="c-open"><b>${c.open}</b>${t('open')}</i></span>`
        : `<span class="counts"><i class="c-yes">${c.yes}</i><i class="c-no">${c.no}</i><i class="c-open">${c.open}</i></span>`}
    </a>
    ${!past && S.isPlaying(u) ? `<div class="rsvp">
      <button class="yes ${mine?.s === 'yes' ? 'on' : ''}" data-act="rsvp-yes" data-eid="${e.id}">${ic('check')} ${t('rsvp_yes')}</button>
      <button class="no ${mine?.s === 'no' ? 'on' : ''}" data-act="rsvp-no" data-eid="${e.id}">${ic('x')} ${t('rsvp_no')}</button></div>
      ${mine?.s === 'no' ? `<div class="reason small muted">${t('reason_' + mine.reason)}${mine.text ? ' · ' + esc(mine.text) : ''}</div>` : ''}` : ''}
  </article>`;
}

// Shown until the app runs from the home screen: Android gets an install button, iPhone the two taps.
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installCard() {
  if (standalone() || S.pref('install-hidden')) return '';
  const body = installEvt ? `<button class="btn primary sm" data-act="install">${t('install_now')}</button>`
    : isIOS() ? `<small>${t('install_ios')}</small>` : `<small>${t('install_other')}</small>`;
  return `<section class="card install"><span class="inst-ic"><img src="assets/icon-192.png" alt="" width="44" height="44"></span><div class="grow"><b>${t('install_title')}</b>${body}</div><button class="x" data-act="install-hide" aria-label="${t('close')}">✕</button></section>`;
}

// ---------- welcome tour (first time on this phone): what the app does, add to home screen, notifications ----------
let tourStep = 0;
const showTour = () => !S.pref('tour-done') && (!S.isDemo() || S.pref('tour-demo'));
function tourSteps() {
  const out = ['hi'];
  if (!standalone()) out.push('install');
  const sup = S.pushSupport();
  if (sup !== 'no' && !(typeof Notification !== 'undefined' && Notification.permission === 'granted')) out.push('push');
  return out;
}
function tourHTML(u) {
  const steps = tourSteps(); tourStep = Math.min(tourStep, steps.length - 1);
  const k = steps[tourStep], last = tourStep === steps.length - 1, sup = S.pushSupport();
  const body = k === 'hi' ? `<img class="tour-crest" src="${CLUB.crest}" alt="" width="72" height="74"><h2>${t('tour_hi', { name: esc(u.name.split(' ')[0]) })}</h2><p>${t('tour_hi_d')}</p>
      <ul class="tour-list">${[['cal', 'tour_f_cal'], ['msg', 'tour_f_msg'], ['tips', 'tour_f_tips'], ['games', 'tour_f_games']].map(([i, x]) => `<li><span class="ti">${svg(ICONS[i])}</span><span>${t(x)}</span></li>`).join('')}</ul>`
    : k === 'install' ? `<img class="tour-crest" src="assets/icon-192.png" alt="" width="72" height="72"><h2>${t('install_title')}</h2><p>${t('tour_install_d')}</p>
      ${installEvt ? `<button class="btn primary block" data-act="install">${t('install_now')}</button>` : `<p class="tour-how">${isIOS() ? t('install_ios') : t('install_other')}</p>`}`
    : `<span class="tour-bell">${ic('bell')}</span><h2>${t('push_title')}</h2><p>${t('tour_push_d')}</p>
      ${sup === 'ios-install' ? `<p class="tour-how">${t('push_ios')}</p>` : sup === 'denied' ? `<p class="tour-how">${t('push_denied')}</p>` : `<button class="btn primary block" data-act="tour-push">${t('push_turn_on')}</button>`}`;
  return `<div class="tour" role="dialog" aria-modal="true"><div class="tour-card">${body}
    <div class="tour-dots">${steps.map((_, i) => `<i class="${i === tourStep ? 'on' : ''}"></i>`).join('')}</div>
    <div class="tour-btns"><button class="btn ghost" data-act="tour-skip">${t('tour_skip')}</button><button class="btn ${k === 'push' ? '' : 'primary'}" data-act="tour-next">${last ? t('tour_go') : t('tour_next')} ›</button></div></div></div>`;
}

// ---------- first steps card on home (until all done or closed) ----------
function firstStepsCard(u) {
  if (S.pref('steps-done')) return '';
  const st = S.firstSteps(u); if (!st.length) return '';
  const n = st.filter(x => x.done).length, all = n === st.length;
  return `<section class="card fs-card"><div class="fs-h"><b>${all ? t('fs_all') : t('fs_title')}</b><small>${n}/${st.length}</small><button class="x" data-act="steps-hide" aria-label="${t('close')}">×</button></div>
    <i class="fs-bar"><span style="width:${Math.round(n / st.length * 100)}%"></span></i>
    ${all ? `<p class="small">${t('fs_all_d')}</p>` : `<div class="fs-list">${st.map(x => x.done ? `<span class="fs-i done">✓ ${t('fs_' + x.k)}</span>` : (x.act ? `<button type="button" class="fs-i" data-act="${x.act}"><i></i>${t('fs_' + x.k)}<span class="chev">›</span></button>` : `<a class="fs-i" href="${x.href}"><i></i>${t('fs_' + x.k)}<span class="chev">›</span></a>`)).join('')}</div><p class="small muted">${t('fs_hint')}</p>`}</section>`;
}

// ---------- approving: the fussball.de squad name that fits, and everyone at once ----------
function squadGuess(x) {
  const taken = new Set(S.users().map(u => u.name));
  const fb = S.seasonStats().filter(r => !taken.has(r.name) || r.name === x.name);
  const guess = fb.find(r => r.name.toLowerCase() === x.name.toLowerCase()) || fb.find(r => r.name.toLowerCase().split(' ').some(w => w.length > 2 && x.name.toLowerCase().includes(w)));
  return { fb, guess };
}
function approveAllSheet() {
  const list = S.pendingUsers().map(x => { const { guess } = squadGuess(x); return { x, name: guess ? guess.name : x.name, role: guess ? 'player' : 'member' }; });
  sheet(`<h3>${t('approve_all', { n: list.length })}</h3><p class="small muted">${t('approve_all_d')}</p>
    <section class="card list">${list.map((r, i) => `<div class="row">${avatar(r.x, 'sm')}<span class="grow"><b>${esc(r.name)}</b>${r.name !== r.x.name ? `<small>${esc(r.x.name)}</small>` : ''}</span>
      <select data-i="${i}">${['member', 'player'].map(v => `<option value="${v}" ${v === r.role ? 'selected' : ''}>${t('role_' + v)}</option>`).join('')}</select></div>`).join('')}</section>${btns('aall')}`, el => {
    $('#aall', el).textContent = t('approve_all_ok');
    $('#aall', el).onclick = () => {
      el.querySelectorAll('select[data-i]').forEach(sel => { const r = list[+sel.dataset.i]; S.approve(r.x.id, { role: sel.value, plays: false, name: r.name, num: r.x.num || '', pos: 'MF' }); });
      closeSheet(); toast(t('approved_n', { n: list.length }));
    };
  });
}

// ---------- Düello club ranking: market value, then XP ----------
function duelRank() {
  return S.users().filter(x => x.role !== 'pending').map(x => ({ u: x, d: S.duelOf(x.id) })).filter(r => r.d.xp > 0)
    .map(r => ({ ...r, lv: duelLevel(r.d.xp), mv: marketValue(r.d) })).sort((a, b) => b.mv - a.mv || b.d.xp - a.d.xp);
}
function duelRankCard(u) {
  const rows = duelRank(), mi = rows.findIndex(r => r.u.id === u.id);
  const row = (r, i) => `<div class="row ${r.u.id === u.id ? 'me' : ''}"><span class="rank">${i + 1}</span>${avatar(r.u, 'sm')}<span class="grow">${esc(r.u.name)}<small>${t('du_lvl', { n: r.lv })}</small></span><b>${money(r.mv, locale())}</b></div>`;
  return `<div class="sec-t">${t('du_rank')}</div><section class="card list league">${rows.length ? rows.slice(0, 10).map(row).join('') + (mi >= 10 ? row(rows[mi], mi) : '') : `<div class="row muted">${t('du_rank_empty')}</div>`}</section>
    <p class="small muted">${t('du_rank_hint')}</p>`;
}

// ---------- ideas and bug reports ----------
function ideaSheet() {
  let kind = 'idea';
  sheet(`<h3>${t('ib_send')}</h3><p class="small muted">${t('ib_intro')}</p>
    <div class="seg" id="fbk">${['idea', 'bug'].map(k => `<button type="button" class="${k === kind ? 'on' : ''}" data-v="${k}">${t('ib_' + k)}</button>`).join('')}</div>
    <label class="fld"><textarea id="fbt" rows="5" maxlength="1000" placeholder="${t('ib_ph')}"></textarea></label>${btns('fbok')}`, el => {
    $('#fbk', el).onclick = e => { const v = e.target.closest('button')?.dataset.v; if (!v) return; kind = v; el.querySelectorAll('#fbk button').forEach(x => x.classList.toggle('on', x.dataset.v === v)); };
    $('#fbok', el).textContent = t('send');
    $('#fbok', el).onclick = () => { if (!S.sendIdea(kind, $('#fbt', el).value)) return; closeSheet(); toast(t('ib_thanks')); };
  });
}
function viewIdeas(_, u) {
  const admin = S.isAdmin(u), list = S.ideasList().filter(f => admin || f.uid === u.id);
  const item = f => `<div class="row col fb-item ${f.done ? 'done' : ''}"><small class="muted">${f.kind === 'bug' ? '🐞 ' + t('ib_bug') : '💡 ' + t('ib_idea')} · ${admin ? esc(f.name) + ' · ' : ''}${fmtDate(f.at.slice(0, 10), { day: 'numeric', month: 'short' })}</small><p>${esc(f.text)}</p>
    ${admin ? `<button class="btn sm" data-act="ib-done" data-id="${f.id}" data-v="${f.done ? '0' : '1'}">${f.done ? t('ib_reopen') : '✓ ' + t('ib_done')}</button>` : f.done ? `<small class="ok-t">✓ ${t('ib_seen')}</small>` : ''}</div>`;
  return `<button class="btn primary block" data-act="idea">💬 ${t('ib_send')}</button>
    <section class="card list">${list.length ? list.map(item).join('') : `<div class="row muted">${t('ib_none')}</div>`}</section>`;
}

// ---------- calendar ----------
let calTab = 'up', calType = 'all';
function viewCal(_, u) {
  const list = (calTab === 'up' ? S.upcoming() : S.pastEvents()).filter(e => calType === 'all' || e.type === calType);
  let lastM = '', html = `${S.isStaff(u) ? `<button class="btn primary block" data-act="new-event">+ ${t('new_event')}</button>` : ''}
    ${seg('cal-tab', calTab, [['up', t('upcoming')], ['past', t('past')]])}
    <div class="chips filt">${[['all', 'all'], ['match', 'match'], ['training', 'training'], ['event', 'event']].map(([v, k]) => `<button class="chip ${calType === v ? 'on' : ''}" data-act="cal-type" data-v="${v}">${t(k)}</button>`).join('')}</div>`;
  if (!list.length) html += `<div class="card empty">${t('no_events')}</div>`;
  list.forEach(e => {
    const m = fmtDate(e.date, { month: 'long', year: 'numeric' });
    if (m !== lastM) { html += `<div class="sec-t">${m}</div>`; lastM = m; }
    html += eventCard(e, u);
  });
  return html;
}

// ---------- event detail ----------
// ---------- score prediction game ----------
const addDaysIso = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const teams = e => e.home ? `TTSC – ${esc(e.opponent)}` : `${esc(e.opponent)} – TTSC`;
function viewTips(tab, u) {
  if (!['matches', 'table', 'bonus'].includes(tab)) tab = 'matches';
  const nav = tabsNav('tips', tab, [['matches', t('tip_matches')], ['table', t('tip_table')], ['bonus', t('tip_bonus')]]);
  if (tab === 'table') return nav + tipTableView(u);
  if (tab === 'bonus') return nav + bonusView(u);
  const all = S.tipMatches(), open = all.filter(S.tipOpen).slice(0, 5), played = all.filter(e => !S.tipOpen(e)).reverse().slice(0, 6);
  const tab_ = S.tipTable('season'), mi = tab_.findIndex(r => r.uid === u.id), me_ = tab_[mi];
  const sum = `<a class="card tip-sum" href="#/tips/table"><span><b>${me_ ? mi + 1 + '.' : '–'}</b><small>${t('tip_s_rank')}</small></span><span><b>${me_ ? me_.points : 0}</b><small>${t('tip_s_pts')}</small></span><span><b>${S.jokersLeft()}</b><small>${t('tip_s_jokers')}</small></span><span class="chev">›</span></a>`;
  return nav + sum + `<p class="small muted">${t('tip_rules', { n: S.jokersLeft() })}</p>
    ${open.length ? open.map(e => tipCard(e)).join('') : `<div class="card empty">${t('tip_none_open')}</div>`}
    ${played.length ? `<div class="sec-t">${t('tip_played')}</div><section class="card list tip-list">${played.map(e => tipDone(e, u)).join('')}</section>` : ''}`;
}
// an open match: my tip with − / + for both sides, joker, save
function tipCard(e) {
  const m = S.myTip(e.id), us = m ? m.us : '', them = m ? m.them : '', canJoker = m?.joker || S.jokersLeft() > 0;
  const step = (k, v) => `<span class="step big"><button data-act="tip-step" data-eid="${e.id}" data-k="${k}" data-d="-1">−</button><i id="tp-${k}-${e.id}">${v === '' ? '–' : v}</i><button data-act="tip-step" data-eid="${e.id}" data-k="${k}" data-d="1">+</button></span>`;
  const [a, b] = e.home ? ['us', 'them'] : ['them', 'us'], val = { us, them };
  return `<section class="card tip" data-eid="${e.id}"><div class="tip-h"><b>${teams(e)}</b><small class="muted">${fmtDate(e.date)} · ${e.time || ''}</small></div>
    <div class="tip-score">${step(a, val[a])}<b>:</b>${step(b, val[b])}</div>
    <div class="tip-foot"><label class="chip ${canJoker ? '' : 'off'}"><input type="checkbox" id="tj-${e.id}" ${m?.joker ? 'checked' : ''} ${canJoker ? '' : 'disabled'}> ${t('tip_joker')}</label>
    <button class="btn ${m ? '' : 'primary'}" data-act="tip-save" data-eid="${e.id}">${m ? t('tip_change') : t('tip_save')}</button></div>
    ${m ? `<p class="small muted">${t('tip_yours', { tip: `${m.us}:${m.them}` })}${m.joker ? ' · ' + t('tip_joker') : ''}</p>` : ''}</section>`;
}
// a started or played match: my tip and points, what everyone tipped
function tipDone(e, u) {
  const m = S.myTip(e.id), all = S.tipsOf(e.id), n = all.length;
  const w = all.filter(x => x.us > x.them).length, d = all.filter(x => x.us === x.them).length, l = n - w - d;
  const top = Object.entries(all.reduce((c, x) => (c[`${x.us}:${x.them}`] = (c[`${x.us}:${x.them}`] || 0) + 1, c), {})).sort((a, b) => b[1] - a[1])[0];
  const pts = m ? S.tipPoints(m, e) : null, pct = x => n ? Math.round(x / n * 100) : 0;
  return `<div class="row col tip done"><div class="tip-h"><b>${teams(e)}</b>${e.result ? `<span class="res">${e.home ? `${e.result.us}:${e.result.them}` : `${e.result.them}:${e.result.us}`}</span>` : `<small class="muted">${t('tip_running')}</small>`}</div>
    <p class="small">${m ? `${t('tip_yours', { tip: `${m.us}:${m.them}` })}${m.joker ? ' · ' + t('tip_joker') : ''}${pts != null ? ` · <b class="${pts ? 'ok-t' : ''}">+${pts}</b>` : ''}` : `<span class="muted">${t('tip_no_tip')}</span>`}</p>
    ${n ? `<div class="tip-dist"><i style="flex:${w || .001}" class="w">${pct(w)}%</i><i style="flex:${d || .001}" class="d">${pct(d)}%</i><i style="flex:${l || .001}" class="l">${pct(l)}%</i></div>
    <p class="small muted">${t('tip_dist', { n, top: top ? top[0] : '–' })}</p>` : ''}</div>`;
}
function tipTableView(u) {
  const kind = S.pref('tip-kind') === 'week' ? 'week' : 'season', rows = S.tipTable(kind), wk = S.lastTipWeek(), mine = rows.findIndex(r => r.uid === u.id);
  const row = (r, i) => `<div class="row ${r.uid === u.id ? 'me' : ''}"><span class="rank">${i + 1}</span><span class="grow">${esc(r.name)}<small>${t('tip_exact_n', { n: r.exact, t: r.tips })}</small></span><b>${r.points}</b></div>`;
  return seg('tip-kind', kind, [['season', t('tip_season')], ['week', t('tip_week')]]) + (kind === 'week' && wk ? `<p class="small muted">${fmtDate(wk.from)} – ${fmtDate(wk.to)}</p>` : '') +
    `<section class="card list league">${rows.length ? rows.slice(0, 20).map(row).join('') + (mine >= 20 ? row(rows[mine], mine) : '') : `<div class="row muted">${t('tip_table_empty')}</div>`}</section>`;
}
function bonusView(u) {
  const qs = S.bonusQuestions(), board = S.isBoard(u);
  const q1 = q => { const mine = S.myBonus(q.id), open = S.bonusOpen(q), all = S.bonusAnswers(q.id);
    const dist = !open && all.length ? Object.entries(all.reduce((c, a) => (c[a.answer] = (c[a.answer] || 0) + 1, c), {})).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([a, c]) => `${esc(a)} (${c})`).join(' · ') : '';
    const input = q.choices ? `<select id="ba-${q.id}"><option value="">–</option>${q.choices.map(c => `<option ${mine === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : `<input id="ba-${q.id}" maxlength="80" value="${esc(mine || '')}">`;
    return `<section class="card bonus"><div class="tip-h"><b>${esc(q.q)}</b><span class="pill">${q.points} ${t('tip_pts')}</span></div>
      ${open ? `<div class="bonus-in">${input}<button class="btn ${mine ? '' : 'primary'}" data-act="bonus-save" data-q="${q.id}">${mine ? t('tip_change') : t('tip_save')}</button></div><p class="small muted">${t('bonus_until', { d: fmtDate(q.closes.slice(0, 10)) })}</p>`
        : `<p class="small">${mine ? t('bonus_yours', { a: esc(mine) }) : `<span class="muted">${t('bonus_none')}</span>`}${q.answer != null ? ` · ${t('bonus_answer', { a: esc(q.answer) })} ${mine != null ? (S.bonusRight(q, mine) ? `<b class="ok-t">+${q.points}</b>` : '<b>+0</b>') : ''}` : ''}</p>${dist ? `<p class="small muted">${dist}</p>` : ''}`}
      ${board ? `<div class="task-btns"><button class="btn" data-act="bonus-answer" data-q="${q.id}">${t('bonus_set')}</button><button class="btn danger-ghost" data-act="bonus-del" data-q="${q.id}">${ic('x')}</button></div>` : ''}</section>`; };
  return `<p class="small muted">${t('bonus_hint')}</p>${qs.length ? qs.map(q1).join('') : `<div class="card empty">${t('bonus_empty')}</div>`}
    ${board ? `<button class="btn block" data-act="bonus-new">${ic('pen')} ${t('bonus_new')}</button>` : ''}`;
}
function bonusNewSheet() {
  sheet(`<h3>${t('bonus_new')}</h3>
    <label class="fld"><span>${t('bonus_q')}</span><input id="bq" maxlength="200" placeholder="${t('bonus_q_ph')}"></label>
    <label class="fld"><span>${t('bonus_choices')}</span><input id="bc" maxlength="300" placeholder="1–3, 4–6, 7–10, 11+"></label>
    <div class="two"><label class="fld"><span>${t('tip_pts')}</span><input id="bp" type="number" min="1" max="50" value="10"></label>
    <label class="fld"><span>${t('bonus_closes')}</span><input id="bd" type="date" value="${addDaysIso(14)}"></label></div>
    ${btns('bok')}`, el => {
    $('#bok', el).onclick = () => {
      const q = $('#bq', el).value.trim(), choices = $('#bc', el).value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 12);
      if (q.length < 3) { toast(t('bonus_need_q')); return; }
      S.addBonusQuestion({ q, choices, points: Math.max(1, Math.min(50, +$('#bp', el).value || 10)), closes: new Date(($('#bd', el).value || addDaysIso(14)) + 'T23:59:00').toISOString() });
      closeSheet(); toast(t('tip_saved')); render();
    };
  });
}

// ---------- share module: graphics for Instagram, WhatsApp, anywhere ----------
// Club graphics (matches, table, awards, player of the match) for coach, board and admin; everyone makes graphics of
// their own things (badge, season, tip, IQ). The admin has no limits: he also makes anyone's personal graphics. Texts on the graphics are German (club style).
const DE = k => T.de[k] || k;
const deDate = d => d.split('-').reverse().join('.');
const num1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
const lineOf = e => e.result ? (e.home ? `TTSC ${e.result.us}:${e.result.them} ${e.opponent}` : `${e.opponent} ${e.result.them}:${e.result.us} TTSC`) : (e.home ? `TTSC – ${e.opponent}` : `${e.opponent} – TTSC`);
const seasonLbl = () => { const f = S.awardSeason(); return `${f.slice(0, 4)}/${+f.slice(2, 4) + 1}`; };
const oppLogos = {};
const GFX_T = [
  { k: 'pre', staff: 1, ic: 'flag',
    items: () => S.upcoming().filter(e => e.type === 'match').slice(0, 6).map(e => ({ id: e.id, label: `${evTitle(e)} · ${fmtDate(e.date)}` })),
    draw: (G, cv, id, o) => G.matchday(cv, S.event(id), { ...o, opp: oppLogos[id] }) },
  { k: 'end', staff: 1, ic: 'ball',
    items: () => S.pastEvents().filter(e => e.type === 'match' && e.result).slice(0, 10).map(e => ({ id: e.id, label: `${evTitle(e)} · ${e.result.us}:${e.result.them} · ${fmtDate(e.date)}` })),
    draw: (G, cv, id, o) => G.endstand(cv, S.event(id), { ...o, opp: oppLogos[id], scorers: Object.entries(S.matchStats(id)).filter(([, x]) => x.g).map(([pid, x]) => ({ name: S.user(pid)?.name || '', g: x.g })).sort((a, b) => b.g - a.g) }) },
  { k: 'motm', staff: 1, ic: 'star',
    items: () => S.pastEvents().filter(e => e.type === 'match' && S.rateSummary(e.id)?.motm?.length).slice(0, 10).map(e => ({ id: e.id, label: `${evTitle(e)} · ${fmtDate(e.date)}` })),
    draw: (G, cv, id, o) => { const e = S.event(id), m = S.rateSummary(id).motm, st = m.length === 1 ? S.matchStats(id)[m[0].pid] : null;
      G.poster(cv, { seed: id + 'm', kicker: 'SPIELER DES SPIELS', sub: `${lineOf(e)} · ${deDate(e.date)}`, icon: IC.star, title: m.map(x => x.name).join(' & '),
        value: m[0].avg ? `Ø ${num1(m[0].avg)}` : null, valueLabel: 'Bewertung vom Verein', stats: st ? [[st.g, 'Tore'], [st.a, 'Vorlagen'], [st.min + "'", 'Minuten']] : [], line: 'Gewählt von den Mitgliedern in der TTSC-App' }, o); } },
  { k: 'table', staff: 1, ic: 'stats',
    items: () => { const L = S.league() || STATIC_LEAGUE; return L ? [{ id: 'league', label: `${L.league} · ${fmtDate(L.asOf)}` }] : []; },
    draw: (G, cv, id, o) => { const L = S.league() || STATIC_LEAGUE;
      G.list(cv, { seed: 'table' + L.asOf, kicker: 'TABELLE', sub: `${L.league.toUpperCase()} · STAND ${deDate(L.asOf)}`, head: ['#', 'Mannschaft', 'Sp', 'Tore', 'Pkt'],
        rows: L.rows.map(r => ({ cells: [r[0], r[1], r[2], r[6], r[7]], us: r[1] === L.us })), line: 'Quelle: fussball.de' }, o); } },
  { k: 'scorers', staff: 1, ic: 'ball',
    items: () => S.players().some(p => S.playerStats(p.id).g) ? [{ id: 'goals', label: t('gfx_t_scorers') }] : [],
    draw: (G, cv, id, o) => { const rows = S.players().map(p => ({ p, s: S.playerStats(p.id) })).filter(x => x.s.g).sort((a, b) => b.s.g - a.s.g || b.s.a - a.s.a).slice(0, 10);
      G.list(cv, { seed: 'scorers', kicker: 'TORJÄGER', sub: `SAISON ${seasonLbl()}`, head: ['#', 'Spieler', 'Sp', 'Vorl.', 'Tore'],
        rows: rows.map((x, i) => ({ cells: [i + 1, x.p.name, x.s.m, x.s.a, x.s.g] })), line: 'TTSC Buchen · Kreisklasse A' }, o); } },
  { k: 'award', staff: 1, ic: 'medal',
    items: () => S.seasonAwards().filter(a => a.top.length).map(a => ({ id: a.k, label: `${t('aw_' + a.k)} · ${a.top.filter(x => x.win).map(x => x.name).join(' & ')}` })),
    draw: (G, cv, id, o) => { const a = S.seasonAwards().find(x => x.k === id), w = a.top.filter(x => x.win), v = w[0].val;
      const val = a.unit === 'min' ? `${v}'` : a.unit === 'x' ? `${v}×` : String(v), lbl = { goals: 'Tore', assists: 'Vorlagen', trainings: 'Trainings', pts: 'Punkte', min: 'Minuten', x: 'Spieler des Spiels' }[a.unit];
      G.poster(cv, { seed: 'aw' + id, kicker: DE('aw_' + id).toUpperCase(), sub: `SAISON-AWARD ${seasonLbl()}`, icon: a.ic === 'tips' ? ICONS.tips : IC[a.ic], title: w.map(x => x.name).join(' & '), value: val, valueLabel: lbl, line: DE('aw_' + id + '_d') }, o); } },
  { k: 'fest', staff: 1, ic: 'star',
    items: () => feasts().map(f => ({ id: f.id, label: t('fest_' + f.id) })),
    draw: (G, cv, id, o) => { const f = feasts().find(x => x.id === id), x = festText(id, f), cap = (gfx.caption || '').trim();
      if (id === 'birthday') { if (cap) x.title = ['Alles Gute', cap]; }
      else if (cap) x.line = cap;
      if (gfx.fdate == null) gfx.fdate = S.TODAY();
      G.greeting(cv, { seed: 'fest' + id, theme: id, ...x, date: gfx.fdate ? deDate(gfx.fdate) : '' }, o); } },
  { k: 'photo', ic: 'img',
    items: () => [{ id: 'photo', label: t('gfx_t_photo') }],
    draw: (G, cv, id, o, u) => G.photoFrame(cv, { photo: o.photo, caption: gfx.caption || '', name: u.name, style: gfx.pstyle || 'club', seed: 'ph' + u.id }, o) },
  { k: 'badge', ic: 'medal',
    items: u => S.badgesOf(u.id).map(b => ({ id: b.key, label: t('bd_' + b.key) })),
    draw: (G, cv, id, o, u) => { const b = S.BADGES.find(x => x.k === id);
      G.poster(cv, { seed: 'bd' + id + u.id, kicker: 'NEUES ABZEICHEN', sub: u.name.toUpperCase(), icon: b.ic === 'tips' ? ICONS.tips : IC[b.ic], title: DE('bd_' + id), line: DE('bd_' + id + '_d') }, o); } },
  { k: 'mystats', plays: 1, ic: 'stats',
    items: u => [{ id: 'season', label: t('gfx_t_mystats') }],
    draw: (G, cv, id, o, u) => { const st = S.playerStats(u.id), mo = S.motmCounts().find(m => m.pid === u.id)?.n || 0;
      G.poster(cv, { seed: 'me' + u.id, kicker: u.id === S.me()?.id ? 'MEINE SAISON' : 'SAISONBILANZ', sub: `TTSC BUCHEN · SAISON ${seasonLbl()}`, title: u.name, stats: [[st.m, 'Spiele'], [st.g, 'Tore'], [st.a, 'Vorlagen'], [st.min + "'", 'Minuten'], [st.tRate + '%', 'Training'], [mo, 'Spieler d. Spiels']], line: `#${u.num || ''} · ${DE('pos_' + u.pos)}` }, o); } },
  { k: 'duel', ic: 'ball',
    items: u => S.duelOf(u.id).xp > 0 ? [{ id: 'mv', label: t('gfx_t_duel') }] : [],
    draw: (G, cv, id, o, u) => { const p = S.duelOf(u.id), lv = duelLevel(p.xp), lg = DUEL_LEAGUES[Math.min(p.lg, DUEL_LEAGUES.length - 1)];
      G.poster(cv, { seed: 'du' + u.id, kicker: u.id === S.me()?.id ? 'MEIN MARKTWERT' : 'MARKTWERT', sub: `DÜELLO · LEVEL ${lv}`, icon: IC.ball, title: u.name,
        value: money(marketValue(p), 'de-DE'), valueLabel: 'Marktwert', stats: [[lv, 'Level'], [p.wins || 0, 'Siege'], [p.goals || 0, 'Tore']], line: `${p.champ ? 'Bundesliga-Meister · ' : ''}Karriere: ${lg}` }, o); } },
  { k: 'mytip', ic: 'tips',
    items: u => [...S.tipMatches().filter(e => u.id === S.me()?.id && S.myTip(e.id) && !e.result).map(e => ({ id: e.id, label: `${evTitle(e)} · ${fmtDate(e.date)}` })),
      ...(S.tipTable('season').some(r => r.uid === u.id) ? [{ id: 'season', label: t('gfx_t_tiprank') }] : [])],
    draw: (G, cv, id, o, u) => {
      if (id === 'season') { const rows = S.tipTable('season'), i = rows.findIndex(r => r.uid === u.id);
        return G.poster(cv, { seed: 'tr' + u.id, kicker: 'TIPPSPIEL', sub: `SAISON ${seasonLbl()}`, icon: ICONS.tips, title: u.name, value: rows[i].points, valueLabel: `Punkte · Platz ${i + 1} von ${rows.length}`, line: `${rows[i].exact}× exakt getippt` }, o); }
      const e = S.event(id), m = S.myTip(id), sc = e.home ? `${m.us}:${m.them}` : `${m.them}:${m.us}`;
      G.poster(cv, { seed: 'tip' + id + u.id, kicker: 'MEIN TIPP', sub: `${DAYS_DE[new Date(e.date + 'T12:00:00').getDay()]}, ${deDate(e.date)} · ${e.time} UHR`, title: e.home ? `TTSC – ${e.opponent}` : `${e.opponent} – TTSC`, value: sc, valueLabel: m.joker ? 'mit Joker' : '', line: `${u.name} · Tippspiel in der TTSC-App` }, o); } },
  { k: 'iq', ic: 'bulb',
    items: u => [0, -1].filter(w => S.iqLeague(w).some(r => r.pid === u.id)).map(w => ({ id: String(w), label: w ? t('iq_last_week') : t('iq_this_week') })),
    draw: (G, cv, id, o, u) => { const rows = S.iqLeague(+id), i = rows.findIndex(r => r.pid === u.id);
      G.poster(cv, { seed: 'iq' + id + u.id, kicker: 'FUSSBALL-IQ', sub: `WOCHE AB ${deDate(S.weekStart(+id))}`, icon: IC.bulb, title: u.name, value: rows[i].points, valueLabel: `Punkte · Platz ${i + 1} von ${rows.length}`, line: 'Taktik-Spiele in der TTSC-App' }, o); } },
];
// special days for the greeting graphics. Bayram dates come from the Diyanet calendar (moon based, so a table:
// 2027 confirmed, 2028 calculated in advance — check and add the next years when they are published)
const BAYRAM = { ramazan: ['2027-03-09', '2028-02-26'], kurban: ['2027-05-16', '2028-05-05'] };
function easterIso(y) { // Gregorian Easter Sunday (anonymous algorithm)
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return `${y}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`;
}
const isoAdd = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
// each feast: the window when it is "now" (shown first in the list) and the day itself
function feasts() {
  const today = S.TODAY(), y = +today.slice(0, 4), out = [];
  const add = (id, day, from, to) => out.push({ id, day, from, to });
  for (const yy of [y, y + 1]) {
    add('xmas', `${yy}-12-24`, `${yy}-12-01`, `${yy}-12-26`);
    add('newyear', `${yy + 1}-01-01`, `${yy}-12-27`, `${yy + 1}-01-10`);
    const es = easterIso(yy); add('easter', es, isoAdd(es, -7), isoAdd(es, 1));
  }
  for (const k of ['ramazan', 'kurban']) for (const d of BAYRAM[k]) add(k, d, isoAdd(d, -3), isoAdd(d, k === 'kurban' ? 3 : 2));
  const next = {};
  for (const f of out.filter(f => f.to >= today).sort((a, b) => a.from.localeCompare(b.from))) if (!next[f.id]) next[f.id] = f;
  const list = ['xmas', 'newyear', 'easter', 'ramazan', 'kurban'].map(id => next[id] || { id }).map(f => ({ ...f, now: !!f.from && f.from <= today && today <= f.to }));
  list.sort((a, b) => (b.now - a.now) || (a.from || '9').localeCompare(b.from || '9'));
  return [...list, { id: 'jubilee', now: false }, { id: 'birthday', now: false }];
}
const festText = (id, f) => {
  const club = CLUB.name.toUpperCase(), y = +(f?.day || S.TODAY()).slice(0, 4), years = new Date().getFullYear() - CLUB.founded;
  return {
    xmas: { kicker: `${club} wünscht`, title: ['Frohe', 'Weihnachten'], sub: 'und besinnliche Feiertage', line: 'Danke an alle Spieler, Mitglieder, Fans & Sponsoren!' },
    newyear: { kicker: `${club} wünscht`, title: ['Frohes neues Jahr'], big: y, sub: 'Guten Rutsch und ein erfolgreiches Jahr!', line: 'Gemeinsam stark – auch im neuen Jahr!' },
    easter: { kicker: `${club} wünscht`, title: ['Frohe', 'Ostern'], sub: 'Schöne Feiertage an alle!', line: 'Euer ' + CLUB.name },
    ramazan: { kicker: 'Bayramınız mübarek olsun', title: ['Ramazan', 'Bayramı'], sub: 'Frohes Zuckerfest an alle, die feiern!', line: 'Euer ' + CLUB.name },
    kurban: { kicker: 'Bayramınız mübarek olsun', title: ['Kurban', 'Bayramı'], sub: 'Frohes Opferfest an alle, die feiern!', line: 'Euer ' + CLUB.name },
    jubilee: { kicker: `Seit ${CLUB.founded}`, title: ['Wir feiern'], big: `${years} Jahre`, sub: CLUB.name, line: 'Danke an alle, die den Verein tragen!' },
    birthday: { kicker: 'Happy Birthday', title: ['Alles Gute'], sub: 'zum Geburtstag!', line: 'Dein ' + CLUB.name },
  }[id];
};
const DAYS_DE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const gfxFor = u => GFX_T.filter(g => (!g.staff || S.isStaff(u)) && (!g.plays || S.isPlaying(u) || S.isAdmin(u)));
// whose personal graphic: the admin picks any club person (players only for "my season"), everyone else is himself
const gfxPeople = g => S.users().filter(x => S.ROLES.includes(x.role) && (!g.plays || S.isPlaying(x))).sort((a, b) => a.name.localeCompare(b.name));
function gfxSubject(g, u) {
  if (g.staff || !S.isAdmin(u)) return u;
  const list = gfxPeople(g); if (!list.some(x => x.id === gfx.who)) gfx.who = list.some(x => x.id === u.id) ? u.id : list[0]?.id;
  return S.user(gfx.who) || u;
}
function viewShare(_, u) {
  const card = g => { const n = g.items(gfxSubject(g, u)).length || (!g.staff && S.isAdmin(u) ? 1 : 0);
    return `<a class="card notice gfx-t ${n ? '' : 'off'}" href="${n ? '#/gfx/' + g.k : '#/share'}"><span class="notice-ic medal">${g.ic === 'tips' ? svg(ICONS.tips) : g.ic === 'stats' ? svg(ICONS.stats) : ic(g.ic)}</span><span class="grow"><b>${t('gfx_t_' + g.k)}</b><small>${n ? t('gfx_d_' + g.k) : t('gfx_nothing')}</small></span><span class="chev">›</span></a>`; };
  const list = gfxFor(u), club = list.filter(g => g.staff), mine = list.filter(g => !g.staff);
  return `<p class="small muted">${t('gfx_intro')}</p>
    ${club.length ? `<div class="sec-t">${t('gfx_club')}</div>${club.map(card).join('')}` : ''}
    <div class="sec-t">${t('gfx_mine')}</div>${mine.map(card).join('')}`;
}
function viewGfx(kind, u) {
  const g = gfxFor(u).find(x => x.k === kind); if (!g) return `<div class="card empty">–</div>`;
  const who = gfxSubject(g, u), items = g.items(who);
  const picker = !g.staff && S.isAdmin(u) ? `<label class="fld"><span>${t('gfx_for')}</span><select id="gw" data-act-change="gfx-who">${gfxPeople(g).map(x => `<option value="${x.id}" ${x.id === who.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : '';
  if (!items.length) return `<h2 class="gfx-title">${t('gfx_t_' + g.k)}</h2>${picker}<div class="card empty">${t('gfx_nothing')}</div>`;
  if (!items.some(x => x.id === gfx.item)) gfx.item = items[0].id;
  setTimeout(() => drawGfx(g, u));
  return `<h2 class="gfx-title">${t('gfx_t_' + g.k)}</h2>${picker}
    ${items.length > 1 ? `<label class="fld"><select id="gi" data-act-change="gfx-item">${items.map(x => `<option value="${x.id}" ${x.id === gfx.item ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label>` : ''}
    <div class="seg" id="gf">${['story', 'post'].map(f => `<button class="${gfx.format === f ? 'on' : ''}" data-act="gfx-format" data-v="${f}">${f === 'story' ? 'Story 9:16' : 'Post 4:5'}</button>`).join('')}</div>
    <div class="gfx-wrap"><canvas id="gc"></canvas></div>
    ${(CLUB.slogans || []).length ? `<div class="seg gfx-slo"><span>${t('gfx_slogan')}</span>${['none', ...CLUB.slogans].map(v => `<button class="${(gfxSlogan() || 'none') === v ? 'on' : ''}" data-act="gfx-slogan" data-v="${esc(v)}">${v === 'none' ? t('gfx_slogan_none') : esc(v)}</button>`).join('')}</div>` : ''}
    <label class="btn block"><input type="file" accept="image/*" id="gp" hidden>${ic('img')} ${t('gfx_photo')}</label>
    ${gfx.photo ? `<button class="btn danger-ghost block" data-act="gfx-nophoto">${ic('x')} ${t('gfx_nophoto')}</button>` : ''}
    ${g.k === 'photo' ? `<div class="seg">${['club', 'plain'].map(v => `<button class="${(gfx.pstyle || 'club') === v ? 'on' : ''}" data-act="gfx-pstyle" data-v="${v}">${t('story_style_' + v)}</button>`).join('')}</div>
      <label class="fld"><input id="gcap" maxlength="120" placeholder="${t('story_cap_ph')}" value="${esc(gfx.caption || '')}"></label>` : ''}
    ${g.k === 'fest' ? `<label class="fld"><span>${t(gfx.item === 'birthday' ? 'fest_name' : 'fest_line')}</span><input id="gcap" maxlength="${gfx.item === 'birthday' ? 40 : 90}" placeholder="${esc(gfx.item === 'birthday' ? t('fest_name_ph') : festText(gfx.item, feasts().find(x => x.id === gfx.item))?.line || '')}" value="${esc(gfx.caption || '')}"></label>` : ''}
    ${g.k === 'fest' ? `<label class="fld"><span>${t('fest_date')}</span><input id="gdate" type="date" value="${esc(gfx.fdate ?? S.TODAY())}"></label>` : ''}
    <p class="small muted">${t('gfx_hint')}</p>
    <button class="btn block" data-act="gfx-story">${ic('img')} ${t('story_from_gfx')}</button>
    <div class="sheet-btns" id="gfx-btns"><button class="btn" data-act="gfx-save">${ic('down')} ${t('gfx_save')}</button><button class="btn primary" data-act="gfx-share">${ic('share')} ${t('gfx_share')}</button></div>${jumpShare('gfx-btns')}`;
}
// small floating hint at the bottom while the share button is below the screen; tap scrolls down to it
function jumpShare(target) {
  setTimeout(() => {
    const el = document.getElementById(target), j = $('#jump-share'); if (!el || !j) return;
    const io = new IntersectionObserver(([e]) => j.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top > 0));
    io.observe(el); j.onclick = () => el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  return `<button class="jump-share" id="jump-share" type="button">${t('jump_share')} <span>↓</span></button>`;
}
async function drawGfx(g, u) {
  const cv = $('#gc'); if (!cv) return;
  const G = await import('./share.js'); await G.ready(); G.setSlogan(gfxSlogan());
  const e = S.event(gfx.item);
  if ((g.k === 'pre' || g.k === 'end') && e && !(gfx.item in oppLogos)) {
    oppLogos[gfx.item] = null; const url = await S.clubLogo(e.opponent).catch(() => null);
    if (url) oppLogos[gfx.item] = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = url; });
  }
  g.draw(G, cv, gfx.item, { format: gfx.format, photo: gfx.photo }, gfxSubject(g, u));
  const gd = $('#gdate'); if (gd) gd.oninput = () => { gfx.fdate = gd.value; g.draw(G, cv, gfx.item, { format: gfx.format, photo: gfx.photo }, gfxSubject(g, u)); };
  const cap = $('#gcap'); if (cap) cap.oninput = () => { gfx.caption = cap.value; g.draw(G, cv, gfx.item, { format: gfx.format, photo: gfx.photo }, gfxSubject(g, u)); };
  const p = $('#gp'); if (p) p.onchange = ev => { const f = ev.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { gfx.photo = i; render(); }; i.src = URL.createObjectURL(f); };
  gfx.name = `ttsc-${g.k}-${gfx.item}-${gfx.format}.png`.replace(/[^a-z0-9.-]/gi, '-');
}

// ---------- stories: club only, 24 hours ----------
const firstName = n => esc((n || '').split(' ')[0]);
const clubAv = (cls = '') => `<span class="av club-av ${cls}"><img src="${CLUB.crest}" alt=""></span>`;
function storyRow(u) {
  const gs = S.storyGroups(), circle = g => { const p = S.user(g.uid) || { name: g.name, role: 'member' }, open = g.list.find(s => !S.storySeen(s.id)) || g.list[0];
    return `<a class="st-c ${g.unseen ? 'new' : ''}" href="#/story/${open.id}"><span class="st-av">${g.club ? clubAv() : avatar(p)}</span><small>${g.club ? esc(CLUB.short) : g.uid === u.id ? t('story_mine') : firstName(g.name)}</small></a>`; };
  return `<div class="st-row"><a class="st-c add" href="#/story-new"><span class="st-av">${avatar(u)}<i>+</i></span><small>${t('story_add')}</small></a>${gs.map(circle).join('')}</div>`;
}
const ago = iso => { const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); return m < 60 ? t('story_min', { n: m }) : t('story_h', { n: Math.round(m / 60) }); };
// the order of people is kept while watching (seen ones would otherwise move to the back)
let stTimer = null, stStart = 0, stOrder = [];
const STORY_MS = 6000;
function viewStory(id, u) {
  const s = S.story(id); if (!s) { setTimeout(() => { location.hash = '#/'; }); return ''; }
  const g = S.storyGroups().find(x => x.uid === (s.club ? 'club' : s.uid)), list = g ? g.list : [s], i = list.findIndex(x => x.id === id), own = s.uid === u.id;
  const reacts = S.storyReactions(id), sum = S.STORY_EMOJI.map(e => [e, reacts.filter(r => r.emoji === e).length]).filter(x => x[1]);
  const foot = own
    ? `<button class="st-btn" data-act="story-viewers" data-id="${id}">👁 ${S.storyViewers(id).length}${sum.length ? ' · ' + sum.map(([e, n]) => e + n).join(' ') : ''}</button><button class="st-btn" data-act="story-del" data-id="${id}">${ic('x')}</button>`
    : `<div class="st-emo">${S.STORY_EMOJI.map(e => `<button class="${S.myReaction(id) === e ? 'on' : ''}" data-act="story-react" data-id="${id}" data-v="${e}">${e}</button>`).join('')}</div>
      ${S.isAdmin(u) ? `<button class="st-btn" data-act="story-del" data-id="${id}">${ic('x')}${S.reportCount(id) ? ' ⚠ ' + S.reportCount(id) : ''}</button>` : `<button class="st-btn" data-act="story-report" data-id="${id}" ${S.reported(id) ? 'disabled' : ''}>${S.reported(id) ? t('story_reported') : ic('warn')}</button>`}`;
  if (!(lastRoute || '').startsWith('story/')) stOrder = S.storyGroups().map(x => x.uid);
  setTimeout(() => storyOpen(s));
  return `<div class="story-view" data-keep data-id="${id}">
    <div class="st-bars">${list.map((x, j) => `<i class="${j < i ? 'done' : ''}"><b ${j === i ? 'id="st-bar"' : ''}></b></i>`).join('')}</div>
    <div class="st-top">${s.club ? clubAv('sm') : avatar(S.user(s.uid) || { name: s.name, role: 'member' }, 'sm')}<b>${esc(s.club ? CLUB.name : s.name)}</b><small>${ago(s.at)}</small><button class="st-x" data-act="story-close" aria-label="${t('close')}">×</button></div>
    <div class="st-stage"><img id="st-img" alt="${esc(s.caption)}"><canvas id="st-cv" hidden></canvas><div class="st-load">…</div></div>
    <button class="st-tap l" data-act="story-prev" aria-label="‹"></button><button class="st-tap r" data-act="story-next" aria-label="›"></button>
    <div class="st-foot">${foot}</div></div>`;
}
async function storyOpen(s) {
  clearTimeout(stTimer);
  const img = $('#st-img'), cv = $('#st-cv'); if (!img) return;
  if (s.demo) { const G = await import('./share.js'); await G.ready(); G.photoFrame(cv, { caption: s.caption, name: s.name, seed: s.id }); cv.hidden = false; img.hidden = true; }
  else { const url = await S.storyUrl(s); if (!url) { $('.st-load').textContent = t('story_fail'); return; } img.src = url; await img.decode().catch(() => {}); }
  if ($('.story-view')?.dataset.id !== s.id) return;
  $('.st-load')?.remove();
  S.markStorySeen(s.id);
  const bar = $('#st-bar'); if (bar) { bar.style.transition = 'none'; bar.style.width = '0'; bar.offsetWidth; bar.style.transition = `width ${STORY_MS}ms linear`; bar.style.width = '100%'; }
  stStart = Date.now(); stTimer = setTimeout(() => storyStep(1), STORY_MS);
}
function storyPause() { clearTimeout(stTimer); const bar = $('#st-bar'); if (bar) { const w = getComputedStyle(bar).width; bar.style.transition = 'none'; bar.style.width = w; } }
// next / previous: inside one person's stories, then the next person; past the end back home
function storyStep(d) {
  clearTimeout(stTimer);
  const id = $('.story-view')?.dataset.id; if (!id) return;
  const all = S.storyGroups(), gs = [...stOrder.map(uid => all.find(g => g.uid === uid)).filter(Boolean), ...all.filter(g => !stOrder.includes(g.uid))];
  const s = S.story(id), gi = gs.findIndex(g => g.uid === (s?.club ? 'club' : s?.uid));
  if (gi < 0) { location.hash = '#/'; return; }
  const list = gs[gi].list, i = list.findIndex(x => x.id === id);
  let next = list[i + d];
  if (!next) { const g2 = gs[gi + d]; next = g2 ? (d > 0 ? (g2.list.find(x => !S.storySeen(x.id)) || g2.list[0]) : g2.list[g2.list.length - 1]) : null; }
  if (next) location.hash = '#/story/' + next.id; else if (d > 0) location.hash = '#/'; else storyOpen(s);
}
function viewersSheet(id) {
  const v = S.storyViewers(id), rs = S.storyReactions(id);
  sheet(`<h3>👁 ${v.length} · ${t('story_viewers')}</h3><section class="card list">${v.length ? v.map(x => `<div class="row"><span class="grow">${esc(x.name)}</span><span>${rs.find(r => r.uid === x.uid)?.emoji || ''}</span></div>`).join('') : `<div class="row muted">${t('story_noviews')}</div>`}</section>
    <div class="sheet-btns"><button class="btn" data-act="close-sheet">${t('close')}</button></div>`);
}
// new story editor: photo (tap the middle or the button), zoom and drag, filters, texts and stickers you drag
// with a finger (two fingers resize), club frame or plain; posted for 24 hours
const stNew = { src: null, photo: null, style: 'club', caption: '', zoom: 1, ox: 0, oy: 0, filter: 'none', bright: 0, contrast: 0, layers: [], sel: -1, tab: 'photo' };
const STICKERS = ['⚽', '🔥', '👏', '💪', '🏆', '🙌', '❤️', '😂', '🎉', '⭐', '🥅', '🇹🇷', '🇩🇪'];
const SWATCH = ['#ffffff', '#000000', '#C8102E', '#f2c14e', '#1f8a4c', '#2f6fd6'];
function viewStoryNew(_, u) {
  setTimeout(() => storyEditor(u));
  return `<div class="story-edit" data-keep>
    <div class="se-stage"><div class="se-cv"><canvas id="sc"></canvas>
      <label class="se-pick" id="se-pick" ${stNew.src ? 'hidden' : ''}><input type="file" accept="image/*" id="sp" hidden><span>${ic('img')}</span><b>${t('story_pick')}</b></label></div></div>
    <p class="small muted center" id="se-hint" ${stNew.src ? '' : 'hidden'}>${t('se_hint')}</p>
    <div class="seg se-tabs" id="se-tabs">${['photo', 'filter', 'text', 'sticker'].map(k => `<button data-v="${k}" class="${stNew.tab === k ? 'on' : ''}">${t('se_' + k)}</button>`).join('')}</div>
    <div id="se-panel" class="se-panel"></div>
    <div id="se-sel" class="se-panel"></div>
    ${S.canClub(u) ? `<label class="chip club-toggle"><input type="checkbox" id="sclub" ${stNew.club ? 'checked' : ''}> ${clubAv('sm')} ${t('story_as_club', { c: esc(CLUB.name) })}</label>` : ''}
    <button class="btn primary block" id="spost" ${stNew.src ? '' : 'disabled'}>${ic('share')} ${t('story_post')}</button>
    <p class="small muted">${t('story_rules')}</p>${jumpShare('spost')}</div>`;
}
async function storyEditor(u) {
  const cv = $('#sc'); if (!cv) return;
  const G = await import('./share.js'); await G.ready();
  let boxes = [];
  const draw = (sel = stNew.sel) => { G.photoFrame(cv, { photo: stNew.photo, caption: stNew.caption, name: u.name, style: stNew.style, seed: 'st' + u.id, zoom: stNew.zoom, ox: stNew.ox, oy: stNew.oy }); boxes = G.drawLayers(cv, stNew.layers, sel); };
  let ft = null;
  const refilter = () => { clearTimeout(ft); ft = setTimeout(() => { if (stNew.src) { stNew.photo = G.filtered(stNew.src, stNew); draw(); } }, 80); };
  const lastMatch = S.pastEvents().find(e => e.type === 'match' && e.result);
  const range = (id, min, max, step, val) => `<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const panel = () => {
    const P = $('#se-panel'); if (!P) return;
    if (stNew.tab === 'photo') P.innerHTML = `
      <label class="btn sm"><input type="file" accept="image/*" id="sp2" hidden>${ic('img')} ${t('se_change')}</label>
      <div class="seg" id="se-style">${['club', 'plain'].map(v => `<button data-v="${v}" class="${stNew.style === v ? 'on' : ''}">${t('story_style_' + v)}</button>`).join('')}</div>
      <label class="fld"><span>${t('se_caption')}</span><input id="scap" maxlength="120" placeholder="${t('story_cap_ph')}" value="${esc(stNew.caption)}"></label>
      <label class="fld"><span>${t('se_zoom')}</span>${range('se-zoom', 1, 3, 0.01, stNew.zoom)}</label>`;
    if (stNew.tab === 'filter') P.innerHTML = `
      <div class="chips se-filters">${G.FILTERS.map(f => `<button class="chip ${stNew.filter === f ? 'on' : ''}" data-f="${f}">${t('filt_' + f)}</button>`).join('')}</div>
      <label class="fld"><span>${t('se_bright')}</span>${range('se-bright', -50, 50, 1, stNew.bright)}</label>
      <label class="fld"><span>${t('se_contrast')}</span>${range('se-contrast', -50, 50, 1, stNew.contrast)}</label>`;
    if (stNew.tab === 'text') P.innerHTML = `
      <div class="se-row"><input id="se-txt" maxlength="60" placeholder="${t('se_text_ph')}"><button class="btn primary sm" id="se-add">${t('se_add')}</button></div>
      <label class="chip"><input type="checkbox" id="se-bg"> ${t('se_bg')}</label>`;
    if (stNew.tab === 'sticker') P.innerHTML = `
      <div class="se-emo">${STICKERS.map(e => `<button data-e="${e}">${e}</button>`).join('')}</div>
      <div class="chips">${[['crest', t('se_crest')], ['pill:MATCHDAY', 'MATCHDAY'], ['pill:SIEG!', 'SIEG!'], ['pill:TTSC BUCHEN', 'TTSC BUCHEN'],
        ...(lastMatch ? [['pill:' + (lastMatch.home ? `TTSC ${lastMatch.result.us}:${lastMatch.result.them} ${lastMatch.opponent}` : `${lastMatch.opponent} ${lastMatch.result.them}:${lastMatch.result.us} TTSC`), t('se_score')]] : [])]
        .map(([k, l]) => `<button class="chip" data-k="${esc(k)}">${esc(l)}</button>`).join('')}</div>`;
    bind();
  };
  // controls of the picked layer: size, colour, remove
  const selPanel = () => {
    const P = $('#se-sel'); if (!P) return; const l = stNew.layers[stNew.sel];
    P.hidden = !l; if (!l) { P.innerHTML = ''; return; }
    P.innerHTML = `<div class="se-row"><b class="grow">${t('se_size')}</b><button class="btn sm danger-ghost" id="se-del">${ic('x')} ${t('se_del')}</button></div>
      ${range('se-size', 0.3, 3, 0.01, l.s)}
      ${l.t === 'text' ? `<div class="se-sw">${SWATCH.map(c => `<button style="background:${c}" data-c="${c}" class="${l.color === c ? 'on' : ''}"></button>`).join('')}</div>` : ''}`;
    $('#se-size').oninput = ev => { l.s = +ev.target.value; draw(); };
    $('#se-del').onclick = () => { stNew.layers.splice(stNew.sel, 1); stNew.sel = -1; selPanel(); draw(); };
    P.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { l.color = b.dataset.c; selPanel(); draw(); }; });
  };
  const addLayer = l => { stNew.layers.push({ x: 0.5, y: 0.3 + 0.07 * (stNew.layers.length % 6), s: 1, ...l }); stNew.sel = stNew.layers.length - 1; selPanel(); draw(); };
  const pick = f => { if (!f) return; const i = new Image(); i.onload = () => { stNew.src = i; stNew.zoom = 1; stNew.ox = stNew.oy = 0; stNew.photo = G.filtered(i, stNew);
    $('#se-pick').hidden = true; $('#se-hint').hidden = false; $('#spost').disabled = false; draw(); }; i.src = URL.createObjectURL(f); };
  function bind() {
    const on = (sel, ev, fn) => { const e = $(sel); if (e) e[ev] = fn; };
    on('#sp2', 'onchange', ev => pick(ev.target.files[0]));
    on('#se-style', 'onclick', ev => { const b = ev.target.closest('button'); if (b) { stNew.style = b.dataset.v; panel(); draw(); } });
    on('#scap', 'oninput', ev => { stNew.caption = ev.target.value; draw(); });
    on('#se-zoom', 'oninput', ev => { stNew.zoom = +ev.target.value; draw(); });
    on('#se-bright', 'oninput', ev => { stNew.bright = +ev.target.value; refilter(); });
    on('#se-contrast', 'oninput', ev => { stNew.contrast = +ev.target.value; refilter(); });
    document.querySelectorAll('.se-filters [data-f]').forEach(b => { b.onclick = () => { stNew.filter = b.dataset.f; panel(); refilter(); }; });
    on('#se-add', 'onclick', () => { const v = $('#se-txt').value.trim(); if (!v) return; addLayer({ t: 'text', v, color: '#ffffff', bg: $('#se-bg').checked ? 'rgba(200,16,46,.92)' : null }); $('#se-txt').value = ''; });
    document.querySelectorAll('.se-emo [data-e]').forEach(b => { b.onclick = () => addLayer({ t: 'emoji', v: b.dataset.e }); });
    document.querySelectorAll('#se-panel [data-k]').forEach(b => { b.onclick = () => { const k = b.dataset.k; addLayer(k === 'crest' ? { t: 'crest' } : { t: 'pill', v: k.slice(5) }); }; });
  }
  $('#sp').onchange = ev => pick(ev.target.files[0]);
  $('#se-tabs').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; stNew.tab = b.dataset.v; $('#se-tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); panel(); };
  // finger: drag a layer (or the photo when no layer is hit); two fingers resize the layer (or zoom the photo)
  const pts = new Map(); let drag = null;
  const pos = ev => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * cv.width, y: (ev.clientY - r.top) / r.height * cv.height }; };
  cv.style.touchAction = 'none';
  cv.onpointerdown = ev => {
    if (!stNew.src) { $('#sp').click(); return; }
    cv.setPointerCapture(ev.pointerId); const p = pos(ev); pts.set(ev.pointerId, p);
    if (pts.size === 2) { const [a, b] = [...pts.values()], l = stNew.layers[stNew.sel]; drag = { pinch: Math.hypot(a.x - b.x, a.y - b.y), base: l ? l.s : stNew.zoom }; return; }
    let hit = -1; for (let i = boxes.length - 1; i >= 0; i--) { const b = boxes[i]; if (p.x >= b.x - 20 && p.x <= b.x + b.w + 20 && p.y >= b.y - 20 && p.y <= b.y + b.h + 20) { hit = i; break; } }
    if (hit !== stNew.sel) { stNew.sel = hit; selPanel(); }
    drag = hit >= 0 ? { layer: hit, dx: p.x / cv.width - stNew.layers[hit].x, dy: p.y / cv.height - stNew.layers[hit].y } : { photo: true, sx: p.x, sy: p.y, ox: stNew.ox, oy: stNew.oy };
    draw();
  };
  cv.onpointermove = ev => {
    if (!pts.has(ev.pointerId) || !drag) return; const p = pos(ev); pts.set(ev.pointerId, p);
    if (drag.pinch && pts.size === 2) { const [a, b] = [...pts.values()], k = Math.hypot(a.x - b.x, a.y - b.y) / drag.pinch, l = stNew.layers[stNew.sel];
      if (l) l.s = Math.max(0.3, Math.min(3, drag.base * k)); else stNew.zoom = Math.max(1, Math.min(3, drag.base * k)); draw(); return; }
    if (drag.layer != null) { const l = stNew.layers[drag.layer]; l.x = Math.max(0, Math.min(1, p.x / cv.width - drag.dx)); l.y = Math.max(0, Math.min(1, p.y / cv.height - drag.dy)); }
    else if (drag.photo) { stNew.ox = drag.ox + (p.x - drag.sx) / cv.width; stNew.oy = drag.oy + (p.y - drag.sy) / cv.height; }
    draw();
  };
  cv.onpointerup = cv.onpointercancel = ev => { pts.delete(ev.pointerId); if (!pts.size) { drag = null; const z = $('#se-zoom'); if (z) z.value = stNew.zoom; const sz = $('#se-size'); if (sz && stNew.layers[stNew.sel]) sz.value = stNew.layers[stNew.sel].s; } };
  $('#spost').onclick = async () => {
    const b = $('#spost'); b.disabled = true; b.textContent = '…';
    draw(-1);
    try { await S.postStory(await G.toJpeg(cv), [stNew.caption, ...stNew.layers.filter(l => l.t === 'text').map(l => l.v)].join(' ').trim().slice(0, 200), !!$('#sclub')?.checked);
      Object.assign(stNew, { src: null, photo: null, caption: '', zoom: 1, ox: 0, oy: 0, filter: 'none', bright: 0, contrast: 0, layers: [], sel: -1, tab: 'photo' }); toast(t('story_posted')); location.hash = '#/'; }
    catch (e) { draw(); b.disabled = false; b.innerHTML = `${ic('share')} ${t('story_post')}`; toast(t('story_fail')); }
  };
  panel(); selPanel(); draw();
}

// ---------- club album: photos kept for good (club stories land here too); feeds the presentations ----------
function viewAlbum(_, u) {
  const can = S.canClub(u), list = S.album(), months = {};
  list.forEach(a => (months[a.day.slice(0, 7)] ||= []).push(a));
  setTimeout(() => {
    document.querySelectorAll('img[data-album]').forEach(async img => { const a = list.find(x => x.id === img.dataset.album); const url = a && await S.albumUrl(a); if (url) img.src = url; });
    const f = $('#alf'); if (f) f.onchange = async ev => { const files = [...ev.target.files].slice(0, 20); if (!files.length) return; toast(t('album_uploading', { n: files.length }));
      for (const file of files) { try { await S.addAlbum(await photoJpeg(file, 1600), '', $('#ald')?.value || S.TODAY()); } catch (e) { toast(t('story_fail')); break; } }
      toast(t('album_added', { n: files.length })); render(); };
  });
  const mName = m => new Date(m + '-15').toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
  return `<p class="small muted">${t('album_hint')}</p>
    ${can ? `<div class="al-add"><label class="btn primary"><input type="file" accept="image/*" multiple id="alf" hidden>${ic('img')} ${t('album_upload')}</label><label class="fld"><span>${t('album_day')}</span><input type="date" id="ald" value="${S.TODAY()}"></label></div>` : ''}
    ${list.length ? Object.entries(months).map(([m, arr]) => `<div class="sec-t">${mName(m)}</div><div class="al-grid">${arr.map(a => `<button class="al-ph" data-act="al-open" data-id="${a.id}"><img data-album="${a.id}" alt="${esc(a.caption)}"></button>`).join('')}</div>`).join('')
      : `<div class="card empty">${t('album_empty')}</div>`}
    ${S.isAdmin(u) ? clubPostersCard() : ''}`;
}
// a photo file as a JPEG of at most max px on the long side
function photoJpeg(file, max) {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas');
    c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.toBlob(b => b ? ok(b) : no(), 'image/jpeg', 0.85); }; i.onerror = no; i.src = URL.createObjectURL(file); });
}
function albumSheet(id, u) {
  const a = S.album().find(x => x.id === id); if (!a) return;
  sheet(`<img class="al-big" id="alb" alt=""><p class="small muted">${fmtDate(a.day)}${a.caption ? ' · ' + esc(a.caption) : ''}</p>
    <div class="sheet-btns">${S.isAdmin(u) || a.by === u.id ? `<button class="btn danger-ghost" data-act="al-del" data-id="${a.id}">${ic('x')} ${t('album_delete')}</button>` : ''}<button class="btn" data-act="close-sheet">${t('close')}</button></div>`);
  S.albumUrl(a).then(url => { const im = $('#alb'); if (im && url) im.src = url; });
}
// admin: who may post as the club and make presentations
function clubPostersCard() {
  const on = new Set(S.clubPosters()), people = S.users().filter(x => S.ROLES.includes(x.role) && x.role !== 'admin').sort((a, b) => a.name.localeCompare(b.name));
  return `<div class="sec-t">${t('club_posters')}</div><p class="small muted">${t('club_posters_hint', { c: esc(CLUB.name) })}</p>
    <section class="card list">${people.map(x => `<label class="row"><span class="grow">${esc(x.name)}<small>${t('role_' + x.role)}</small></span><input type="checkbox" data-act="cp-toggle" data-id="${x.id}" ${on.has(x.id) ? 'checked' : ''}></label>`).join('')}</section>`;
}

// ---------- presentations: season review, Christmas party … from a date range ----------
const dk = { from: null, to: null, title: '', closing: '', off: new Set(), deck: null, i: 0 };
function viewDeck(_, u) {
  if (!S.canClub(u)) return `<div class="card empty locked">${ic('lock')} ${t('no_access')}</div>`;
  const today = S.TODAY(), dec = today.slice(5, 7) === '12';
  dk.from ||= S.awardSeason(); dk.to ||= today;
  dk.title ||= dec ? `Weihnachtsfeier ${today.slice(0, 4)}` : `Saisonrückblick ${S.awardSeason().slice(0, 4)}/${+S.awardSeason().slice(2, 4) + 1}`;
  dk.closing ||= dec ? 'Frohe Weihnachten und danke für alles!' : 'Danke an alle Spieler, Trainer, Helfer und Sponsoren!';
  const D = buildDeckNow();
  const kinds = [...new Set(D.slides.map(x => x.k)), ...[...dk.off]].filter((k, i, a) => a.indexOf(k) === i);
  setTimeout(async () => {
    const box = $('#dk-prev'); if (!box) return; const M = DK;
    box.innerHTML = dk.deck.slides.map((x, i) => `<button class="dk-thumb" data-act="dk-play" data-i="${i}"><div class="dk-scale">${M.slideHtml(x)}</div></button>`).join(''); M.fillPhotos(box);
    const pf = $('#dkp'); if (pf) pf.onchange = async ev => { const files = [...ev.target.files].slice(0, 20); if (!files.length) return; toast(t('album_uploading', { n: files.length }));
      const day = dk.to < S.TODAY() ? dk.to : S.TODAY(); let n = 0;
      for (const file of files) { try { await S.addAlbum(await photoJpeg(file, 1600), '', day); n++; } catch (e) { toast(t('story_fail')); break; } }
      if (n) toast(t('album_added', { n })); render(); };
    ['#dkt', '#dkc', '#dkf', '#dkto'].forEach(id => { const e = $(id); if (e) e.onchange = () => { dk.title = $('#dkt').value; dk.closing = $('#dkc').value; dk.from = $('#dkf').value; dk.to = $('#dkto').value; render(); }; });
  });
  return `<p class="small muted">${t('deck_hint')}</p>
    <section class="card dk-form"><label class="fld"><span>${t('deck_title')}</span><input id="dkt" maxlength="60" value="${esc(dk.title)}"></label>
      <div class="two"><label class="fld"><span>${t('deck_from')}</span><input type="date" id="dkf" value="${dk.from}"></label><label class="fld"><span>${t('deck_to')}</span><input type="date" id="dkto" value="${dk.to}"></label></div>
      <label class="fld"><span>${t('deck_closing')}</span><input id="dkc" maxlength="120" value="${esc(dk.closing)}"></label></section>
    <div class="sec-t">${t('deck_slides', { n: D.slides.length })}</div>
    <div class="chips dk-kinds">${DK.KINDS.filter(k => kinds.includes(k) || k === 'photos').map(k => `<button class="chip ${dk.off.has(k) ? '' : 'on'}" data-act="dk-kind" data-v="${k}">${t('dk_' + k)}${k === 'photos' ? ` (${D.data.photos.length})` : ''}</button>`).join('')}</div>
    <section class="card dk-photo-add"><p class="small muted">${t('deck_photo_hint', { n: D.data.photos.length })}</p>
      <label class="btn primary"><input type="file" accept="image/*" multiple id="dkp" hidden>${ic('img')} ${t('album_upload')}</label></section>
    <div class="dk-prev" id="dk-prev"></div>
    <div class="dk-btns"><button class="btn primary" data-act="dk-play" data-i="0">${svg(ICONS.deck)} ${t('deck_play')}</button>
      <button class="btn" data-act="dk-pdf">${ic('print')} PDF</button><button class="btn" data-act="dk-pptx">${ic('down')} PowerPoint</button></div>
    ${S.isAdmin(u) ? clubPostersCard() : ''}`;
}
function buildDeckNow() { dk.deck = DK.buildDeck({ from: dk.from, to: dk.to, title: dk.title, closing: dk.closing, off: dk.off }); return dk.deck; }
async function deckPlay(start) {
  const M = DK, sl = dk.deck.slides; dk.i = Math.max(0, Math.min(sl.length - 1, start));
  let el = $('#dk-play'); if (!el) { el = document.createElement('div'); el.id = 'dk-play'; el.className = 'dk-play'; document.body.appendChild(el); }
  const show = () => { el.innerHTML = `<div class="dk-stage"><div class="dk-fit">${M.slideHtml(sl[dk.i])}</div></div>
      <div class="dk-ctl"><button data-dk="-1">‹</button><span>${dk.i + 1} / ${sl.length}</span><button data-dk="1">›</button><button data-dk="x">×</button></div>`;
    fit(); M.fillPhotos(el); };
  const fit = () => { const f = el.querySelector('.dk-fit'); if (f) f.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / 1280, innerHeight / 720)})`; };
  const go = d => { dk.i = Math.max(0, Math.min(sl.length - 1, dk.i + d)); show(); };
  const close = () => { document.removeEventListener('keydown', key); removeEventListener('resize', fit); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); el.remove(); };
  const key = ev => { if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(ev.key)) go(1); else if (['ArrowLeft', 'PageUp'].includes(ev.key)) go(-1); else if (ev.key === 'Escape') close(); };
  el.onclick = ev => { const b = ev.target.closest('[data-dk]'); if (b) { b.dataset.dk === 'x' ? close() : go(+b.dataset.dk); return; } go(ev.clientX > innerWidth / 3 ? 1 : -1); };
  document.addEventListener('keydown', key); addEventListener('resize', fit);
  el.requestFullscreen?.().catch(() => {}); show();
}
async function deckPdf() {
  const M = DK;
  let el = $('#dk-print'); if (!el) { el = document.createElement('div'); el.id = 'dk-print'; document.body.appendChild(el); }
  el.innerHTML = dk.deck.slides.map(x => `<div class="dk-page">${M.slideHtml(x)}</div>`).join('');
  await M.fillPhotos(el); await Promise.all([...el.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  document.body.classList.add('printing-deck'); window.print();
  setTimeout(() => { document.body.classList.remove('printing-deck'); el.remove(); }, 800);
}
async function deckPptx(b) {
  b.disabled = true; const old = b.innerHTML; b.textContent = '…';
  try { const M = DK, G = await import('./share.js'), blob = await M.toPptx(dk.deck, dk.title);
    await G.shareBlob(blob, `${dk.title.replace(/[^\w\- ]+/g, '').trim() || 'Praesentation'}.pptx`, 'application/vnd.openxmlformats-officedocument.presentationml.presentation'); }
  catch (e) { toast(t('story_fail')); }
  b.disabled = false; b.innerHTML = old;
}

// ---------- coach's tasks ----------
// players: their tasks (open first) with "done" or an amount; coaches and admin: all tasks with progress, and new tasks
const taskLine = k => [k.target != null ? `${t('task_target')} ${k.target} ${esc(k.unit)}` : '', k.due ? `${t('task_due')} ${fmtDate(k.due)}` : ''].filter(Boolean).join(' · ');
function viewTasks(_, u) {
  const staff = u.role === 'coach' || u.role === 'admin', list = S.tasksFor(u);
  if (staff) {
    return `<button class="btn primary block" data-act="task-new">${ic('pen')} ${t('task_new')}</button>
      ${list.length ? `<section class="card list">${list.map(k => { const ps = S.taskPlayers(k), done = ps.filter(p => S.taskDoneBy(k, p.id)).length;
        return `<a class="row" href="#/task/${k.id}"><span class="grow"><b>${esc(k.title)}</b><small>${k.players ? t('task_some', { n: ps.length }) : t('task_all')}${taskLine(k) ? ' · ' + taskLine(k) : ''}</small></span><span class="task-prog"><b>${done}</b>/${ps.length}</span><span class="chev">›</span></a>`; }).join('')}</section>`
        : `<div class="card empty">${t('task_none_staff')}</div>`}`;
  }
  if (!list.length) return `<div class="card empty">${t('task_none')}</div>`;
  const card = k => { const a = S.taskAnswer(k.id, u.id), ok = S.taskDoneBy(k, u.id), late = k.due && k.due < S.TODAY() && !ok;
    return `<section class="card task ${ok ? 'done' : ''}"><div class="task-h"><b>${esc(k.title)}</b>${ok ? `<span class="pill ok">${ic('check')} ${t('task_done')}</span>` : late ? `<span class="pill">${t('task_late')}</span>` : ''}</div>
      ${k.body ? `<p class="small">${esc(k.body)}</p>` : ''}${taskLine(k) ? `<p class="small muted">${taskLine(k)}</p>` : ''}
      ${k.target != null && a ? `<div class="bar"><i style="width:${Math.min(100, Math.round((a.amount || 0) / k.target * 100))}%"></i></div><p class="small muted">${a.amount || 0} / ${k.target} ${esc(k.unit)}</p>` : ''}
      ${a?.note ? `<p class="small muted">“${esc(a.note)}”</p>` : ''}
      <div class="task-btns"><button class="btn ${ok ? '' : 'primary'}" data-act="task-answer" data-tid="${k.id}">${k.target != null ? `${ic('pen')} ${t('task_enter')}` : ok ? `${ic('pen')} ${t('task_change')}` : `${ic('check')} ${t('task_mark')}`}</button>
      ${a ? `<button class="btn" data-act="task-undo" data-tid="${k.id}">${t('task_undo')}</button>` : ''}</div></section>`; };
  const open = list.filter(k => !S.taskDoneBy(k, u.id)), done = list.filter(k => S.taskDoneBy(k, u.id));
  return open.map(card).join('') + (done.length ? `<div class="sec-t">${t('task_done_list')}</div>${done.map(card).join('')}` : '');
}
function viewTask(id, u) {
  const k = S.task(id); if (!k) return `<div class="card empty">–</div>`;
  if (u.role !== 'coach' && u.role !== 'admin') { location.hash = '#/tasks'; return ''; }
  const ps = S.taskPlayers(k), row = p => { const a = S.taskAnswer(k.id, p.id), ok = S.taskDoneBy(k, p.id);
    return `<a class="row" href="#/p/${p.id}">${avatar(p, 'sm')}<span class="grow">${esc(p.name)}${a?.note ? `<small>“${esc(a.note)}”</small>` : ''}</span>${a ? (k.target != null ? `<b class="${ok ? 'ok-t' : ''}">${a.amount || 0}${k.unit ? ' ' + esc(k.unit) : ''}</b>` : `<span class="pill ok">${ic('check')}</span>`) : `<small class="muted">${t('task_open')}</small>`}</a>`; };
  const sorted = ps.slice().sort((a, b) => ((S.taskAnswer(k.id, b.id)?.amount ?? (S.taskAnswer(k.id, b.id) ? 1 : -1)) - (S.taskAnswer(k.id, a.id)?.amount ?? (S.taskAnswer(k.id, a.id) ? 1 : -1))));
  return `<h1>${esc(k.title)}</h1>${k.body ? `<p>${esc(k.body)}</p>` : ''}<p class="small muted">${k.players ? t('task_some', { n: ps.length }) : t('task_all')}${taskLine(k) ? ' · ' + taskLine(k) : ''}</p>
    <section class="card list">${sorted.map(row).join('')}</section>
    <button class="btn block danger-ghost" data-act="task-del" data-tid="${k.id}">${ic('x')} ${t('task_delete')}</button>`;
}
function taskNewSheet() {
  const ps = S.players();
  sheet(`<h3>${t('task_new')}</h3>
    <label class="fld"><span>${t('task_title')}</span><input id="kt" maxlength="80" placeholder="${t('task_title_ph')}"></label>
    <label class="fld"><span>${t('task_body')}</span><textarea id="kb" maxlength="500" rows="2"></textarea></label>
    <div class="two"><label class="fld"><span>${t('task_target_f')}</span><input id="kg" type="number" min="0" step="any" inputmode="decimal" placeholder="15"></label>
    <label class="fld"><span>${t('task_unit')}</span><input id="ku" maxlength="12" placeholder="km"></label></div>
    <label class="fld"><span>${t('task_due_f')}</span><input id="kd" type="date"></label>
    <label class="fld"><span>${t('task_for')}</span><select id="kw"><option value="all">${t('task_all')}</option><option value="some">${t('task_pick')}</option></select></label>
    <div id="kp" class="pick" hidden>${ps.map(p => `<label class="chip"><input type="checkbox" value="${p.id}"> ${esc(p.name)}</label>`).join('')}</div>
    ${btns('kok')}`, el => {
    $('#kw', el).onchange = () => { $('#kp', el).hidden = $('#kw', el).value !== 'some'; };
    $('#kok', el).onclick = () => {
      const title = $('#kt', el).value.trim(), some = $('#kw', el).value === 'some', chosen = [...el.querySelectorAll('#kp input:checked')].map(i => i.value);
      if (!title) { toast(t('task_need_title')); return; }
      if (some && !chosen.length) { toast(t('task_need_player')); return; }
      S.saveTask({ title, body: $('#kb', el).value.trim(), target: +$('#kg', el).value || null, unit: $('#ku', el).value.trim(), due: $('#kd', el).value || null, players: some ? chosen : null });
      closeSheet(); toast(t('task_sent')); render();
    };
  });
}
function taskAnswerSheet(tid, u) {
  const k = S.task(tid), a = S.taskAnswer(tid, u.id);
  sheet(`<h3>${esc(k.title)}</h3>${k.body ? `<p class="small">${esc(k.body)}</p>` : ''}
    ${k.target != null ? `<label class="fld"><span>${t('task_amount', { target: k.target, unit: k.unit })}</span><input id="ka" type="number" min="0" step="any" inputmode="decimal" value="${a?.amount ?? ''}"></label>` : ''}
    <label class="fld"><span>${t('task_note')}</span><input id="kn" maxlength="300" value="${esc(a?.note || '')}"></label>
    ${btns('kaok')}`, el => {
    $('#kaok', el).onclick = () => {
      const amount = k.target != null ? +$('#ka', el).value : null;
      if (k.target != null && !(amount >= 0 && $('#ka', el).value !== '')) { toast(t('task_need_amount')); return; }
      S.answerTask(tid, amount, $('#kn', el).value.trim()); closeSheet(); toast(t('task_saved')); render();
    };
  });
}

// player ratings: rate while open; once closed, player of the match for all, own average for the player,
// the full table for coaches and the admin
const localDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function rateBlock(e, u) {
  const st = S.rateSummary(e.id); if (!st || (!st.open && !st.closed)) return '';
  const mine = Object.keys(S.myRatings(e.id)).length, full = S.isCoach(u) || S.isAdmin(u);
  let h = '';
  if (st.closed && st.motm.length) h += `<section class="card motm"><span class="motm-ic">${ic('star')}</span><div class="grow"><small>${t('motm')}</small>
      <b>${st.motm.map(m => esc(m.name)).join(' · ')}</b><span class="small muted">Ø ${st.motm[0].avg} · ${t('raters_n', { n: st.raters })}</span></div></section>`;
  if (st.open) h += `<button class="btn ${mine ? '' : 'primary'} block" data-act="rate" data-eid="${e.id}">${ic('star')} ${mine ? t('rate_edit') : t('rate_players')}</button>
      <p class="small muted center rate-info">${t('rate_info', { n: st.raters, until: fmtDate(localDay(st.closes)) })}</p>`;
  if (st.closed && st.myAvg != null) h += `<div class="card my-rate">${t('my_rating')} <b>Ø ${st.myAvg}</b></div>`;
  if (full) { const tb = S.rateTable(e.id);
    if (tb.length) h += `<div class="sec-t">${t('ratings_table')} <small class="muted">${t('only_coach_admin')}</small></div><section class="card list">${tb.map(x => { const p = S.user(x.pid); return p ? `<a class="row" href="#/p/${p.id}">${avatar(p, 'sm')}<span class="grow">${esc(p.name)}</span><b>Ø ${x.avg}</b><small class="muted">&nbsp;${x.n}×</small></a>` : ''; }).join('')}</section>`; }
  return h;
}
async function rateSheet(eid) {
  const e = S.event(eid), mine = S.myRatings(eid);
  let list = [];
  try { list = await S.rateCandidates(eid); } catch (err) { toast(t('rate_closed')); return; }
  const opt = v => `<option value="">–</option>${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(n => `<option value="${n}" ${v === n ? 'selected' : ''}>${n}</option>`).join('')}`;
  sheet(`<h3>${t('rate_players')}</h3><p class="small muted">${evTitle(e)} · ${fmtDate(e.date)}${e.result ? ` · ${e.result.us}:${e.result.them}` : ''}</p><p class="small muted">${t('rate_hint')}</p>
    <section class="card list rate-list">${list.map(p => `<label class="row"><span class="num">${p.num || ''}</span><span class="grow">${esc(p.name)}</span><select class="rate-sel" data-pid="${p.id}" aria-label="${esc(p.name)}">${opt(mine[p.id])}</select></label>`).join('')}</section>
    ${btns('rok2')}`, el => {
    $('#rok2', el).onclick = () => {
      const map = {}; el.querySelectorAll('.rate-sel').forEach(s => { if (s.value) map[s.dataset.pid] = +s.value; });
      if (!Object.keys(map).length) { toast(t('rate_none')); return; }
      S.saveRatings(eid, map); closeSheet(); toast(t('rate_saved')); render();
    };
  });
}

function viewEvent(id, u) {
  const e = S.event(id); if (!e) return `<div class="card empty">–</div>`;
  const past = S.isPast(e), coach = S.isCoach(u);
  let html = eventCard(e, u, true);
  if (e.live && e.live.phase !== 'pre') html += liveCard(e, true);
  if (e.note) html += `<div class="card small">${esc(e.note)}</div>`;
  html += rateBlock(e, u);
  if (past && e.type !== 'event' && S.isPlaying(u) && S.attended(e.id, u.id)) {
    const s = S.selfOf(u.id, e.id);
    html += `<button class="btn block" data-act="self" data-eid="${e.id}">${ic('pen')} ${t('to_assess')}${s ? ' · ' + '★'.repeat(s.rating) : ''}</button>`;
  }
  if (past && coach && e.type !== 'event') {
    html += e.type === 'match'
      ? `<button class="btn primary block" data-act="match-report" data-eid="${e.id}">${ic('ball')} ${t('match_report')}${e.result ? ' ✓' : ''}</button>`
      : `<button class="btn primary block" data-act="attendance" data-eid="${e.id}">${ic('check')} ${t('confirm_attendance')}${S.attendanceConfirmed(e.id) ? ' ✓' : ''}</button>`;
  }
  // board and admin may put in the score themselves on match day or later (the coach does it in the full match report)
  if (e.type === 'match' && S.isStaff(u) && !coach && e.date <= S.TODAY()) html += `<button class="btn ${e.result ? '' : 'primary'} block" data-act="score" data-eid="${e.id}">${ic('ball')} ${t('enter_score')}${e.result ? ' ✓' : ''}</button>`;
  if (e.type === 'match' && S.isStaff(u)) html += `<button class="btn block share-btn" data-act="graphic" data-eid="${e.id}">${ic('cam')} ${t('graphic')}</button>`;
  if (past && e.type === 'match' && e.result) {
    const st = S.matchStats(e.id);
    const rows = Object.entries(st).map(([pid, s]) => ({ p: S.user(pid), s })).filter(x => x.p).sort((a, b) => b.s.min - a.s.min || a.p.num - b.p.num);
    html += `<div class="sec-t">${t('played')}</div><section class="card list">${rows.map(({ p, s }) => `<a class="row" href="#/p/${p.id}">${avatar(p, 'sm')}<span class="grow">${esc(p.name)}</span><span class="mini-stats">${s.min}'${s.g ? ` <b>${ic('ball')}${s.g > 1 ? '×' + s.g : ''}</b>` : ''}${s.a ? ` <span class="as">A</span>${s.a > 1 ? '×' + s.a : ''}` : ''}${s.y ? ' <i class="yc"></i>' : ''}${s.r ? ' <i class="rc"></i>' : ''}</span></a>`).join('')}</section>`;
  }
  // club members (not in the team) see the match, not who comes or who is injured
  if (!S.isTeam(u)) return html;
  const groups = { yes: [], no: [], open: [] };
  S.players().forEach(p => { const r = S.rsvp(e.id, p.id); groups[r ? r.s : 'open'].push({ p, r }); });
  html += `<div class="sec-t">${past ? t('attendance') : t('responses')}</div>`;
  if (past && S.attendanceConfirmed(e.id)) {
    const came = S.players().filter(p => S.attended(e.id, p.id));
    html += `<section class="card"><div class="avs">${came.map(p => avatar(p, 'sm')).join('')}</div><small class="muted">${came.length} ${t('attended')}</small></section>`;
  }
  html += `<section class="card list">${['yes', 'no', 'open'].map(k => groups[k].length ? `<div class="grp-h g-${k}">${{ yes: t('coming'), no: t('not_coming'), open: t('open') }[k]} · ${groups[k].length}</div>` + groups[k].map(({ p, r }) => `
    <a class="row" href="#/p/${p.id}">${avatar(p, 'sm')}<span class="grow">${esc(p.name)} ${availBadge(p.id)}${r?.s === 'no' ? `<small>${t('reason_' + r.reason)}${r.text ? ' · ' + esc(r.text) : ''}</small>` : ''}</span></a>`).join('') : '').join('')}</section>`;
  if (S.isStaff(u) && !past) html += `<button class="btn danger-ghost block" data-act="del-event" data-eid="${e.id}">${t('delete')}</button>`;
  return html;
}

// ---------- messages: team chat, board chat, private notes ----------
function viewMsg(tab, u) {
  const chs = S.channels(u);
  const tabs = [...chs.map(ch => [ch, t('ch_' + ch), S.unreadChat(u, ch)]), ...(S.seesNotes(u) ? [['notes', t('ch_notes'), S.unreadNotes(u).length]] : [])];
  if (!tabs.some(x => x[0] === tab)) tab = 'team';
  const nav = tabsNav('msg', tab, tabs);
  if (tab === 'notes') return nav + viewNotes(u);
  const list = S.messages(tab);
  let lastDay = '', out = '';
  list.forEach(m => {
    const day = m.at.slice(0, 10);
    if (day !== lastDay) { out += `<div class="day-sep"><span>${fmtDate(day)}</span></div>`; lastDay = day; }
    const from = S.user(m.from), mine = m.from === u.id;
    out += `<div class="bub ${mine ? 'mine' : ''}">${mine ? '' : avatar(from, 'xs')}<div class="bb">${mine ? '' : `<b class="who r-${from?.role}">${esc(from?.name || '?')}</b>`}<p>${esc(m.text)}</p><small>${fmtTime(m.at)}</small></div></div>`;
  });
  S.markChatSeen(u, tab);
  return `${nav}<div class="chat-list">${out || empty()}</div>
    <form class="composer" data-ch="${tab}"><input id="cm" autocomplete="off" maxlength="1000" placeholder="${t('type_message')}" aria-label="${t('type_message')}"><button class="send" aria-label="${t('send')}">${svg('M4 12l16-8-6 16-2.5-6.5z')}</button></form>`;
}
let notesTab = 'in';
function viewNotes(u) {
  const coach = S.isCoach(u);
  const all = S.data().notes.filter(n => coach ? (n.kind === 'toCoach' || n.from === u.id || n.kind === 'coach') : (n.to === u.id || n.from === u.id));
  const inbox = all.filter(n => coach ? n.kind === 'toCoach' : n.kind === 'coach' && n.to === u.id);
  const sent = all.filter(n => n.from === u.id);
  const list = (notesTab === 'in' ? inbox : sent).sort((a, b) => b.at.localeCompare(a.at));
  const html = `<button class="btn primary block" data-act="${coach ? 'pick-note' : 'fb-coach'}">${ic('pen')} ${coach ? t('write_note') : t('write_to_coach')}</button>
    ${seg('notes-tab', notesTab, [['in', t('notes_in')], ['out', t('notes_out')]])}
    <section class="card list">${list.length ? list.map(n => noteRow(n, u, true)).join('') : `<div class="row muted">${t('no_notes')}</div>`}</section>
    <p class="private-note">${ic('lock')} ${t('private_area')}</p>`;
  S.markSeen(u);
  return html;
}

// ---------- stats ----------
let sortKey = 'rate';
function viewStats(tab, u) {
  const tabs = [['team', t('team_stats')], ['players', t('player_stats_tab')], ...(S.isPlaying(u) ? [['me', t('st_tab_me')]] : []), ['awards', t('awards')]];
  if (!tabs.some(x => x[0] === tab)) tab = 'team';
  const nav = tabsNav('stats', tab, tabs);
  if (tab === 'me') return nav + playerBody(u.id, u);
  if (tab === 'awards') return nav + awardsView(u);
  if (tab === 'players') {
    const rows = S.players().map(p => ({ p, s: S.playerStats(p.id) })).sort((a, b) => b.s[sortKey] - a.s[sortKey] || a.p.num - b.p.num);
    const cols = [['rate', t('attendance_rate')], ['m', t('matches')], ['min', t('minutes')], ['g', t('goals')], ['a', t('assists')], ['y', t('yellow')]];
    if (!rows.length) return `${nav}<div class="card empty">${t('no_app_players')}</div>${seasonTable()}`;
    return `${nav}${S.isStaff(u) ? `<button class="btn block" data-act="csv">${ic('down')} ${t('export_csv')}</button>` : ''}
      <section class="card tbl-wrap"><table class="tbl"><thead><tr><th></th>${cols.map(([k, l]) => `<th><button data-act="sort" data-v="${k}" class="${sortKey === k ? 'on' : ''}">${l}</button></th>`).join('')}</tr></thead>
      <tbody>${rows.map(({ p, s }) => `<tr><td><a href="#/p/${p.id}">${esc(p.name.split(' ')[0])} ${esc((p.name.split(' ')[1] || '')[0] || '')}.</a></td><td>${s.rate}%</td><td>${s.m}</td><td>${s.min}</td><td>${s.g}</td><td>${s.a}</td><td>${s.y}</td></tr>`).join('')}</tbody></table></section>
      ${seasonTable()}`;
  }
  const rec = S.teamRecord();
  const ms = S.pastEvents().filter(e => e.type === 'match' && e.result).reverse();
  const maxG = Math.max(4, ...ms.map(e => Math.max(e.result.us, e.result.them)));
  const scorers = S.players().map(p => ({ p, s: S.playerStats(p.id) })).filter(r => r.s.g).sort((a, b) => b.s.g - a.s.g).slice(0, 5);
  return `${nav}<div class="tiles four">
      <div class="tile"><b class="c-w">${rec.w}</b><small>${t('wins')}</small></div><div class="tile"><b>${rec.d}</b><small>${t('draws')}</small></div>
      <div class="tile"><b class="c-l">${rec.l}</b><small>${t('losses')}</small></div><div class="tile"><b>${rec.gf}:${rec.ga}</b><small>${t('goals_for')} : ${t('goals_against')}</small></div>
    </div>
    <section class="card"><div class="card-h">${t('record')} · ${t('season')}</div><div class="match-chart">${ms.map(e => `<a href="#/ev/${e.id}" class="mc" title="${esc(e.opponent)}"><span class="mc-us" style="height:${e.result.us / maxG * 100}%"></span><span class="mc-them" style="height:${e.result.them / maxG * 100}%"></span><small>${esc(e.opponent.split(' ').pop().slice(0, 3))}</small></a>`).join('')}</div>
      <div class="legend small muted"><span class="sw us"></span>TTSC <span class="sw them"></span>${t('opponent')}</div></section>
    ${leagueTable()}
    <section class="card form-card">${rec.form.map(f => `<span class="fm fm-${f.k}" title="${esc(f.e.opponent)}">${t({ w: 'wins', d: 'draws', l: 'losses' }[f.k])}</span>`).join('')}<span class="grow"></span><b>${t('form')}</b></section>
    ${(() => { const mc = S.motmCounts().slice(0, 5); return mc.length ? `<div class="sec-t">${t('motm_season')}</div><section class="card list">${mc.map((r, i) => `<div class="row"><span class="rank">${i + 1}</span><span class="grow">${esc(r.name)}</span><b>${r.n}×</b></div>`).join('')}</section>` : ''; })()}
    ${scorers.length ? `<div class="sec-t">${t('top_scorers')}</div><section class="card list">${scorers.map((r, i) => `<a class="row" href="#/p/${r.p.id}"><span class="rank">${i + 1}</span>${avatar(r.p, 'sm')}<span class="grow">${esc(r.p.name)}</span><b>${r.s.g}</b></a>`).join('')}</section>` : ''}`;
}

function seasonTable() {
  const rows = S.seasonStats(); if (!rows.length) return '';
  const d = new Date((rows[0].updated_on || S.TODAY()) + 'T12:00:00').toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  return `<section class="card tbl-wrap league"><div class="card-h">${t('ss_title')}</div>
    <table class="tbl"><thead><tr><th></th><th>${t('ss_apps')}</th><th>${t('minutes')}</th><th>${t('goals')}</th></tr></thead>
    <tbody>${rows.map(r => `<tr><td class="tn">${esc(r.name)}</td><td>${r.apps}</td><td>${r.minutes}</td><td>${r.goals ? '<b>' + r.goals + '</b>' : 0}</td></tr>`).join('')}</tbody></table>
    <a class="small link src" href="${esc(rows[0].source || 'https://www.fussball.de')}" target="_blank" rel="noopener">${t('lt_source', { date: d })} ›</a></section>`;
}
function leagueTable() {
  const LEAGUE = S.league() || STATIC_LEAGUE;
  if (!LEAGUE) return '';
  const d = new Date(LEAGUE.asOf + 'T12:00:00').toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  return `<section class="card tbl-wrap league"><div class="card-h">${t('lt_title')} · ${esc(LEAGUE.league)}</div>
    <table class="tbl"><thead><tr><th>#</th><th></th><th>${t('lt_played')}</th><th>${t('wins')}</th><th>${t('draws')}</th><th>${t('losses')}</th><th>${t('lt_goals')}</th><th>${t('lt_pts')}</th></tr></thead>
    <tbody>${LEAGUE.rows.map(([pos, team, p, w, dr, l, g, pts]) => `<tr class="${team === LEAGUE.us ? 'us' : ''}"><td>${pos}</td><td class="tn">${esc(team)}</td><td>${p}</td><td>${w}</td><td>${dr}</td><td>${l}</td><td>${g}</td><td><b>${pts}</b></td></tr>`).join('')}</tbody></table>
    <a class="small link src" href="${LEAGUE.source}" target="_blank" rel="noopener">${t('lt_source', { date: d })} ›</a></section>`;
}

// ---------- player profile ----------
function viewPlayer(id, u) { return playerBody(id, u); }
function playerBody(id, u) {
  const p = S.user(id); if (!p || !S.isPlaying(p)) return `<div class="card empty">–</div>`;
  const st = S.playerStats(id), mine = u.id === id, coach = S.isCoach(u), canPrivate = mine || coach;
  const recent = S.pastEvents().filter(e => e.type !== 'event').slice(0, 14).reverse();
  let html = `<section class="profile-h">${avatar(p, 'xl')}<div><h1>${esc(p.name)}</h1><div class="muted">${t('pos_' + p.pos)} · #${p.num} · ${LANGS[p.lang]} ${availBadge(id)}</div></div></section>
    <div class="tiles">
      <div class="tile"><b>${st.rate}%</b><small>${t('attendance_rate')}</small></div>
      <div class="tile"><b>${st.m}</b><small>${t('matches')}</small></div>
      <div class="tile"><b>${st.min}'</b><small>${t('minutes')}</small></div>
      <div class="tile"><b>${st.g}</b><small>${t('goals')}</small></div>
      <div class="tile"><b>${st.a}</b><small>${t('assists')}</small></div>
      <div class="tile"><b>${st.y}<span class="yc"></span> ${st.r}<span class="rc"></span></b><small>${t('yellow')} / ${t('red')}</small></div>
    </div>${mine ? '' : badgeList(id, false)}
    ${(() => { const f = S.seasonOf(p.name); return f ? `<div class="small muted fb-line">fussball.de · ${t('season')}: ${f.apps} ${t('ss_apps')} · ${f.minutes}' · ${f.goals} ${t('goals')}</div>` : ''; })()}
    <div class="sec-t">${t('last_events')}</div>
    <section class="card"><div class="strip">${recent.map(e => `<a href="#/ev/${e.id}" class="sq ${S.attended(e.id, id) ? 'in' : 'out'}" title="${fmtDate(e.date)} · ${evTitle(e)}">${e.type === 'match' ? ic('ball') : ''}</a>`).join('')}</div>
      <div class="legend small muted"><span class="sq in"></span>${t('attended')} <span class="sq out"></span>${t('missed')} · ${ic('ball')} ${t('match')}</div></section>`;
  // the admin (who builds the app and its games) sees the game results, nothing else of the private area
  if (!canPrivate) return html + (S.isAdmin(u) ? `<div class="sec-t">${t('iq_title')}</div>${iqCard(id, false)}` : '');
  html += `<div class="private-note">${ic('lock')} ${t('private_area')}</div>`;
  if (coach && !mine) html += `<button class="btn primary block" data-act="coach-note" data-pid="${id}">${ic('pen')} ${t('write_note')}</button>`;
  const notes = S.notesFor(u, id);
  html += `<div class="sec-t">${t('notes_thread')}</div><section class="card list">${notes.length ? notes.map(n => noteRow(n, u)).join('') : `<div class="row muted">${t('no_notes')}</div>`}</section>`;
  html += `<div class="sec-t">${t('iq_title')}</div>${iqCard(id, mine)}`;
  const selfs = S.selfFor(id).slice(0, 10);
  if (selfs.length) {
    html += `<div class="sec-t">${t('self_history')}</div><section class="card"><div class="bars">${selfs.slice().reverse().map(s => { const e = S.event(s.eid); return `<span class="bar" style="height:${s.rating * 20}%" title="${e ? fmtDate(e.date) : ''}"><i>${s.rating}</i></span>`; }).join('')}</div></section>
      <section class="card list">${selfs.slice(0, 4).map(s => { const e = S.event(s.eid); return `<div class="row col"><small class="muted">${e ? evIcon(e) + ' ' + evTitle(e) + ' · ' + fmtDate(e.date) : ''} · ${'★'.repeat(s.rating)}${'☆'.repeat(5 - s.rating)}</small>${tagLine(s.good, 'good')}${tagLine(s.improve, 'imp')}${s.text ? `<p>${esc(s.text)}</p>` : ''}</div>`; }).join('')}</section>`;
  }
  return html;
}
const tagLine = (tags, cls) => tags && tags.length ? `<div class="tags">${tags.map(k => `<span class="tag t-${cls}">${t('tag_' + k)}</span>`).join('')}</div>` : '';
function noteRow(n, viewer, withTarget = false) {
  const from = S.user(n.from), to = S.user(n.to), when = new Date(n.at).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const head = n.kind === 'coach' ? `${t('coach_note')} · ${esc(from?.name || '')}${withTarget && to ? ' → ' + esc(to.name) : ''}` : `${from?.id === viewer.id ? t('you') : esc(from?.name || '')} → ${t('to_coaches')}`;
  return `<div class="row col note n-${n.kind}"><small class="muted">${head} · ${when}</small>
    ${tagLine(n.good, 'good')}${tagLine(n.improve, 'imp')}${n.tags ? `<div class="tags">${n.tags.map(k => `<span class="tag">${t('fb_' + k)}</span>`).join('')}</div>` : ''}
    ${n.text ? `<p>${esc(n.text)}</p>` : ''}${viewer.role === 'coach' && (n.kind === 'toCoach' || withTarget) ? `<a class="small link" href="#/p/${n.kind === 'toCoach' ? n.from : n.to}">${t('view_profile')} ›</a>` : ''}</div>`;
}

// ---------- games ----------
function iqCard(pid, mine) {
  const prof = S.iqProfile(pid);
  if (!prof.some(p => p.n)) return `<section class="card"><div class="row muted">${t(mine ? 'iq_empty' : 'iq_none')}</div></section>`;
  return `<section class="card list iq-card">${prof.map(p => { const g = IQ.find(x => x.id === p.game);
    return `<div class="row"><span class="ti sm" style="--c:${g.c}">${svg(g.icon)}</span><span class="grow"><b>${t(g.sk)}</b><small>${g.name} · ${p.n ? t('iq_played', { n: p.n }) + ' · ' + t('iq_best', { n: p.best }) : '–'}</small>
      ${p.trend.length > 1 ? `<span class="spark">${p.trend.map(v => `<i style="height:${Math.max(8, v)}%"></i>`).join('')}</span>` : ''}</span>
      ${p.acc == null ? '<span class="pct muted">–</span>' : `<span class="meter"><span style="width:${p.acc}%" class="${p.acc < 50 ? 'low' : p.acc < 75 ? 'mid' : ''}"></span></span><span class="pct">${p.acc}%</span>`}</div>`; }).join('')}
    <div class="row small muted">${t('iq_note')}</div></section>`;
}
function viewGames(tab, u) {
  const admin = S.isAdmin(u), lang = getLang();
  tab = ['league', 'mine'].includes(tab) ? tab : 'play';
  const nav = tabsNav('games', tab === 'play' ? '' : tab, [['', t('g_tab_play')], ['league', t('g_tab_league')], ['mine', t('g_tab_mine')]]);
  if (tab === 'league') return nav + iqLeagueCard(u) + duelRankCard(u) + (admin ? adminGames() : '');
  if (tab === 'mine') {
    const dp = S.duelOf(u.id), lv = duelLevel(dp.xp), a0 = duelXpAt(lv), a1 = duelXpAt(lv + 1);
    return nav + `<section class="card g-lv"><b>${t('du_lvl', { n: lv })}</b><small>${dp.xp - a0} / ${a1 - a0} XP</small><i><span style="width:${Math.round((dp.xp - a0) / (a1 - a0) * 100)}%"></span></i><small class="muted">${t('iq_xp_note')}</small></section>
      <div class="sec-t">${t('iq_mine')}</div>${iqCard(u.id, true)}`;
  }
  // the admin's own added games: 'admin' ones only he sees (test), 'all' ones everyone sees
  const extra = S.extraGames().filter(g => admin || g.aud === 'all');
  const extTile = g => `<a class="g-mini" href="${esc(g.url)}" target="_blank" rel="noopener" data-act="ext-game" data-g="${esc(g.name)}" style="--c:${g.c || '#E08A00'}" title="${esc(typeof g.desc === 'object' ? (g.desc[lang] ?? g.desc.en) : (g.desc || ''))}">
      ${g.img ? `<img class="gi" src="${g.img}" alt="" width="52" height="52">` : `<span class="ti">${svg(IC[g.icon || 'flag'])}</span>`}<span class="tl">${esc(g.name)}${g.aud === 'admin' ? ` <i class="test-b">${t('test_badge')}</i>` : ''}</span></a>`;
  const now = S.iqLeague(0), mi = now.findIndex(r => r.pid === u.id);
  const teaser = `<a class="card row g-teaser" href="#/games/league"><span class="rank">${mi >= 0 ? mi + 1 : '–'}</span><span class="grow"><b>${t('iq_league')}</b><small>${mi >= 0 ? t('g_my_place', { n: mi + 1, p: now[mi].points }) : now.length ? t('g_leader', { name: esc(now[0].name), p: now[0].points }) : t('iq_league_empty')}</small></span><span class="chev">›</span></a>`;
  return nav + `<button type="button" class="card du-tile" data-act="duel"><span class="du-t">DÜELLO</span><span class="du-d">${t('du_tile')}</span><span class="du-arrow">›</span></button>
    <section class="card qz-card"><b class="qz-h">${t('qz_title')}</b><p class="muted small">${t('qz_intro')}</p>
      <div class="qz-btns"><button class="btn primary" data-act="qz-host">${t('qz_host')}</button><button class="btn" data-act="qz-join">${t('qz_join')}</button></div></section>
    <div class="sec-t">${t('iq_title')}</div><p class="muted small iq-hint">${t('iq_hint')} ${t('iq_xp_note')}</p>
    <div class="grid games">${IQ.map(g => `<button type="button" class="tile-m game iq" data-act="play" data-g="${g.id}" style="--c:${g.c}"><span class="ti">${svg(g.icon)}</span><span class="tl">${g.name}</span><small>${t('g_' + g.id.replace('-', '_'))}</small></button>`).join('')}</div>
    ${teaser}
    <div class="sec-t">${t('other_games')}</div>
    <div class="g-row">${[...extra, ...GAMES].map(extTile).join('')}</div>
    ${admin ? `<p class="muted small">${t('g_admin_hint')}</p>` : ''}`;
}
// weekly football-IQ league: top 10 of this week (and my place), last week's winner
function iqLeagueCard(u) {
  const now = S.iqLeague(0), last = S.iqLeague(-1)[0], me_ = now.findIndex(r => r.pid === u.id);
  const row = (r, i) => `<div class="row ${r.pid === u.id ? 'me' : ''}"><span class="rank">${i + 1}</span><span class="grow">${esc(r.name)}<small>${t('iq_games_n', { n: r.games })}</small></span><b>${r.points}</b></div>`;
  return `<div class="sec-t">${t('iq_league')}</div>
    <section class="card list league">${now.length ? now.slice(0, 10).map(row).join('') + (me_ >= 10 ? row(now[me_], me_) : '') : `<div class="row muted">${t('iq_league_empty')}</div>`}</section>
    <p class="small muted">${t('iq_league_hint')}${last ? ' ' + t('iq_last_winner', { name: esc(last.name), points: last.points }) : ''}</p>`;
}
// admin only: who plays what, and his own games to test or publish
function adminGames() {
  const use = S.playUsage(), ago = d => fmtDate(d.slice(0, 10), { day: 'numeric', month: 'short' });
  const extra = S.extraGames();
  return `<div class="sec-t">${t('games_usage')}</div>
    <section class="card list">${use.length ? use.map(g => `<button class="row" data-act="usage" data-g="${esc(g.game)}"><span class="grow"><b>${esc((IQ.find(x => x.id === g.game) || {}).name || g.game)}</b><small>${t('plays_n', { n: g.n, p: g.people.length })} · ${t('last_played')} ${ago(g.last)}</small></span><span class="chev">›</span></button>`).join('')
      : `<div class="row muted">${t('no_plays')}</div>`}</section>
    <div class="sec-t">${t('my_games')}</div><p class="muted small">${t('my_games_hint')}</p>
    ${extra.length ? `<section class="card list">${extra.map((g, i) => `<div class="row"><span class="grow"><b>${esc(g.name)}</b><small>${g.aud === 'admin' ? t('aud_admin') : t('aud_all')}</small></span>
      <button class="btn sm" data-act="game-aud" data-i="${i}">${g.aud === 'admin' ? t('publish_game') : t('hide_game')}</button><button class="btn sm danger-ghost" data-act="game-del" data-i="${i}" aria-label="${t('delete')}">${ic('x')}</button></div>`).join('')}</section>` : ''}
    <button class="btn block" data-act="game-add">${ic('flag')} ${t('add_game')}</button>`;
}
function usageSheet(game) {
  const g = S.playUsage().find(x => x.game === game); if (!g) return;
  const name = (IQ.find(x => x.id === game) || {}).name || game;
  sheet(`<h3>${esc(name)}</h3><p class="small muted">${t('plays_n', { n: g.n, p: g.people.length })}</p>
    <section class="card list">${g.people.map(x => { const p = S.user(x.pid); return `<div class="row">${avatar(p, 'sm')}<span class="grow">${esc(p ? p.name : '?')}</span><small class="muted">${x.n}× · ${fmtDate(x.last.slice(0, 10), { day: 'numeric', month: 'short' })}</small></div>`; }).join('')}</section>
    ${IQ.some(x => x.id === game) ? `<p class="small muted">${t('usage_results_hint')}</p>` : ''}
    <div class="sheet-btns"><button class="btn" data-act="close-sheet">${t('close')}</button></div>`);
}
function addGameSheet() {
  sheet(`<h3>${t('add_game')}</h3><p class="small muted">${t('my_games_hint')}</p>
    <label class="fld"><span>${t('game_name')}</span><input id="gnm" maxlength="40"></label>
    <label class="fld"><span>${t('game_link')}</span><input id="gurl" type="url" inputmode="url" placeholder="https://…"></label>
    <label class="fld"><span>${t('game_desc')}</span><input id="gds" maxlength="90"></label>
    <label class="fld"><span>${t('game_audience')}</span><select id="gau"><option value="admin">${t('aud_admin')}</option><option value="all">${t('aud_all')}</option></select></label>
    ${btns('gok')}`, el => {
    $('#gok', el).onclick = () => {
      const name = $('#gnm', el).value.trim(), url = $('#gurl', el).value.trim();
      if (!name || !/^https:\/\/[^\s"'<>]+$/.test(url)) { toast(t('game_invalid')); return; }
      S.setExtraGames([{ name, url, desc: $('#gds', el).value.trim(), aud: $('#gau', el).value }, ...S.extraGames().filter(g => g.name !== name)]);
      closeSheet(); toast(t('game_added')); render();
    };
  });
}

// ---------- club: public links ----------
function viewClub() {
  return `<section class="card club-h"><img src="assets/logo.png" alt="TTSC Buchen" width="72" height="75"><div><h1>TTSC Buchen e.V.</h1><p class="muted">${t('club_since')}</p></div></section>
    <section class="card list">${CLUB_LINKS.map(l => `<a class="row" href="${l.url}" target="_blank" rel="noopener"><span class="ti sm" style="--c:${l.c}">${svg(l.icon)}</span><span class="grow"><b>${t(l.k)}</b><small>${l.label}</small></span><span class="chev">›</span></a>`).join('')}</section>
    <button class="btn primary block" data-act="share-app">${ic('share')} ${t('share_app')}</button>
    ${S.isStaff(S.me()) ? `<button class="btn block" data-act="show-qr">${ic('qr')} ${t('join_qr')}</button>` : ''}
    <a class="link-btn" href="datenschutz.html">${t('privacy')}</a>`;
}

// ---------- player tracking (coach, board) ----------
function viewPlayers(_, u) {
  const pl = S.players(), al = S.coachAlerts();
  const cnt = s => pl.filter(p => S.availability(p.id).s === s).length;
  return `<section class="card"><div class="card-h">${t('squad_overview')}</div><div class="tags big">
      <span class="tag t-good">${t('available_n', { n: cnt('fit') })}</span><span class="tag t-imp">${t('limited_n', { n: cnt('limited') })}</span><span class="tag t-bad">${t('injured_n', { n: cnt('injured') })}</span></div></section>
    <div class="sec-t">${t('coach_alerts')}</div><section class="card list">${al.length ? al.map(a => `
      <a class="row alert a-${a.level}" href="${a.eid ? '#/ev/' + a.eid : a.pid ? '#/p/' + a.pid : '#/players'}"><span class="ai">${a.level === 'warn' ? '!' : 'i'}</span><span class="grow">${esc(t(a.k, a.v))}</span><span class="chev">›</span></a>`).join('') : `<div class="row muted">${t('all_good')}</div>`}</section>
    ${S.isStaff(u) ? `<button class="btn block" data-act="add-player">+ ${t('add_player')}</button>` : ''}
    ${invitedList()}
    ${['TW', 'AB', 'MF', 'ST'].map(pos => `<div class="sec-t">${t('pos_' + pos)}</div><section class="card list">${pl.filter(p => p.pos === pos).map(p => {
      const st = S.playerStats(p.id);
      return `<a class="row" href="#/p/${p.id}">${avatar(p)}<span class="grow"><b>${esc(p.name)}</b> ${availBadge(p.id)}<small>${LANGS[p.lang]}</small></span>
        <span class="meter"><span style="width:${st.rate}%" class="${st.rate < 60 ? 'low' : st.rate < 80 ? 'mid' : ''}"></span></span><span class="pct">${st.rate}%</span></a>`;
    }).join('')}</section>`).join('')}`;
}

const pendingList = () => { const p = S.pendingUsers(); return p.length ? `<div class="sec-t">${t('pending_list')} · ${p.length}</div>${p.length > 1 ? `<button class="btn primary block" data-act="approve-all">${ic('check')} ${t('approve_all', { n: p.length })}</button>` : ''}<section class="card list">${p.map(x => `<div class="row">${avatar(x, 'sm')}<span class="grow"><b>${esc(x.name)}</b>${x.num ? `<small>#${x.num}</small>` : ''}</span><button class="btn sm primary" data-act="approve" data-id="${x.id}">${t('approve')}</button></div>`).join('')}</section>` : ''; };
const invitedList = () => { const inv = S.invites(); return inv.length ? `<div class="sec-t">${t('invites_pending')}</div><section class="card list">${inv.map(i => `<div class="row"><span class="av sm av-pending">✉</span><span class="grow"><b>${esc(i.name)}</b><small>${esc(i.email)} · ${t('role_' + i.role)}${i.plays ? ' · ' + t('also_plays') : ''}</small></span></div>`).join('')}</section>` : ''; };
// ---------- members and fees (board) ----------
let onlyOpen = false;
function viewMembers(_, u) {
  const y = S.FEE_YEAR, sum = S.memberSummary(y);
  const list = S.members().filter(m => !onlyOpen || !m.fees[y]);
  let html = `<div class="tiles four">
      <div class="tile"><b>${sum.total}</b><small>${t('members_total')}</small></div><div class="tile"><b class="c-w">${sum.paid}</b><small>${t('fees_paid')}</small></div>
      <div class="tile"><b class="c-l">${sum.open}</b><small>${t('fees_open')}</small></div><div class="tile"><b>${sum.got}€</b><small>${t('fees_sum')} / ${sum.due}€</small></div></div>
    <div class="head-row"><label class="check"><input type="checkbox" data-act="only-open" ${onlyOpen ? 'checked' : ''}> ${t('only_open')}</label><button class="btn sm" data-act="add-member">+ ${t('add_member')}</button></div>
    <div class="sec-t">${t('fee_year', { y })}</div><section class="card list">${list.map(m => `
      <div class="row"><span class="grow"><b>${esc(m.name)}</b>${m.userId ? ' <span class="badge b-app">' + t('app_user') + '</span>' : ''}<small>${t('m_' + m.type)} · ${S.FEES[m.type]}€ · ${t('member_since', { y: m.since })}</small></span>
        <button class="pay ${m.fees[y] ? 'paid' : ''}" data-act="fee" data-id="${m.id}">${m.fees[y] ? '✓ ' + t('mark_paid') : t('mark_open')}</button></div>`).join('') || empty()}</section>`;
  if (S.isAdmin(u)) {
    html += pendingList() + `<button class="btn block" data-act="show-qr">${ic('qr')} ${t('join_qr')}</button>`;
    html += `<div class="sec-t">${t('roles_title')}</div>${S.isDemo() ? '' : `<button class="btn primary block" data-act="invite">${ic('mail')} ${t('invite_person')}</button>${invitedList()}`}<div class="sec-t">${t('in_app')}</div><section class="card list">${S.users().filter(x => !S.isPlaying(x) || x.role !== 'player').concat(S.players().filter(x => x.role === 'player')).map(x => `
      <div class="row">${avatar(x, 'sm')}<span class="grow">${esc(x.name)}</span><select data-act-change="role" data-id="${x.id}" ${x.id === u.id ? 'disabled' : ''}>${S.ROLES.map(r => `<option value="${r}" ${x.role === r ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}</select>
        ${x.role !== 'player' ? `<label class="plays"><input type="checkbox" data-act-change="plays" data-id="${x.id}" ${x.plays ? 'checked' : ''}> ${t('also_plays')}</label>` : ''}</div>`).join('')}</section>`;
  }
  return html;
}

// ---------- import link (board): #/import/<base64url JSON> ----------
// Data travels in the part of the link after '#', which the browser never sends to any server,
// so names in it don't end up in the public repository or in server logs.
let pendingImport = null;
function readImport(id) {
  if (!id) return null;
  try {
    const bin = atob(id.replace(/-/g, '+').replace(/_/g, '/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (d.kind !== 'season_stats' || !Array.isArray(d.rows)) return null;
    return d;
  } catch (e) { return null; }
}
function viewImport(id) {
  if (id) { pendingImport = readImport(id) || pendingImport; history.replaceState(null, '', location.pathname + '#/import'); }
  const d = pendingImport;
  if (!d) return `<div class="card empty">${t('import_bad')}</div>`;
  if (S.isDemo()) return `<div class="card empty">${t('import_demo')}</div>`;
  const goals = d.rows.reduce((s, r) => s + (r[3] || 0), 0);
  return `<section class="card"><div class="card-h">${t('ss_title')} · ${esc(d.season)}</div>
      <p class="small">${t('import_what', { n: d.rows.length, g: goals })}</p>
      <button class="btn primary block" data-act="import-go">${t('import_go')}</button></section>
    <section class="card tbl-wrap league"><table class="tbl"><thead><tr><th></th><th>${t('ss_apps')}</th><th>${t('minutes')}</th><th>${t('goals')}</th></tr></thead>
      <tbody>${d.rows.map(r => `<tr><td class="tn">${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></section>`;
}

// ---------- clubhouse: bookings and repairs (board) ----------
function viewBuilding(tab, u) {
  if (!['bookings', 'repairs'].includes(tab)) tab = 'bookings';
  const open = S.repairs().filter(r => r.status === 'open').length;
  const nav = tabsNav('building', tab, [['bookings', t('bookings')], ['repairs', t('repairs'), open]]);
  if (tab === 'bookings') {
    const list = S.bookings().filter(b => b.date >= S.TODAY());
    return `${nav}<button class="btn primary block" data-act="add-booking">+ ${t('add_booking')}</button>
      <section class="card list">${list.map(b => `<div class="row"><span class="ev-date"><b>${new Date(b.date + 'T12:00:00').getDate()}</b><small>${fmtDate(b.date, { month: 'short' })}</small></span>
        <span class="grow"><b>${esc(b.title)}</b><small>${fmtDate(b.date, { weekday: 'long' })} ${b.time} · ${esc(b.who)}${b.note ? ' · ' + esc(b.note) : ''}</small></span>
        <button class="x" data-act="del-booking" data-id="${b.id}" aria-label="${t('delete')}">✕</button></div>`).join('') || empty()}</section>`;
  }
  return `${nav}<button class="btn primary block" data-act="add-repair">+ ${t('add_repair')}</button>
    <section class="card list">${S.repairs().map(r => `<div class="row col rep-${r.status}"><div class="head-row"><b>${esc(r.title)}</b><span class="badge st-${r.status}">${t('st_' + r.status)}</span></div>
      ${r.text ? `<p class="small">${esc(r.text)}</p>` : ''}<small>${t('reported_by')}: ${esc(S.user(r.by)?.name || '?')} · ${new Date(r.at).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })}</small>
      <div class="seg mini">${['open', 'doing', 'done'].map(s => `<button class="${r.status === s ? 'on' : ''}" data-act="repair-st" data-id="${r.id}" data-v="${s}">${t('st_' + s)}</button>`).join('')}</div></div>`).join('') || empty()}</section>`;
}

// ---------- me ----------
// notifications card (profile page; also on home until switched on or dismissed)
let pushOn = null;
function pushCard(home = false) {
  if (!S.pushReady()) return '';
  const sup = S.pushSupport();
  if (pushOn === null) S.pushState().then(v => { pushOn = v === 'on'; render(); });
  if (home && (pushOn !== false || S.pref('push-hidden') || sup === 'no')) return '';
  const body = sup === 'ios-install' ? `<small>${t('push_ios')}</small>`
    : sup === 'denied' ? `<small>${t('push_denied')}</small>`
    : sup === 'no' ? `<small>${t('push_no')}</small>`
    : pushOn ? `<small>✓ ${t('push_on')}</small><button class="btn sm" data-act="push-off">${t('push_turn_off')}</button>`
    : `<small>${t('push_why')}</small><button class="btn primary sm" data-act="push-on">${t('push_turn_on')}</button>`;
  return `<section class="card install push"><span class="inst-ic">${ic('bell')}</span><div class="grow"><b>${t('push_title')}</b>${body}</div>${home ? `<button class="x" data-act="push-hide" aria-label="${t('close')}">✕</button>` : ''}</section>`;
}
// profile photo: middle square of the picture, 320 px, JPEG
function avatarPick(f) {
  if (!f) return;
  const i = new Image();
  i.onload = async () => {
    const c = document.createElement('canvas'), N = 320, m = Math.min(i.width, i.height); c.width = c.height = N;
    c.getContext('2d').drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, N, N);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86));
    try { await S.setAvatar(blob); toast(t('av_saved')); render(); } catch (e) { toast(t('story_fail')); }
  };
  i.src = URL.createObjectURL(f);
}
function viewMe(_, u) {
  setTimeout(() => ['#avp', '#avp2'].forEach(id => { const f = $(id); if (f) f.onchange = ev => avatarPick(ev.target.files[0]); }));
  S.setPref('badge-seen', S.badgesOf(u.id).map(b => b.key).join(','));
  return `<section class="card profile-h sm"><label class="av-edit"><input type="file" accept="image/*" id="avp" hidden>${avatar(u, 'lg')}<i>${ic('cam')}</i></label><div><b>${esc(u.name)}</b><div class="muted small">${t('role_' + u.role)}${u.plays ? ' · ' + t('also_plays') : ''}${u.title ? ' · ' + esc(u.title) : ''}</div></div>${S.isPlaying(u) ? `<a class="btn sm" href="#/stats/me">${t('my_stats')}</a>` : ''}</section>
    <div class="av-btns"><label class="btn sm"><input type="file" accept="image/*" id="avp2" hidden>${ic('cam')} ${S.avatarSrc(u.id) ? t('av_change') : t('av_add')}</label>${S.avatarSrc(u.id) ? `<button class="btn sm danger-ghost" data-act="av-del">${ic('x')} ${t('av_remove')}</button>` : ''}</div>
    ${badgeList(u.id, true)}
    ${pushCard()}
    <div class="sec-t">${t('language')}</div><section class="card"><div class="seg">${Object.entries(LANGS).map(([k, v]) => `<button class="${u.lang === k ? 'on' : ''}" data-act="lang" data-v="${k}">${v}</button>`).join('')}</div><small class="muted">${t('multi_hint')}</small></section>
    ${S.isDemo() ? `<div class="demo-banner">${t('demo_banner')}</div>` : ''}
    <a class="btn block" href="datenschutz.html">${ic('lock')} ${t('privacy')}</a>
    <button class="btn block" data-act="switch">${t('logout')}</button>
    ${S.isDemo() ? `<button class="btn danger-ghost block" data-act="reset">${t('reset_demo')}</button><button class="btn danger-ghost block" data-act="demo-off">${t('login_back_real')}</button>` : ''}`;
}

// ---------- sheets ----------
function reasonSheet(eid, u) {
  const cur = S.rsvp(eid, u.id);
  sheet(`<h3>${t('pick_reason')}</h3><div class="chips" id="rs">${REASONS.map(r => chip('reason_' + r, cur?.reason === r, `data-act="pick-one" data-v="${r}"`)).join('')}</div>
    <label class="fld"><span>${t('note_optional')}</span><input id="rt" maxlength="120" value="${esc(cur?.text || '')}"></label>${btns('rok')}`, el => {
    $('#rok', el).onclick = () => { S.setRsvp(eid, u.id, 'no', chosen(el, '#rs')[0] || 'other', $('#rt', el).value.trim()); closeSheet(); };
  });
}

function newEventSheet() {
  const d = new Date(); d.setDate(d.getDate() + 1);
  sheet(`<h3>${t('new_event')}</h3>
    <div class="seg" id="nt"><button class="on" data-act="seg" data-v="training">${t('training')}</button><button data-act="seg" data-v="match">${t('match')}</button><button data-act="seg" data-v="event">${t('event')}</button></div>
    <label class="fld" id="tx" hidden><span>${t('event_title')}</span><input id="ntt" maxlength="60"></label>
    <div class="two"><label class="fld"><span>${t('date')}</span><input type="date" id="nd" value="${d.toISOString().slice(0, 10)}"></label><label class="fld"><span>${t('time')}</span><input type="time" id="nh" value="19:00"></label></div>
    <div id="mx" hidden><label class="fld"><span>${t('opponent')}</span><input id="no" maxlength="40"></label>
      <div class="seg" id="nha"><button class="on" data-act="seg" data-v="home">${t('home')}</button><button data-act="seg" data-v="away">${t('away')}</button></div></div>
    <label class="fld"><span>${t('place')}</span><input id="np" value="Sportplatz Buchen" maxlength="60"></label>
    <label class="fld"><span>${t('note_optional')}</span><input id="nn" maxlength="140"></label>
    <label class="check" id="rpw"><input type="checkbox" id="nr"> ${t('repeat_weekly')}</label>${btns('nok')}`, el => {
    el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-act="seg"]'); if (!b || !b.closest('#nt')) return;
      const v = b.dataset.v; $('#mx', el).hidden = v !== 'match'; $('#tx', el).hidden = v !== 'event';
      $('#np', el).value = v === 'match' ? '' : v === 'event' ? 'Vereinsheim' : 'Sportplatz Buchen';
    });
    $('#nok', el).onclick = () => {
      const type = $('#nt .on', el).dataset.v;
      const evt = { type, date: $('#nd', el).value, time: $('#nh', el).value, place: $('#np', el).value.trim(), note: $('#nn', el).value.trim() };
      if (type === 'match') { evt.opponent = $('#no', el).value.trim() || '?'; evt.home = $('#nha .on', el).dataset.v === 'home'; }
      if (type === 'event') { evt.title = $('#ntt', el).value.trim() || t('club_event'); }
      if (!evt.date) return;
      const created = S.addEvent(evt, $('#nr', el).checked ? 4 : 1); closeSheet(); location.hash = '#/ev/' + created[0].id;
    };
  });
}

function attendanceSheet(eid) {
  sheet(`<h3>${t('confirm_attendance')}</h3><div class="card list flat">${S.players().map(p => `<label class="row"><input type="checkbox" class="att" data-id="${p.id}" ${S.attended(eid, p.id) ? 'checked' : ''}>${avatar(p, 'sm')}<span class="grow">${esc(p.name)}</span><small class="muted">${S.rsvp(eid, p.id)?.s === 'no' ? t('reason_' + S.rsvp(eid, p.id).reason) : ''}</small></label>`).join('')}</div>${btns('aok')}`, el => {
    $('#aok', el).onclick = () => { const m = {}; el.querySelectorAll('.att').forEach(c => { m[c.dataset.id] = c.checked; }); S.setAttendance(eid, m); closeSheet(); toast(t('attendance_saved')); };
  });
}

function matchSheet(eid) {
  const e = S.event(eid), cur = S.matchStats(eid);
  const pl = S.players().sort((a, b) => (S.rsvp(eid, b.id)?.s === 'yes') - (S.rsvp(eid, a.id)?.s === 'yes') || a.num - b.num);
  const st = {}; pl.forEach(p => { st[p.id] = cur[p.id] ? { ...cur[p.id], on: true } : { min: 90, g: 0, a: 0, y: 0, r: 0, on: !Object.keys(cur).length && S.rsvp(eid, p.id)?.s === 'yes' }; });
  const res = e.result || { us: 0, them: 0 };
  const step = (pid, k) => `<span class="step"><button data-st="${pid}" data-k="${k}" data-d="-1">−</button><i id="v-${pid}-${k}">${st[pid][k]}</i><button data-st="${pid}" data-k="${k}" data-d="1">+</button></span>`;
  sheet(`<h3>${t('match_report')} · ${evTitle(e)}</h3><p class="small muted">${t('report_hint')}</p>
    <div class="score"><div><small>TTSC</small>${scoreStep('us', res.us)}</div><b>:</b><div><small>${esc(e.opponent)}</small>${scoreStep('them', res.them)}</div></div>
    <div class="rep">${pl.map(p => `<div class="rep-row ${st[p.id].on ? 'on' : ''}" id="r-${p.id}">
      <label class="rep-name"><input type="checkbox" data-on="${p.id}" ${st[p.id].on ? 'checked' : ''}>${avatar(p, 'sm')}<span>${esc(p.name.split(' ')[0])}</span></label>
      <div class="rep-vals"><label class="mins"><input type="number" inputmode="numeric" min="0" max="120" data-min="${p.id}" value="${st[p.id].min}">'</label>
        <span class="lab">${ic('ball')}</span>${step(p.id, 'g')}<span class="lab as">A</span>${step(p.id, 'a')}
        <span class="cards"><button class="card-btn y ${st[p.id].y ? 'on' : ''}" data-card="${p.id}" data-k="y" aria-label="${t('yellow')}"></button><button class="card-btn r ${st[p.id].r ? 'on' : ''}" data-card="${p.id}" data-k="r" aria-label="${t('red')}"></button></span></div></div>`).join('')}</div>
    <div class="sheet-btns sticky"><button class="btn" data-act="close-sheet">${t('cancel')}</button><button class="btn primary" id="mok">${t('save')}</button></div>`, el => {
    const setOn = (pid, on) => { st[pid].on = on; $('#r-' + pid, el).classList.toggle('on', on); $(`[data-on="${pid}"]`, el).checked = on; };
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.st) { const s = st[b.dataset.st], k = b.dataset.k; s[k] = Math.max(0, Math.min(9, s[k] + +b.dataset.d)); $(`#v-${b.dataset.st}-${k}`, el).textContent = s[k]; if (s[k] && !s.on) setOn(b.dataset.st, true); }
      if (b.dataset.card) { const s = st[b.dataset.card]; s[b.dataset.k] = s[b.dataset.k] ? 0 : 1; b.classList.toggle('on', !!s[b.dataset.k]); }
      if (b.dataset.sc) { const i = $('#sc-' + b.dataset.sc, el); i.textContent = Math.max(0, Math.min(30, +i.textContent + +b.dataset.d)); }
    });
    el.addEventListener('change', ev => { const c = ev.target; if (c.dataset.on) setOn(c.dataset.on, c.checked); if (c.dataset.min) st[c.dataset.min].min = Math.max(0, Math.min(120, +c.value || 0)); });
    $('#mok', el).onclick = () => {
      const out = {}; Object.entries(st).forEach(([pid, s]) => { if (s.on) out[pid] = { min: s.min, g: s.g, a: s.a, y: s.y, r: s.r }; });
      S.saveMatch(eid, { us: +$('#sc-us', el).textContent, them: +$('#sc-them', el).textContent }, out); closeSheet(); toast(t('report_saved'));
    };
  });
}
function scoreSheet(eid) {
  const e = S.event(eid), res = e.result || { us: 0, them: 0 };
  sheet(`<h3>${t('enter_score')} · ${evTitle(e)}</h3><p class="small muted">${t('score_hint')}</p>
    <div class="score"><div><small>TTSC</small>${scoreStep('us', res.us)}</div><b>:</b><div><small>${esc(e.opponent)}</small>${scoreStep('them', res.them)}</div></div>
    <div class="sheet-btns"><button class="btn" data-act="close-sheet">${t('cancel')}</button><button class="btn primary" id="sok">${t('save')}</button></div>`, el => {
    el.addEventListener('click', ev => { const b = ev.target.closest('button[data-sc]'); if (!b) return; const i = $('#sc-' + b.dataset.sc, el); i.textContent = Math.max(0, Math.min(30, +i.textContent + +b.dataset.d)); });
    $('#sok', el).onclick = () => { S.saveScore(eid, { us: +$('#sc-us', el).textContent, them: +$('#sc-them', el).textContent }); closeSheet(); toast(t('score_saved')); render(); };
  });
}
const scoreStep = (k, v) => `<span class="step big"><button data-sc="${k}" data-d="-1">−</button><i id="sc-${k}">${v}</i><button data-sc="${k}" data-d="1">+</button></span>`;
const tagPicker = (id, keys, prefix, sel = []) => `<div class="chips" id="${id}">${keys.map(k => chip(prefix + k, sel.includes(k), `data-act="toggle" data-v="${k}"`)).join('')}</div>`;

function pickPlayerSheet(coach) {
  sheet(`<h3>${t('pick_player')}</h3><div class="card list flat">${S.players().map(p => `<button class="row" data-pick="${p.id}">${avatar(p, 'sm')}<span class="grow">${esc(p.name)}</span><span class="chev">›</span></button>`).join('')}</div>`, el => {
    el.addEventListener('click', ev => { const b = ev.target.closest('[data-pick]'); if (b) coachNoteSheet(b.dataset.pick, coach); });
  });
}
function coachNoteSheet(pid, coach) {
  const p = S.user(pid), last = S.pastEvents().find(e => S.attended(e.id, pid));
  sheet(`<h3>${t('note_to', { name: esc(p.name) })}</h3><p class="small muted">${ic('lock')} ${t('private_hint')} ${t('multi_hint')}</p>
    <div class="lbl good">${t('went_well')}</div>${tagPicker('cg', TAGS, 'tag_')}
    <div class="lbl imp">${t('to_improve')}</div>${tagPicker('ci', TAGS, 'tag_')}
    <label class="fld"><span>${t('note_optional')}</span><textarea id="ct" rows="3" maxlength="500"></textarea></label>${btns('cok')}`, el => {
    $('#cok', el).textContent = t('send');
    $('#cok', el).onclick = () => {
      const good = chosen(el, '#cg'), improve = chosen(el, '#ci'), text = $('#ct', el).value.trim();
      if (!good.length && !improve.length && !text) return;
      S.addNote({ kind: 'coach', from: coach.id, to: pid, eid: last?.id, good, improve, text }); closeSheet(); toast(t('note_sent'));
    };
  });
}
function feedbackSheet(u) {
  sheet(`<h3>${t('feedback_coach')}</h3><p class="small muted">${ic('lock')} ${t('feedback_hint')}</p>${tagPicker('ft', FB_TAGS, 'fb_')}
    <label class="fld"><span>${t('note')}</span><textarea id="fx" rows="4" maxlength="500"></textarea></label>${btns('fok')}`, el => {
    $('#fok', el).textContent = t('send');
    $('#fok', el).onclick = () => {
      const tags = chosen(el, '#ft'), text = $('#fx', el).value.trim(); if (!tags.length && !text) return;
      S.addNote({ kind: 'toCoach', from: u.id, to: 'coaches', tags, text }); closeSheet(); toast(t('note_sent'));
    };
  });
}
function selfSheet(eid, u) {
  const e = S.event(eid), cur = S.selfOf(u.id, eid) || { rating: 0, good: [], improve: [], text: '' };
  let rating = cur.rating;
  sheet(`<h3>${t('assess_prompt', { event: evTitle(e) })}</h3><p class="small muted">${fmtDate(e.date)} · ${ic('lock')} ${t('private_area')}</p>
    <div class="lbl">${t('rating')}</div><div class="stars" id="ss">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}" class="${i <= rating ? 'on' : ''}">★</button>`).join('')}</div>
    <div class="lbl good">${t('went_well')}</div>${tagPicker('sg', TAGS, 'tag_', cur.good)}
    <div class="lbl imp">${t('to_improve')}</div>${tagPicker('si', TAGS, 'tag_', cur.improve)}
    <label class="fld"><span>${t('note_optional')}</span><textarea id="sx" rows="2" maxlength="300">${esc(cur.text)}</textarea></label>${btns('sok')}`, el => {
    $('#ss', el).onclick = ev => { const b = ev.target.closest('button'); if (!b) return; rating = +b.dataset.v; el.querySelectorAll('#ss button').forEach(x => x.classList.toggle('on', +x.dataset.v <= rating)); };
    $('#sok', el).onclick = () => {
      if (!rating) { $('#ss', el).classList.add('shake'); setTimeout(() => $('#ss', el).classList.remove('shake'), 400); return; }
      S.addSelf({ pid: u.id, eid, rating, good: chosen(el, '#sg'), improve: chosen(el, '#si'), text: $('#sx', el).value.trim() }); closeSheet(); toast(t('self_saved'));
    };
  });
}
function addPlayerSheet(role = 'player', admin = false) {
  const server = !S.isDemo();
  sheet(`<h3>${admin ? t('invite_person') : t('add_player')}</h3>
    ${server ? `<p class="small muted">${t('invite_hint')}</p>` : ''}
    <label class="fld"><span>${t('name')}</span><input id="pn" maxlength="40"></label>
    ${server ? `<label class="fld"><span>${t('email')}</span><input id="pe" type="email" inputmode="email" autocomplete="off" maxlength="120"></label>` : ''}
    ${admin ? `<label class="fld"><span>${t('role')}</span><select id="pr">${S.ROLES.map(r => `<option value="${r}" ${r === role ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}</select></label>` : ''}
    ${admin ? `<label class="check" id="ppw"><input type="checkbox" id="pplays"> ${t('also_plays')}</label>` : ''}
    <div class="two" id="pfx"><label class="fld"><span>${t('number')}</span><input id="pu" type="number" inputmode="numeric" min="1" max="99"></label>
      <label class="fld"><span>${t('position')}</span><select id="pp">${['TW', 'AB', 'MF', 'ST'].map(p => `<option value="${p}">${t('pos_' + p)}</option>`).join('')}</select></label></div>
    <label class="fld"><span>${t('language')}</span><select id="pl">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === getLang() ? 'selected' : ''}>${v}</option>`).join('')}</select></label>${btns('pok')}`, el => {
    const pr = $('#pr', el), pp = $('#pplays', el);
    if (pr) { const sync = () => { const pl = pr.value === 'player'; $('#ppw', el).hidden = pl; $('#pfx', el).hidden = !pl && !pp.checked; }; pr.onchange = sync; pp.onchange = sync; sync(); }
    $('#pok', el).onclick = () => {
      const name = $('#pn', el).value.trim(), email = $('#pe', el)?.value.trim() || '';
      if (!name || (server && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))) { el.querySelector(name ? '#pe' : '#pn').focus(); return; }
      const r = pr ? pr.value : 'player', plays = r === 'player' || !!pp?.checked;
      const d = { name, email, num: plays ? $('#pu', el).value : '', pos: plays ? $('#pp', el).value : '', lang: $('#pl', el).value };
      if (server) { if (r === 'player') S.addPlayer(d); else S.invite({ ...d, role: r, plays }); closeSheet(); toast(t('invite_sent')); return; }
      const p = S.addPlayer(d); closeSheet(); location.hash = '#/p/' + p.id;
    };
  });
}
// Instagram graphics (js/share.js), loaded only when needed
let gfx = { kind: null, format: 'story', photo: null };
// club slogan at the bottom of the graphics: the last choice is kept on the phone ('none' = without); first slogan by default
const gfxSlogan = () => { const v = S.pref('gfx-slogan'), L = CLUB.slogans || []; return v === 'none' ? '' : L.includes(v) ? v : (L[0] || ''); };
async function graphicSheet(eid) {
  const e = S.event(eid); if (!e) return;
  const G = await import('./share.js'); await G.ready();
  gfx.kind = e.result ? 'end' : 'pre';
  const logoUrl = await S.clubLogo(e.opponent); gfx.opp = logoUrl ? await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = logoUrl; }) : null;
  sheet(`<h3>${ic('cam')} ${t('graphic')}</h3>
    <div class="seg" id="gk"><button data-v="pre">${t('gfx_pre')}</button><button data-v="end" ${e.result ? '' : 'disabled'}>${t('gfx_end')}</button></div>
    <div class="seg" id="gf"><button data-v="story">Story 9:16</button><button data-v="post">Post 4:5</button></div>
    <div class="gfx-wrap"><canvas id="gc"></canvas></div>
    <label class="btn block"><input type="file" accept="image/*" id="gp" hidden>${ic('img')} ${t('gfx_photo')}</label>
    <p class="small muted">${t('gfx_hint')}</p>
    <div class="sheet-btns"><button class="btn" id="gd">${ic('down')} ${t('gfx_save')}</button><button class="btn primary" id="gs">${ic('share')} ${t('gfx_share')}</button></div>
    <button class="btn danger-ghost block" data-act="close-sheet">${t('cancel')}</button>`, el => {
    const cv = $('#gc', el);
    const scorers = () => Object.entries(S.matchStats(e.id)).filter(([, s]) => s.g).map(([pid, s]) => ({ name: S.user(pid)?.name || '', g: s.g })).sort((a, b) => b.g - a.g);
    const draw = () => {
      el.querySelectorAll('#gk button').forEach(b => b.classList.toggle('on', b.dataset.v === gfx.kind));
      el.querySelectorAll('#gf button').forEach(b => b.classList.toggle('on', b.dataset.v === gfx.format));
      if (gfx.kind === 'end' && e.result) G.endstand(cv, e, { format: gfx.format, photo: gfx.photo, scorers: scorers(), opp: gfx.opp });
      else G.matchday(cv, e, { format: gfx.format, photo: gfx.photo, opp: gfx.opp });
    };
    $('#gk', el).onclick = ev => { const b = ev.target.closest('button'); if (b && !b.disabled) { gfx.kind = b.dataset.v; draw(); } };
    $('#gf', el).onclick = ev => { const b = ev.target.closest('button'); if (b) { gfx.format = b.dataset.v; draw(); } };
    $('#gp', el).onchange = ev => { const f = ev.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { gfx.photo = i; draw(); }; i.src = URL.createObjectURL(f); };
    const name = () => `ttsc-${gfx.kind === 'end' ? 'endstand' : 'matchday'}-${e.date}-${gfx.format}.png`;
    $('#gs', el).onclick = () => G.shareCanvas(cv, name()).catch(() => {});
    // phones: the share menu has 'Save Image' (goes to Photos); computers: download the file
    $('#gd', el).onclick = () => { toast(t('gfx_save_hint')); G.shareCanvas(cv, name()).catch(() => {}); };
    draw();
  });
}
function qrSheet() {
  sheet(`<h3>${t('join_qr')}</h3><p class="small muted">${t('join_qr_hint')}</p>
    <img class="qr" src="assets/join-qr.svg" alt="QR" width="280" height="280">
    <p class="center small"><b>meistergames.github.io/TTSC</b></p>
    <a class="btn block" href="afis.html" target="_blank" rel="noopener">${ic('print')} ${t('join_poster')}</a>
    <div class="sheet-btns"><button class="btn" data-act="close-sheet">${t('close')}</button></div>`);
}
function approveSheet(id) {
  const x = S.user(id); if (!x) return;
  const { fb, guess } = squadGuess(x);
  sheet(`<h3>${t('approve')}: ${esc(x.name)}</h3>
    ${fb.length ? `<label class="fld"><span>${t('fb_name')}</span><select id="afb"><option value="">${t('fb_none')}</option>${fb.map(r => `<option ${guess === r ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>` : ''}
    <label class="fld"><span>${t('name')}</span><input id="anm" maxlength="50" value="${esc(guess ? guess.name : x.name)}"></label>
    <label class="fld"><span>${t('role')}</span><select id="arl">${S.ROLES.map(r => `<option value="${r}" ${r === (guess ? 'player' : 'member') ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}</select></label>
    <label class="check" id="apw" hidden><input type="checkbox" id="apl"> ${t('also_plays')}</label>
    <div class="two" id="afx"><label class="fld"><span>${t('number')}</span><input id="anu" type="number" inputmode="numeric" min="1" max="99" value="${x.num || ''}"></label>
      <label class="fld"><span>${t('position')}</span><select id="aps">${['TW', 'AB', 'MF', 'ST'].map(p => `<option value="${p}" ${p === 'MF' ? 'selected' : ''}>${t('pos_' + p)}</option>`).join('')}</select></label></div>${btns('aok')}`, el => {
    const rl = $('#arl', el), pl = $('#apl', el);
    // someone found in the fussball.de squad starts as a player, everyone else as a club member
    const sync = () => { const p = rl.value === 'player'; $('#apw', el).hidden = p || rl.value === 'member'; if (rl.value === 'member') pl.checked = false; $('#afx', el).hidden = !p && !pl.checked; };
    rl.onchange = sync; pl.onchange = sync; sync();
    const f = $('#afb', el); if (f) f.onchange = () => { if (f.value) { $('#anm', el).value = f.value; if (rl.value === 'member') { rl.value = 'player'; sync(); } } };
    $('#aok', el).textContent = t('approve');
    $('#aok', el).onclick = () => {
      const name = $('#anm', el).value.trim(); if (!name) return;
      S.approve(id, { role: rl.value, plays: pl.checked, name, num: $('#anu', el).value, pos: $('#aps', el).value });
      closeSheet(); toast(t('approved', { name }));
    };
  });
}
function addMemberSheet() {
  sheet(`<h3>${t('add_member')}</h3><label class="fld"><span>${t('name')}</span><input id="mn" maxlength="50"></label>
    <div class="two"><label class="fld"><span>${t('member_type')}</span><select id="mt">${['active', 'passive', 'support'].map(k => `<option value="${k}">${t('m_' + k)} (${S.FEES[k]}€)</option>`).join('')}</select></label>
    <label class="fld"><span>${t('member_since', { y: '' }).replace(/[:\s]+$/, '')}</span><input id="ms" type="number" value="${new Date().getFullYear()}"></label></div>${btns('mok')}`, el => {
    $('#mok', el).onclick = () => { const name = $('#mn', el).value.trim(); if (!name) return; S.addMember({ name, type: $('#mt', el).value, since: +$('#ms', el).value }); closeSheet(); };
  });
}
function addBookingSheet() {
  const d = new Date(); d.setDate(d.getDate() + 7);
  sheet(`<h3>${t('add_booking')}</h3><label class="fld"><span>${t('event_title')}</span><input id="bt" maxlength="60"></label>
    <div class="two"><label class="fld"><span>${t('date')}</span><input type="date" id="bd" value="${d.toISOString().slice(0, 10)}"></label><label class="fld"><span>${t('time')}</span><input type="time" id="bh" value="18:00"></label></div>
    <label class="fld"><span>${t('organizer')}</span><input id="bw" maxlength="60"></label><label class="fld"><span>${t('note_optional')}</span><input id="bn" maxlength="120"></label>${btns('bok')}`, el => {
    $('#bok', el).onclick = () => { const title = $('#bt', el).value.trim(); if (!title) return; S.addBooking({ title, date: $('#bd', el).value, time: $('#bh', el).value, who: $('#bw', el).value.trim(), note: $('#bn', el).value.trim() }); closeSheet(); };
  });
}
function addRepairSheet(u) {
  sheet(`<h3>${t('add_repair')}</h3><label class="fld"><span>${t('event_title')}</span><input id="rti" maxlength="60"></label>
    <label class="fld"><span>${t('description')}</span><textarea id="rtx" rows="3" maxlength="400"></textarea></label>${btns('rpk')}`, el => {
    $('#rpk', el).onclick = () => { const title = $('#rti', el).value.trim(); if (!title) return; S.addRepair({ title, text: $('#rtx', el).value.trim(), by: u.id }); closeSheet(); };
  });
}

function exportCsv() {
  const head = ['Nr', 'Name', 'Position', 'Anwesenheit %', 'Trainings', 'Trainings besucht', 'Spiele', 'Minuten', 'Tore', 'Vorlagen', 'Gelb', 'Rot'];
  const rows = S.players().map(p => { const s = S.playerStats(p.id); return [p.num, p.name, p.pos, s.rate, s.trainings, s.tAtt, s.m, s.min, s.g, s.a, s.y, s.r]; });
  const csv = '﻿' + [head, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `ttsc-statistik-${S.TODAY()}.csv`; a.click();
}

// ---------- game overlay ----------
let gameO = null;
// ---------- quiz (js/quiz.js): host on a TV/projector, everyone joins with a code ----------
// club questions come from data every member sees anyway: season goals, results, table, player of the match, shirt numbers
function quizClubData() {
  const L = S.league() || STATIC_LEAGUE, us = L?.rows?.find(r => r[1] === L.us);
  let scorers = S.seasonStats().map(r => ({ name: r.name, goals: r.goals }));
  if (!scorers.length) scorers = S.players().map(p => ({ name: p.name, goals: S.playerStats(p.id).g }));
  return { scorers, place: us ? +us[0] : null, motm: S.motmCounts(),
    results: S.pastEvents().filter(e => e.type === 'match' && e.result && e.opponent).slice(0, 8).map(e => ({ opp: e.opponent, us: e.result.us, them: e.result.them })),
    players: S.players().filter(p => p.num).map(p => ({ name: p.name, num: p.num })) };
}
const quizMe = u => ({ id: Math.random().toString(36).slice(2, 10), name: u.name });
async function quizHost(u) {
  const Q = await import('./quiz.js'), R = await import('./remote.js');
  Q.host({ demo: S.isDemo(), token: S.isDemo() ? null : await R.token(), club: quizClubData(), bots: S.isDemo() ? S.players().filter(p => p.id !== u.id).slice(0, 5).map(p => p.name) : [] });
}
function quizJoin(u) {
  sheet(`<h2>${t('qz_join')}</h2><label class="fld"><span>${t('qz_code')}</span><input id="qzc" inputmode="numeric" maxlength="7" class="code-in" placeholder="123 456" autocomplete="off"></label>
    <p class="muted small" id="qze"></p><button class="btn primary block" id="qzgo">${t('qz_join')}</button>`, el => {
    const inp = el.querySelector('#qzc'); inp.focus();
    const go = async () => { const code = inp.value.replace(/\D/g, ''); if (code.length !== 6) { el.querySelector('#qze').textContent = t('qz_code_bad'); return; }
      closeSheet(); const Q = await import('./quiz.js'), R = await import('./remote.js');
      Q.join({ code, me: quizMe(u), demo: S.isDemo(), token: S.isDemo() ? null : await R.token() }); };
    el.querySelector('#qzgo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  });
}
function openGame(id) {
  const g = IQ.find(x => x.id === id); if (!g) return;
  closeGame(true);
  gameO = document.createElement('div'); gameO.className = 'play-o';
  gameO.innerHTML = `<div class="play-bar"><button type="button" class="back-btn" data-act="play-close" aria-label="${t('back')}">‹</button><span class="top-t">${esc(g.name)}</span></div><iframe src="${g.path}?lang=${getLang()}" title="${esc(g.name)}"></iframe>`;
  document.body.appendChild(gameO); document.body.classList.add('playing');
  try { history.pushState({ play: id }, ''); } catch (e) { /* ignore */ }
}
function closeGame(silent) {
  if (!gameO) return;
  gameO.remove(); gameO = null; document.body.classList.remove('playing');
  if (!silent) render();
}
window.addEventListener('popstate', () => closeGame());
window.addEventListener('message', e => {
  const d = e.data;
  if (e.origin !== location.origin || !gameO || !d || d.source !== 'ttsc-games') return;
  if (e.source !== gameO.querySelector('iframe').contentWindow) return;
  const x = S.addGameResult(d); if (!x) return;
  toast(t('iq_saved'));
  // football-IQ games also raise the player level (the same level as Düello; it unlocks looks only)
  const u = S.me(), prof = S.duelOf(u.id), lv0 = duelLevel(prof.xp);
  const gain = Math.round((10 + x.acc * 0.4) * ({ easy: 1, medium: 1.25, hard: 1.5 }[x.level] || 1.25));
  prof.xp += gain; S.saveDuel(prof);
  const lv = duelLevel(prof.xp), a0 = duelXpAt(lv), a1 = duelXpAt(lv + 1);
  e.source.postMessage({ source: 'ttsc-app', xp: { gain, pct: (prof.xp - a0) / (a1 - a0) * 100, label: t('iq_xp_lv', { n: lv, a: prof.xp - a0, b: a1 - a0 }), up: lv > lv0 ? t('du_lvlup', { n: lv }) : '' } }, location.origin);
});

// ---------- actions ----------
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const u = S.me(), a = b.dataset.act;
  switch (a) {
    case 'login': S.login(b.dataset.id); location.hash = '#/'; break;
    case 'play': S.logPlay(b.dataset.g); openGame(b.dataset.g); break;
    case 'duel': import('./duel.js').then(D => D.open(S.me())); break;
    case 'qz-host': S.logPlay('Quiz'); quizHost(S.me()); break;
    case 'qz-join': S.logPlay('Quiz'); quizJoin(S.me()); break;
    case 'ext-game': S.logPlay(b.dataset.g); break; // the link itself opens the game
    case 'usage': usageSheet(b.dataset.g); break;
    case 'game-add': addGameSheet(); break;
    case 'game-aud': { const l = S.extraGames(), g = l[+b.dataset.i]; if (g) { g.aud = g.aud === 'admin' ? 'all' : 'admin'; S.setExtraGames(l); render(); } break; }
    case 'game-del': { const l = S.extraGames(); l.splice(+b.dataset.i, 1); S.setExtraGames(l); render(); break; }
    case 'play-close': { const own = history.state && history.state.play; closeGame(); if (own) history.back(); break; } // close at once, then drop our history step
    case 'login-lang': localStorage.setItem('ttsc-lang', b.dataset.v); render(); break;
    case 'login-restart': loginStep = 'email'; render(); break;
    case 'intro-edit': { const me = S.me(); if (me) S.setPref('intro-' + me.id, ''); render(); break; }
    case 'approve': approveSheet(b.dataset.id); break;
    case 'show-qr': qrSheet(); break;
    case 'graphic': graphicSheet(b.dataset.eid); break;
    case 'demo-on': S.useDemo(true); break;
    case 'demo-off': S.logout(); S.useDemo(false); location.hash = '#/'; break;
    case 'retry': S.reload(); render(); break;
    case 'invite': addPlayerSheet('player', true); break;
    case 'install': if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); } break;
    case 'import-go': { const d = pendingImport; if (!d) break; b.disabled = true;
      S.importSeason(d).then(() => { pendingImport = null; toast(t('import_done', { n: d.rows.length })); location.hash = '#/stats/players'; })
        .catch(e => { b.disabled = false; toast(t('sync_error') + ': ' + e.message); }); break; }
    case 'push-on': b.disabled = true; S.enablePush().then(() => { pushOn = true; toast(t('push_on')); render(); })
      .catch(e => { b.disabled = false; toast(e.message === 'permission' ? t('push_denied') : t('sync_error') + ': ' + e.message); render(); }); break;
    case 'push-off': S.disablePush().then(() => { pushOn = false; render(); }); break;
    case 'push-hide': S.setPref('push-hidden', '1'); render(); break;
    case 'install-hide': S.setPref('install-hidden', '1'); render(); break;
    case 'tour-next': if (tourStep >= tourSteps().length - 1) { S.setPref('tour-done', '1'); tourStep = 0; } else tourStep++; render(); break;
    case 'tour-skip': S.setPref('tour-done', '1'); tourStep = 0; render(); break;
    case 'tour-push': b.disabled = true; S.enablePush().then(() => { pushOn = true; toast(t('push_on')); }).catch(() => toast(t('push_denied'))).finally(() => { S.setPref('tour-done', '1'); tourStep = 0; render(); }); break;
    case 'steps-hide': S.setPref('steps-done', '1'); render(); break;
    case 'tour-again': S.setPref('tour-done', ''); S.setPref('tour-demo', S.isDemo() ? '1' : ''); tourStep = 1; render(); break;
    case 'approve-all': approveAllSheet(); break;
    case 'idea': $('#drawer')?.classList.remove('open'); ideaSheet(); break;
    case 'ib-done': S.setIdeaDone(b.dataset.id, b.dataset.v !== '0'); render(); break;
    case 'share-app': { const d = { title: 'TTSC Buchen', text: t('share_text'), url: location.origin + location.pathname };
      if (navigator.share) navigator.share(d).catch(() => {}); else navigator.clipboard?.writeText(d.url).then(() => toast(t('link_copied'))); break; }
    case 'switch': S.logout(); loginStep = 'email'; location.hash = '#/'; break;
    case 'back': location.hash = '#/' + parentOf(parse(), u); break;
    case 'lang': S.setUserLang(b.dataset.v); break;
    case 'avail': S.setAvailability(u.id, b.dataset.v); break;
    case 'rsvp-yes': S.setRsvp(b.dataset.eid, u.id, 'yes'); break;
    case 'rsvp-no': reasonSheet(b.dataset.eid, u); break;
    case 'cal-tab': calTab = b.dataset.v; render(); break;
    case 'cal-type': calType = b.dataset.v; render(); break;
    case 'notes-tab': notesTab = b.dataset.v; render(); break;
    case 'new-event': newEventSheet(); break;
    case 'del-event': if (confirm(t('delete') + '?')) { S.deleteEvent(b.dataset.eid); location.hash = '#/cal'; } break;
    case 'attendance': attendanceSheet(b.dataset.eid); break;
    case 'match-report': matchSheet(b.dataset.eid); break;
    case 'score': scoreSheet(b.dataset.eid); break;
    case 'rate': rateSheet(b.dataset.eid); break;
    case 'task-new': taskNewSheet(); break;
    case 'tip-step': { const i = $(`#tp-${b.dataset.k}-${b.dataset.eid}`); const v = i.textContent === '–' ? 0 : +i.textContent; i.textContent = i.textContent === '–' && +b.dataset.d < 0 ? 0 : Math.max(0, Math.min(30, v + +b.dataset.d)); break; }
    case 'tip-save': { const id = b.dataset.eid, a = $(`#tp-us-${id}`).textContent, c = $(`#tp-them-${id}`).textContent;
      if (a === '–' || c === '–') { toast(t('tip_need')); break; }
      if (S.saveTip(id, +a, +c, $(`#tj-${id}`).checked)) toast(t('tip_saved')); else toast(t('tip_closed'));
      render(); break; }
    case 'aw-announce': if (b.dataset.sure) { S.announceAwards(); toast(t('aw_sent')); render(); } else { b.dataset.sure = '1'; b.textContent = t('aw_sure'); } break;
    case 'gfx-format': gfx.format = b.dataset.v; render(); break;
    case 'slide-new': slideSheet(); break;
    case 'al-open': albumSheet(b.dataset.id, u); break;
    case 'al-del': if (b.dataset.sure) { S.deleteAlbum(b.dataset.id); closeSheet(); render(); } else { b.dataset.sure = '1'; b.textContent = t('task_sure'); } break;
    case 'cp-toggle': { const ids = new Set(S.clubPosters()); b.checked ? ids.add(b.dataset.id) : ids.delete(b.dataset.id); S.setClubPosters([...ids]); toast(t('tip_saved')); break; }
    case 'dk-kind': dk.off.has(b.dataset.v) ? dk.off.delete(b.dataset.v) : dk.off.add(b.dataset.v); render(); break;
    case 'dk-play': deckPlay(+b.dataset.i || 0); break;
    case 'dk-pdf': deckPdf(); break;
    case 'dk-pptx': deckPptx(b); break;
    case 'totw': ev.preventDefault(); totwSheet(b.dataset.id); break;
    case 'av-del': S.removeAvatar(); render(); break;
    case 'menu': $('#drawer')?.classList.add('open'); break;
    case 'menu-close': $('#drawer')?.classList.remove('open'); break;
    case 'slide-del': if (b.dataset.sure) { S.deleteSlide(b.dataset.id); render(); } else { b.dataset.sure = '1'; b.textContent = t('task_sure'); } break;
    case 'gfx-pstyle': gfx.pstyle = b.dataset.v; render(); break;
    case 'gfx-slogan': S.setPref('gfx-slogan', b.dataset.v); render(); break;
    case 'gfx-story': { const cv = $('#gc'); if (!cv) break; b.disabled = true;
      import('./share.js').then(G => G.toJpeg(cv)).then(blob => S.postStory(blob, '')).then(() => { toast(t('story_posted')); location.hash = '#/'; })
        .catch(() => { b.disabled = false; toast(t('story_fail')); }); break; }
    case 'story-next': storyStep(1); break;
    case 'story-prev': storyStep(-1); break;
    case 'story-close': location.hash = '#/'; break;
    case 'story-react': { S.reactStory(b.dataset.id, b.dataset.v); const mine = S.myReaction(b.dataset.id); b.parentElement.querySelectorAll('[data-act="story-react"]').forEach(x => x.classList.toggle('on', x.dataset.v === mine)); break; }
    case 'story-report': if (b.dataset.sure) { S.reportStory(b.dataset.id); b.disabled = true; b.textContent = t('story_reported'); } else { b.dataset.sure = '1'; b.textContent = t('story_report_sure'); storyPause(); } break;
    case 'story-del': if (b.dataset.sure) { S.deleteStory(b.dataset.id); toast(t('story_deleted')); location.hash = '#/'; } else { b.dataset.sure = '1'; b.textContent = t('task_sure'); storyPause(); } break;
    case 'story-viewers': storyPause(); viewersSheet(b.dataset.id); break;
    case 'gfx-nophoto': gfx.photo = null; render(); break;
    case 'gfx-share': case 'gfx-save': { if (b.dataset.act === 'gfx-save') toast(t('gfx_save_hint')); const cv = $('#gc'); if (cv) import('./share.js').then(G => G.shareCanvas(cv, gfx.name || 'ttsc.png')).catch(() => {}); break; }
    case 'tip-kind': S.setPref('tip-kind', b.dataset.v); render(); break;
    case 'bonus-save': { const v = $(`#ba-${b.dataset.q}`).value.trim(); if (!v) { toast(t('tip_need')); break; } toast(S.saveBonus(b.dataset.q, v) ? t('tip_saved') : t('tip_closed')); render(); break; }
    case 'bonus-new': bonusNewSheet(); break;
    case 'bonus-answer': { const q = S.bonusQuestions().find(x => x.id === b.dataset.q); const v = prompt(t('bonus_set'), q?.answer || ''); if (v !== null) { S.setBonusAnswer(b.dataset.q, v.trim()); render(); } break; }
    case 'bonus-del': if (b.dataset.sure) { S.deleteBonusQuestion(b.dataset.q); render(); } else { b.dataset.sure = '1'; b.textContent = t('task_sure'); } break;
    case 'task-answer': taskAnswerSheet(b.dataset.tid, S.me()); break;
    case 'task-undo': S.undoTask(b.dataset.tid); render(); break;
    // two taps: the first asks, the second deletes
    case 'task-del': if (b.dataset.sure) { S.deleteTask(b.dataset.tid); location.hash = '#/tasks'; } else { b.dataset.sure = '1'; b.textContent = t('task_sure'); } break;
    case 'coach-note': coachNoteSheet(b.dataset.pid, u); break;
    case 'pick-note': pickPlayerSheet(u); break;
    case 'fb-coach': feedbackSheet(u); break;
    case 'self': selfSheet(b.dataset.eid, u); break;
    case 'add-player': addPlayerSheet(); break;
    case 'add-member': addMemberSheet(); break;
    case 'only-open': onlyOpen = b.checked; render(); break;
    case 'fee': { const m = S.member(b.dataset.id); S.setFee(m.id, S.FEE_YEAR, !m.fees[S.FEE_YEAR]); break; }
    case 'add-booking': addBookingSheet(); break;
    case 'del-booking': if (confirm(t('delete') + '?')) S.deleteBooking(b.dataset.id); break;
    case 'add-repair': addRepairSheet(u); break;
    case 'repair-st': S.setRepairStatus(b.dataset.id, b.dataset.v); break;
    case 'sort': sortKey = b.dataset.v; render(); break;
    case 'csv': exportCsv(); break;
    case 'reset': if (confirm(t('reset_confirm'))) { S.resetDemo(); location.hash = '#/'; } break;
    case 'close-sheet': closeSheet(); break;
    case 'toggle': b.classList.toggle('on'); break;
    case 'pick-one': b.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); b.classList.add('on'); break;
    case 'seg': b.parentElement.querySelectorAll('button').forEach(c => c.classList.remove('on')); b.classList.add('on'); break;
  }
});
document.addEventListener('change', ev => {
  const c = ev.target.closest('[data-act-change]'); if (!c) return;
  if (c.dataset.actChange === 'role') S.setRole(c.dataset.id, c.value);
  if (c.dataset.actChange === 'gfx-item') { gfx.item = c.value; if (location.hash === '#/gfx/fest') gfx.caption = ''; render(); }
  if (c.dataset.actChange === 'gfx-who') { gfx.who = c.value; gfx.item = null; render(); }
  if (c.dataset.actChange === 'plays') S.setPlays(c.dataset.id, c.checked);
});
document.addEventListener('submit', async ev => {
  const intro = ev.target.closest('[data-form="intro"]');
  if (intro) { ev.preventDefault(); const name = $('#inm').value.trim(); if (name.length < 3) return; S.setMyIntro({ name, num: $('#inu').value }); return; }
  const lf = ev.target.closest('[data-form]');
  if (lf) {
    ev.preventDefault(); if (loginBusy) return;
    loginBusy = true;
    try {
      if (lf.dataset.form === 'login-email') { loginEmail = $('#lem').value.trim(); render(); await S.sendCode(loginEmail); loginStep = 'code'; }
      else { const code = $('#lco').value; render(); await S.verifyCode(loginEmail, code); loginStep = 'email'; location.hash = '#/'; }
    } catch (e) { toast(lf.dataset.form === 'login-code' ? t('login_wrong') : (e.message || t('sync_error'))); }
    loginBusy = false; render(); const c = $('#lco'); if (c) c.focus();
    return;
  }
  const f = ev.target.closest('.composer'); if (!f) return; ev.preventDefault();
  const i = $('#cm', f), text = i.value.trim(); if (!text) return;
  S.sendMessage(f.dataset.ch, S.me().id, text);
  const n = $('.composer #cm'); if (n) n.focus();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

S.load();
S.onChange(render);
S.onError(e => toast(t('sync_error') + (e?.message ? ': ' + e.message : '')));
window.addEventListener('hashchange', () => { sessionStorage.setItem('ttsc-nav', '1'); closeSheet(); render(); });
render();
// ---------- installable app (PWA) ----------
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });
window.addEventListener('appinstalled', () => { installEvt = null; S.setPref('install-hidden', '1'); render(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // a new version took over: offer a one-tap reload instead of silently running old code
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) updateBanner(); });
}
function updateBanner() {
  if ($('#upd')) return;
  const b = document.createElement('button'); b.id = 'upd'; b.className = 'upd'; b.textContent = t('update_ready');
  b.onclick = () => location.reload(); document.body.appendChild(b);
}

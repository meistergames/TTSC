// Offline support: app files are cached; new versions load in the background (network first).
const CACHE = 'ttsc-team-v67';
const FILES = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/store.js', 'js/i18n.js', 'js/config.js', 'js/remote.js', 'js/share.js', 'js/club.js', 'js/deck.js', 'js/news.js', 'js/rt.js', 'js/duel.js', 'js/duel/engine.js', 'js/duel/football.js', 'js/duel/career.js', 'assets/duel/ball-1.webp', 'assets/duel/ball-2.webp', 'assets/duel/ball-3.webp', 'assets/duel/ball-4.webp', 'assets/duel/ball-5.webp', 'assets/duel/band-1.webp', 'assets/duel/band-2.webp', 'assets/duel/band-3.webp', 'assets/duel/band-4.webp', 'assets/duel/band-5.webp', 'assets/duel/band-6.webp', 'assets/duel/shoe-1.webp', 'assets/duel/shoe-2.webp', 'assets/duel/shoe-3.webp', 'assets/duel/shoe-4.webp', 'assets/duel/shoe-5.webp', 'assets/duel/shoe-6.webp', 'assets/duel/shoe-7.webp', 'assets/duel/ball-10.webp', 'assets/duel/ball-11.webp', 'assets/duel/ball-6.webp', 'assets/duel/ball-7.webp', 'assets/duel/ball-8.webp', 'assets/duel/ball-9.webp', 'assets/duel/band-10.webp', 'assets/duel/band-11.webp', 'assets/duel/band-12.webp', 'assets/duel/band-7.webp', 'assets/duel/band-8.webp', 'assets/duel/band-9.webp', 'assets/duel/shoe-10.webp', 'assets/duel/shoe-11.webp', 'assets/duel/shoe-12.webp', 'assets/duel/shoe-13.webp', 'assets/duel/shoe-14.webp', 'assets/duel/shoe-8.webp', 'assets/duel/shoe-9.webp', 'js/quiz.js', 'js/quiz-bank.js', 'js/quiz-extra.js', 'manifest.webmanifest', 'datenschutz.html', 'afis.html', 'assets/join-qr.svg', 'assets/fonts/Barlow-Regular.woff', 'assets/fonts/Barlow-Medium.woff', 'assets/fonts/Barlow-SemiBold.woff', 'assets/fonts/Barlow-Bold.woff', 'assets/fonts/BarlowCondensed-SemiBold.woff', 'assets/fonts/BarlowCondensed-Bold.woff', 'data/league.json', 'assets/logo.png', 'assets/icon-192.png', 'assets/games/pusula.png', 'assets/games/sancak.png', 'assets/games/petek.png', 'games/common.css', 'games/common.js', 'games/omuz/index.html', 'games/son-kare/index.html', 'games/kor-nokta/index.html', 'games/taktik/index.html', 'assets/duel/char-1-a.webp', 'assets/duel/char-1-h.webp', 'assets/duel/char-1-n.webp', 'assets/duel/char-10-a.webp', 'assets/duel/char-10-h.webp', 'assets/duel/char-10-n.webp', 'assets/duel/char-11-a.webp', 'assets/duel/char-11-h.webp', 'assets/duel/char-11-n.webp', 'assets/duel/char-12-a.webp', 'assets/duel/char-12-h.webp', 'assets/duel/char-12-n.webp', 'assets/duel/char-2-a.webp', 'assets/duel/char-2-h.webp', 'assets/duel/char-2-n.webp', 'assets/duel/char-3-a.webp', 'assets/duel/char-3-h.webp', 'assets/duel/char-3-n.webp', 'assets/duel/char-4-a.webp', 'assets/duel/char-4-h.webp', 'assets/duel/char-4-n.webp', 'assets/duel/char-5-a.webp', 'assets/duel/char-5-h.webp', 'assets/duel/char-5-n.webp', 'assets/duel/char-6-a.webp', 'assets/duel/char-6-h.webp', 'assets/duel/char-6-n.webp', 'assets/duel/char-7-a.webp', 'assets/duel/char-7-h.webp', 'assets/duel/char-7-n.webp', 'assets/duel/char-8-a.webp', 'assets/duel/char-8-h.webp', 'assets/duel/char-8-n.webp', 'assets/duel/char-9-a.webp', 'assets/duel/char-9-h.webp', 'assets/duel/char-9-n.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // always ask the server for the newest file (GitHub Pages lets browsers keep files 10 minutes otherwise)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});

// Push notifications: show them, and open the right screen when tapped.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'TTSC', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'TTSC', { body: d.body || '', tag: d.tag, renotify: !!d.tag, icon: 'assets/icon-192.png', badge: 'assets/icon-192.png', data: { url: d.url || '#/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL('./' + (e.notification.data && e.notification.data.url || ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (w) { w.navigate(target).catch(() => {}); return w.focus(); }
    return self.clients.openWindow(target);
  }));
});

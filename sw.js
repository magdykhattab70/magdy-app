// Service worker: keeps the app files so it opens offline. Football data always comes live from the network.
const CACHE = 'mk-app-v154';
const FILES = ['./', './?v=46', './index.html', './style.css', './polish.css', './glyphs95.js', './budgetwarn96.js', './assistant97.js', './hindawi104.js', './shelfdata98.js', './shelf98.js', './wife113.js', './kitchen113.js', './daily116.js', './money117.js', './hifz.js', './suggest119-data.js', './suggest119.js', './gymplan122.js', './weight122.js', './duas122.js', './school122.js', './famtasks123.js', './album124.js', './home128.js', './bulkexp.js', './sleep126.js', './stand135.js', './doses126.js', './calc137.js', './child139.js', './kid143.js', './buy144.js', './backup146.js', './kidfile149.js', './csv151.js', './app.js', './config.js', './books.js', './library.js', './libcat.js', './gsearch.js', './privacy.js', './leagues.js', './today.js', './pie2.js', './bonus83.js', './fixtures84.js', './khatma98.js', './jumaa88.js', './water89.js', './unify93.js', './voice92.js', './ai.js', './cal.js', './tasks2.js', './notes2.js', './planner2.js', './games.js', './photo.js', './adhkar.js', './quran.js', './quran-2.js', './quran-3.js', './quran-4.js', './quran-5.js', './quran-6.js', './quran-7.js', './quran-8.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // other sites: network only
  // same-site files: try the network first (so edits to config.js show up), fall back to saved copy offline
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});

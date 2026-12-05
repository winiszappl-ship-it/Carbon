// Service worker: działanie offline + przypomnienia o treningu.
const VERSION = 'carbon-v10';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css',
  'js/app.js', 'js/data.js', 'js/body.js', 'js/charts.js', 'js/calc.js', 'js/level.js', 'js/sports.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];
const CONFIG_CACHE = 'carbon-config';

self.addEventListener('install', e => {
  // cache: 'reload' – pobierz świeże pliki z serwera, z pominięciem pamięci podręcznej przeglądarki
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION && k !== CONFIG_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Najpierw sieć (żeby aktualizacje docierały od razu), w razie braku – cache.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      // 'no-cache' = zawsze zapytaj serwer, czy plik się zmienił (krótka odpowiedź 304, gdy nie)
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok) (await caches.open(VERSION)).put(req, res.clone());
      return res;
    } catch {
      return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('index.html'));
    }
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (all.length) return all[0].focus();
    return self.clients.openWindow('./');
  })());
});

// Periodic Background Sync (Chrome/Android, zainstalowana aplikacja).
self.addEventListener('periodicsync', e => {
  if (e.tag === 'carbon-reminder') e.waitUntil(checkReminder());
});

const configUrl = () => new URL('__config__', self.registration.scope).href;

async function checkReminder() {
  const cache = await caches.open(CONFIG_CACHE);
  const res = await cache.match(configUrl());
  if (!res) return;
  const cfg = await res.json();
  const r = cfg.reminders;
  if (!r || !r.enabled) return;
  const now = new Date();
  const today = dayKey(now);
  if (cfg.lastNotified === today || cfg.lastWorkoutDay === today) return;
  const [h, m] = (r.time || '18:00').split(':').map(Number);
  const due = r.days.includes(now.getDay()) && (now.getHours() * 60 + now.getMinutes()) >= h * 60 + m;
  if (!due) return;
  const q = cfg.quotes?.length ? cfg.quotes[Math.floor(Math.random() * cfg.quotes.length)] : 'Czas na trening!';
  await self.registration.showNotification('Czas na trening! 💪', {
    body: q, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'carbon-reminder',
  });
  cfg.lastNotified = today;
  await cache.put(configUrl(), new Response(JSON.stringify(cfg), { headers: { 'Content-Type': 'application/json' } }));
}

function dayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

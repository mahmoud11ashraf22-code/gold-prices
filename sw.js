const CACHE = 'as3ar-v5';
const SHELL = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest', './icon.svg'];
const DAILY_KEY = './__daily.json';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(r => {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy));
        return r;
      }).catch(() => caches.match('./index.html').then(m => m || caches.match('./')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }))
  );
});
/* price alerts: tapping the notification focuses the app */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});

/* ---------- daily price notification ---------- */
function pad2(n) { return (n < 10 ? '0' : '') + n; }

async function dailyGet() {
  try {
    const c = await caches.open(CACHE);
    const r = await c.match(DAILY_KEY);
    return r ? await r.json() : null;
  } catch (e) { return null; }
}
async function dailySet(d) {
  try {
    const c = await caches.open(CACHE);
    await c.put(DAILY_KEY, new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } }));
  } catch (e) {}
}

async function showPrice(title, body) {
  try {
    await self.registration.showNotification(title || 'سعر الدهب', {
      body: body, icon: './icon.svg', badge: './icon.svg', tag: 'gp-daily', data: { url: './' }
    });
    return true;
  } catch (e) { return false; }
}

async function dailyTick() {
  const d = await dailyGet();
  if (!d || !d.on) return;
  const now = new Date();
  const today = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  if (d.lastDay === today) return;
  const mins = now.getHours() * 60 + now.getMinutes();
  const want = parseInt(String(d.time || '10:00').slice(0, 2), 10) * 60 + parseInt(String(d.time || '10:00').slice(3, 5), 10);
  if (!(mins >= want && mins - want <= 120)) return;
  let body = '';
  try {
    const r = await fetch('https://api.gold-api.com/price/XAU', { cache: 'no-store' });
    const j = await r.json();
    const p = j && (j.price || j.price_usd);
    if (p > 0) body = 'أونصة الدهب العالمية $' + Number(p).toFixed(2) + ' · ' + pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  } catch (e) {}
  if (!body) body = 'وقت إشعارك اليومي ' + (d.time || '') + ' — افتح التطبيق عشان تشوف السعر.';
  const ok = await showPrice(d.title || 'سعر الدهب النهاردة', body);
  if (ok) { d.lastDay = today; await dailySet(d); }
}

self.addEventListener('message', e => {
  const msg = e.data || {};
  if (msg.type === 'gp-daily') { e.waitUntil(dailySet(msg.payload || {})); }
  if (msg.type === 'gp-notify') {
    e.waitUntil(showPrice(msg.title, (msg.opts && msg.opts.body) || ''));
  }
  if (msg.type === 'gp-check-daily') { e.waitUntil(dailyTick()); }
});

/* background sync where the browser supports it */
self.addEventListener('periodicsync', e => {
  if (e.tag === 'gp-daily') e.waitUntil(dailyTick());
});
self.addEventListener('sync', e => {
  if (e.tag === 'gp-daily') e.waitUntil(dailyTick());
});

// Service worker do GovPP: notificações e abertura sem internet.
const V = 'govpp-f6bcecfa6a';
const BASE = ['./', 'app.js', 'styles.css', 'capi.png', 'icone-192.png', 'manifest.webmanifest', 'pilulas/pilulas.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== 'govpp-fontes' && k !== 'govpp-videos').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open('govpp-fontes').then((c) => c.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== self.location.origin || /\/conteudo\//.test(u.pathname)) return; // o pacote de conteúdo é só do professor e vem sempre da rede
  // Vídeo: com cópia guardada, toca dela (em pedaços, como o iPhone exige); sem cópia, vai direto à rede.
  if (/\.mp4$/.test(u.pathname)) {
    e.respondWith(caches.open('govpp-videos').then((c) => c.match(u.href)).then(async (m) => {
      if (!m) return fetch(e.request);
      const f = (e.request.headers.get('range') || '').match(/bytes=(\d+)-(\d*)/); if (!f) return m;
      const b = await m.blob(), a = Number(f[1]), z = f[2] ? Math.min(Number(f[2]), b.size - 1) : b.size - 1;
      return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(z - a + 1), 'Content-Range': 'bytes ' + a + '-' + z + '/' + b.size, 'Accept-Ranges': 'bytes' } });
    }));
    return;
  }
  // Rede primeiro, para a versão nova entrar na hora; a cópia guardada só entra sem conexão.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); caches.open(V).then((c) => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((m) => m || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
self.addEventListener('push', (e) => {
  let d = {}; try { const j = e.data.json(); d = j.data || j; } catch (x) {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || 'GovPP', { body: d.corpo || '', icon: 'icone-192.png', badge: 'selo-96.png', tag: d.tag || 'govpp', renotify: true, data: { ir: d.ir || 'avisos' } }),
    self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : null
  ]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const ir = /^[a-z]+(-[\w-]+)?$/.test(e.notification.data.ir) ? e.notification.data.ir : 'avisos';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    const w = ws.find((x) => x.url.startsWith(self.registration.scope));
    if (w) return w.focus().then((f) => (f || w).postMessage({ ir }));
    return self.clients.openWindow('./#' + ir);
  }));
});

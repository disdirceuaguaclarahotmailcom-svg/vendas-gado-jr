// Guarda só os arquivos do app para abrir sem internet. Os dados ficam no Firebase (que tem cache próprio).
const C = 'vendas-gado-jr-v3';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const meu = u.origin === location.origin;
  const cdn = /(cdnjs\.cloudflare\.com|www\.gstatic\.com\/firebasejs|fonts\.(googleapis|gstatic)\.com)/.test(u.href);
  if (e.request.method !== 'GET' || !(meu || cdn)) return;   // Firebase/Firestore passa direto
  e.respondWith(fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) caches.open(C).then(c => c.put(e.request, r.clone())); return r; })
    .catch(() => caches.match(e.request, {ignoreSearch:true}).then(h => h || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});

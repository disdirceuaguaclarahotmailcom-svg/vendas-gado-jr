// Guarda o app e as bibliotecas no aparelho para abrir sem internet.
const C = 'vendas-gado-jr-v5';
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  FB + 'firebase-app-compat.js', FB + 'firebase-auth-compat.js', FB + 'firebase-firestore-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@600;700&display=swap'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => c.add(new Request(u, { mode: 'no-cors' })).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  const meu = u.origin === location.origin;
  const cdn = /(cdnjs\.cloudflare\.com|www\.gstatic\.com\/firebasejs|fonts\.(googleapis|gstatic)\.com)/.test(u.href);
  if (!(meu || cdn)) return;   // banco de dados e login: o Firebase cuida do modo sem internet
  if (req.mode === 'navigate') {   // abrir o app: internet; sem sinal, a cópia guardada
    e.respondWith(fetch(req).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put('index.html', cp)); } return r; })
      .catch(() => caches.open(C).then(c => c.match('index.html').then(h => h || c.match('./')))));
    return;
  }
  e.respondWith(caches.open(C).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit || Response.error());
    return hit || net;
  })));
});

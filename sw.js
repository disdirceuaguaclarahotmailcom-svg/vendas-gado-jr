// Guarda os arquivos do app e as bibliotecas (Firebase, planilha, fontes) para abrir sem internet.
const C = 'vendas-gado-jr-v4';
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  FB + 'firebase-app-compat.js', FB + 'firebase-auth-compat.js', FB + 'firebase-firestore-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@600;700&display=swap'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => c.add(new Request(u, { mode: 'no-cors' })).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const meu = u.origin === location.origin;
  const cdn = /(cdnjs\.cloudflare\.com|www\.gstatic\.com\/firebasejs|fonts\.(googleapis|gstatic)\.com)/.test(u.href);
  if (e.request.method !== 'GET' || !(meu || cdn)) return;   // Firebase/Firestore passa direto
  e.respondWith(fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch:true}).then(h => h || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});

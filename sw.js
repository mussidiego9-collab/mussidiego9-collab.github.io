// Service worker: rende l'app installabile e utilizzabile anche senza internet.
const VER = 'atelier-v15a';
const BASE = ['/', '/index.html', '/app.js', '/guida.js', '/cloud.js', '/config.js', '/migrazioni.js', '/style.css', '/logo.svg', '/logo-grande.svg', '/logo-l1.svg', '/logo-l2.svg', '/logo-l3.svg', '/menu.js', '/icone.js', '/chiedi.js', '/catalogo.js', '/consigli.js', '/impostazioni.js', '/suoni.js', '/mecha.js', '/convertitore.js', '/img/mecha-manata.svg', '/font/space-grotesk-latin-400-normal.woff2', '/font/space-grotesk-latin-500-normal.woff2', '/font/space-grotesk-latin-700-normal.woff2', '/font/jetbrains-mono-latin-400-normal.woff2', '/img/hero-linee.webp',
  '/manifest.json', '/icona-192-v7.png', '/icona-512-v7.png', '/vendor/supabase.js',
  '/fatture/fatture.html', '/fatture/fatture.js', '/fatture/fatture.css', '/fatture/estrai.mjs', '/fatture/parser.mjs', '/fatture/preprocess.mjs', '/fatture/righe-pdf.mjs'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;           // database e siti esterni: sempre dalla rete
  if (u.pathname.startsWith('/vendor/') || u.pathname.startsWith('/font/')) {                                             // librerie pesanti: dalla cache, scaricate una volta
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(VER).then(x => x.put(e.request, c)); return res; })));
    return;
  }
  // il resto: prima la rete (per avere gli aggiornamenti), se non c'è la copia salvata
  e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res.ok) { const c = res.clone(); caches.open(VER).then(x => x.put(e.request, c)); } return res; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('/index.html'))));
});

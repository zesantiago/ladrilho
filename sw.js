// Service worker do Ladrilho: guarda os arquivos do app para abrir rápido e funcionar sem internet.
// Pedidos para o Supabase (banco, login e tempo real) nunca ficam guardados aqui: vão sempre para a rede.
const VERSAO = 'ladrilho-v2';
const ARQUIVOS = ['./', './index.html', './config.js', './manifest.webmanifest', './icones/icone-192.png', './icones/icone-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;                     // gravar no banco: sempre direto na rede
  if (/(^|\.)supabase\.(co|in|net)$/.test(url.hostname)) return;   // Supabase: nunca passa pelo cache
  if (url.origin !== location.origin) return;                  // biblioteca e fontes de fora: direto na rede
  const chave = e.request.mode === 'navigate' ? './index.html' : e.request;   // ?convite=... e o link do e-mail usam a mesma página
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(chave, copia)); }
      return r;
    }).catch(() => caches.match(chave).then(r => r || caches.match('./index.html')))
  );
});

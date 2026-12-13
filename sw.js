// Notificaciones de la app (OneSignal). Debe ir primero.
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {} // sin internet, la app sigue funcionando

// Guarda la app en el teléfono para que abra rápido y funcione con mala señal.
// Siempre intenta bajar la versión más nueva primero; si no hay internet, usa la guardada.
const VERSION = 'billetera-2-6-2';
const ARCHIVOS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== 'GET') return; // tus datos nunca pasan por aquí
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // pide siempre la versión más nueva a GitHub
      .then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});

// Service Worker de Gestor de Convivencia.
// Guarda en caché los archivos estáticos para que la app se pueda instalar
// y siga abriendo cuando no hay conexión.

// Si se cambia la versión, en la activación se borra la caché anterior
const CACHE = "gestor-convivencia-v1";

// App shell: lo mínimo para que la aplicación arranque sin red
const APP_SHELL = [
  "/",
  "/manifest.json",
  "/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

// 1. INSTALACIÓN: se descargan y se guardan los archivos del app shell
self.addEventListener("install", (event) => {
  event.waitUntil(guardarAppShell());
  // El SW nuevo se activa sin esperar a que se cierre la app
  self.skipWaiting();
});

async function guardarAppShell() {
  const cache = await caches.open(CACHE);
  await cache.addAll(APP_SHELL);

  // Vite le cambia el nombre al JS y al CSS en cada build (index-a1b2c3.js),
  // por eso no se pueden escribir en la lista: se buscan dentro del index.html.
  const respuesta = await cache.match("/");
  const html = await respuesta.text();
  const archivos = html.match(/\/assets\/[^"]+/g) || [];
  await cache.addAll(archivos);
}

// 2. ACTIVACIÓN: se borran las cachés de versiones anteriores
self.addEventListener("activate", (event) => {
  event.waitUntil(activar());
});

async function activar() {
  const nombres = await caches.keys();
  const viejas = nombres.filter((nombre) => nombre !== CACHE);
  await Promise.all(viejas.map((nombre) => caches.delete(nombre)));
  // El SW empieza a controlar la página que ya está abierta, sin recargar
  await self.clients.claim();
}

// 3. FETCH: el SW intercepta los pedidos de la app y decide de dónde responder
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo se manejan los GET de la propia app.
  // Las llamadas a Firebase y a Gemini van siempre directo a la red.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cachePrimero(request));
  } else {
    event.respondWith(redPrimero(request));
  }
});

// Estrategia "cache first": para el JS y el CSS.
// Como llevan un hash en el nombre nunca cambian, así que alcanza con la copia guardada.
async function cachePrimero(request) {
  const guardada = await caches.match(request);
  if (guardada) return guardada;

  const respuesta = await fetch(request);
  if (respuesta.ok) {
    const cache = await caches.open(CACHE);
    cache.put(request, respuesta.clone());
  }
  return respuesta;
}

// Estrategia "network first": para el index.html, el manifest y los íconos.
// Con conexión se usa siempre la última versión; sin conexión, la copia guardada.
async function redPrimero(request) {
  try {
    const respuesta = await fetch(request);
    if (respuesta.ok) {
      const cache = await caches.open(CACHE);
      cache.put(request, respuesta.clone());
    }
    return respuesta;
  } catch {
    const guardada = await caches.match(request);
    // La app es una SPA: cualquier ruta (/gastos, /balance...) se resuelve con el index.html
    return guardada || caches.match("/");
  }
}

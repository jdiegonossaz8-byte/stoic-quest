// Importar librerías de Firebase para el Service Worker
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js');

// Inicializar Firebase en segundo plano
firebase.initializeApp({
    apiKey: "AIzaSyAvi_1DZ5b2tSM0dCZIv2Lx-Gx7ATPEqug", 
    projectId: "stoicquest-ea084",
    messagingSenderId: "661679436620", 
    appId: "1:661679436620:web:49949e1e899c267d3195e9"
});

const messaging = firebase.messaging();

// Escuchar mensajes cuando la app está CERRADA o en SEGUNDO PLANO
messaging.onBackgroundMessage(function(payload) {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: 'https://cdn-icons-png.flaticon.com/512/2550/2550256.png' // El logo de tu app
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// =========================================================
// CACHÉ AGRESIVO (AHORRO EXTREMO DE HOSTING)
// =========================================================
const CACHE_NAME = 'stoic-master-v3';
const ASSETS_TO_CACHE =[
    './', 
    './index.html', 
    './styles.css', 
    './app.js', 
    './missions.js', 
    './reflections.js', 
    './assets/buho.png', 
    './assets/buho.mp3'
];

self.addEventListener('install', event => {
    self.skipWaiting(); // Fuerza la instalación inmediata
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

self.addEventListener('activate', event => {
    // Borra cachés viejos si actualizas la versión (v2, v3...)
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.map(key => {
                if (key !== CACHE_NAME) return caches.delete(key);
            })
        ))
    );
});

self.addEventListener('fetch', event => {
    // NO cachear peticiones a la base de datos (Firestore) ni a Google Analytics
    if (event.request.url.includes('firestore.googleapis.com') || event.request.url.includes('google-analytics.com')) {
        return; 
    }

    // Estrategia: Cache First, Network Fallback (Busca en caché, si no está, descarga y guarda)
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            if (cachedResponse) {
                return cachedResponse; // ¡Cero bytes consumidos del servidor!
            }
            return fetch(event.request).then(networkResponse => {
                // Guardar dinámicamente nuevas imágenes o scripts que no estaban en la lista
                if (event.request.method === 'GET' && event.request.url.startsWith('http')) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
                }
                return networkResponse;
            });
        }).catch(() => {
            // Si no hay internet y no está en caché, no hace nada (falla silenciosamente)
        })
    );
});
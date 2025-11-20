
const CACHE_NAME = 'sarvesh-sc-v4';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json'
];

// Install SW and Cache Shell
self.addEventListener('install', (event) => {
  // Skip Waiting: Forces the new Service Worker to become active immediately
  // This is crucial for "Auto Update" behavior
  self.skipWaiting(); 
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activate: Clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    Promise.all([
      // Claim Clients: Tells the SW to take control of the page immediately
      self.clients.claim(),
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheWhitelist.indexOf(cacheName) === -1) {
              return caches.delete(cacheName);
            }
          })
        );
      })
    ])
  );
});

// Fetch Strategy: Network First for HTML, Cache First for Assets
self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    // Navigation (HTML): Try Network first, fall back to Cache
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Update the cache with the new version
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, response.clone());
            return response;
          });
        })
        .catch(() => {
          // Network failed, use cached version
          return caches.match(event.request);
        })
    );
  } else {
    // Assets (Images, JS, CSS): Cache first for performance
    event.respondWith(
      caches.match(event.request)
        .then((response) => {
          if (response) {
            return response;
          }
          return fetch(event.request);
        })
    );
  }
});

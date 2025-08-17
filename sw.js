const CACHE_NAME = "sapumal-portfolio-v1";
const BASE_PATH = "/mech-me";

const urlsToCache = [
  BASE_PATH + "/",
  BASE_PATH + "/manifest.json",
  BASE_PATH + "/icons/android/android-launchericon-192-192.png",
  BASE_PATH + "/icons/android/android-launchericon-512-512.png",
  BASE_PATH + "/profile.png",
  BASE_PATH + "/resume.pdf",
  BASE_PATH + "/og-image.png",
  // Add other critical assets
  BASE_PATH + "/images/portfolio-personal.png",
  BASE_PATH + "/images/portfolio-code.png",
];

// Install Service Worker
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("Opened cache");
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.log("Cache addAll failed: ", error);
      })
  );
});

// Fetch
self.addEventListener("fetch", (event) => {
  // Only cache GET requests
  if (event.request.method !== "GET") return;

  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    caches.match(event.request).then((response) => {
      // Cache hit - return response
      if (response) {
        return response;
      }

      return fetch(event.request)
        .then((response) => {
          // Check if we received a valid response
          if (
            !response ||
            response.status !== 200 ||
            response.type !== "basic"
          ) {
            return response;
          }

          // Clone the response for caching
          const responseToCache = response.clone();

          caches.open(CACHE_NAME).then((cache) => {
            // Only cache requests from our domain and certain file types
            if (
              event.request.url.indexOf(BASE_PATH) !== -1 &&
              event.request.url.match(
                /\.(js|css|html|png|jpg|jpeg|svg|gif|ico|json|pdf)$/
              )
            ) {
              cache.put(event.request, responseToCache);
            }
          });

          return response;
        })
        .catch(() => {
          // Return offline page if available
          if (event.request.destination === "document") {
            return caches.match(BASE_PATH + "/");
          }
        });
    })
  );
});

// Activate
self.addEventListener("activate", (event) => {
  const cacheWhitelist = [CACHE_NAME];

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Background sync for offline form submissions
self.addEventListener("sync", (event) => {
  if (event.tag === "contact-form") {
    event.waitUntil(
      // Handle offline form submissions when back online
      console.log("Syncing contact form data when back online")
    );
  }
});

// Skip waiting
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

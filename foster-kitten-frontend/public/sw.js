import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

// Precache all build assets (JS, CSS, HTML) that Vite generates
precacheAndRoute(self.__WB_MANIFEST);

// Cache Firebase Storage images with CacheFirst strategy
registerRoute(
  ({ url }) => url.hostname.includes('firebasestorage.googleapis.com'),
  new CacheFirst({
    cacheName: 'firebase-images',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
        // Automatically cleanup if quota is exceeded
        purgeOnQuotaError: true,
      }),
    ],
  })
);

// Cache Google Fonts
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com' ||
                url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
      }),
    ],
  })
);

// Cache API calls with NetworkFirst strategy (online-first, fallback to cache)
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/') || 
               url.hostname.includes('firebaseapp.com') ||
               url.hostname.includes('firebaseio.com'),
  new NetworkFirst({
    cacheName: 'api-cache',
    networkTimeoutSeconds: 5, // Fallback to cache if network is slow
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 5 * 60, // 5 minutes
      }),
    ],
  })
);

// Cache other static assets (images, fonts, etc.) with StaleWhileRevalidate
registerRoute(
  ({ request }) => request.destination === 'image' ||
                   request.destination === 'font' ||
                   request.destination === 'style',
  new StaleWhileRevalidate({
    cacheName: 'static-assets',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
      }),
    ],
  })
);

// Handle offline fallback for navigation requests
const FALLBACK_HTML_URL = '/index.html';
const FALLBACK_STRATEGY = new NetworkFirst({
  cacheName: 'navigations',
  networkTimeoutSeconds: 3,
});

// Use a NavigationRoute to handle all navigation requests
registerRoute(
  ({ request }) => request.mode === 'navigate',
  async (params) => {
    try {
      return await FALLBACK_STRATEGY.handle(params);
    } catch (error) {
      return caches.match(FALLBACK_HTML_URL);
    }
  }
);

// Skip waiting and claim clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', () => {
  // Take control of all clients as soon as the SW activates
  self.clients.claim();
});
// Paradise Kitchen Manual Service Worker v4.1 - All Issues Fixed
const CACHE_NAME = 'paradise-kitchen-v4.1.0';
const urlsToCache = [
    './',
    './index.html',
    './app.js',
    './style.css',
    './manifest.json',
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap'
];

// Install event - cache resources
self.addEventListener('install', event => {
    console.log('Service Worker: Installing v4.1.0 - All Issues Fixed');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Service Worker: Caching files');
                return cache.addAll(urlsToCache);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('Service Worker: Activating v4.1.0');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Deleting old cache', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Return cached version or fetch from network
                if (response) {
                    return response;
                }
                return fetch(event.request).then(response => {
                    // Don't cache non-successful responses
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Clone response for cache
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                });
            }).catch(() => {
                // Offline fallback
                if (event.request.destination === 'document') {
                    return caches.match('./index.html');
                }
            })
    );
});

// Background sync for maintenance reminders
self.addEventListener('sync', event => {
    if (event.tag === 'maintenance-reminder') {
        event.waitUntil(showMaintenanceNotification());
    }
});

// Push notifications for kitchen alerts
self.addEventListener('push', event => {
    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body,
            icon: './icon-192x192.png',
            badge: './badge-72x72.png',
            vibrate: [200, 100, 200],
            data: data.url,
            actions: [
                {
                    action: 'view',
                    title: 'View Details',
                    icon: './action-view.png'
                },
                {
                    action: 'dismiss',
                    title: 'Dismiss',
                    icon: './action-dismiss.png'
                }
            ]
        };

        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});

// Notification click handling
self.addEventListener('notificationclick', event => {
    event.notification.close();

    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow(event.notification.data)
        );
    }
});

// Maintenance notification helper
function showMaintenanceNotification() {
    const options = {
        body: 'Time for scheduled equipment maintenance check',
        icon: './icon-192x192.png',
        badge: './badge-72x72.png',
        tag: 'maintenance',
        requireInteraction: true
    };

    return self.registration.showNotification('Paradise Kitchen - Maintenance Reminder', options);
}
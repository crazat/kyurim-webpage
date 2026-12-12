// Retirement service worker for the legacy Kyurim site.
//
// This host now permanently redirects every page to https://recover-clinic.kr/.
// Returning visitors may still have the old service worker installed, which
// could serve cached Kyurim pages (old phone number, old offers) when offline.
// Browsers re-check /sw.js on navigation (it is served with max-age=0), pick up
// this version, and this version removes itself:
//   1. delete every cache the old worker created,
//   2. unregister itself,
//   3. reload any open tabs so they follow the 301 redirect.
// No fetch handler: requests go straight to the network.

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
        await self.registration.unregister();
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach((client) => {
            if ('navigate' in client) client.navigate(client.url);
        });
    })());
});

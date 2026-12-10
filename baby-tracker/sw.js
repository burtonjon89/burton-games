// Baby Tracker moved to https://burtonjon89.github.io/baby-tracker/.
// This replaces the old offline worker: it clears its cache and removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('baby-tracker')).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll()).then(cs => cs.forEach(c => c.navigate('https://burtonjon89.github.io/baby-tracker/'))));
});

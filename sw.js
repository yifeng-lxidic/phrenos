// phrenos service worker: shows the daily alerts and opens the right page when one is tapped.
// It doesn't cache anything, so the app always loads the current version.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('push', event => {
  let m = {};
  try { m = event.data.json(); } catch (_) { /* fall through to the default text */ }
  event.waitUntil(self.registration.showNotification(m.title || 'phrenos', { body: m.body || 'Your plan is ready.', tag: m.tag || 'phrenos', icon: 'icon.png', badge: 'icon.png', data: { open: m.open === 'wrap' ? 'wrap' : 'plan' } }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const open = (event.notification.data || {}).open || 'plan';
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window' });
    const mine = windows.find(w => w.url.startsWith(self.registration.scope));
    if (mine) { mine.postMessage({ type: 'phrenos:open', open }); return mine.focus(); }
    return self.clients.openWindow(`./?open=${open}`);
  })());
});

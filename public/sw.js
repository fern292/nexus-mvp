// Runs in the browser beside Folioheron. It shows notifications while Folioheron is closed (see lib/push.ts),
// and a page of its own when there is no internet. It keeps nothing else, so prices are never old.

const CACHE = "nexus-offline-1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.add(new Request(OFFLINE, { cache: "reload" })))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(async (err) => {
      const page = await caches.match(OFFLINE);
      if (!page) throw err;
      return page;
    })
  );
});

self.addEventListener("push", (event) => {
  const { title, message, path } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, {
      body: message,
      icon: "/icons/icon-192.png",
      badge: "/icons/badge.png",
      data: { path },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.path ?? "/alerts", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
      const open = windows.find((w) => w.url === url) ?? windows[0];
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      // A page this worker doesn't look after can't be moved, so that opens a new one.
      if (open.url !== url) await open.navigate(url).catch(() => self.clients.openWindow(url));
    })
  );
});

// Runs in the browser while Nexus is closed, only to show notifications. See lib/push.ts.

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

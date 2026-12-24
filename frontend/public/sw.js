// P5-C1 — service worker của Taskify: cài app lên điện thoại / máy tính và mở được giao diện khi mất mạng.
// - Trang (điều hướng): lấy mạng trước, mất mạng thì dùng bản index.html đã lưu (dữ liệu vẫn cần mạng).
// - Tệp tĩnh có mã băm trong tên (/assets/...): lưu sau lần tải đầu, dùng lại từ bộ nhớ.
// - Không bao giờ lưu /api, /ws (dữ liệu cá nhân, luôn lấy mới).
// - Thông báo đẩy (push): hiện thông báo, bấm vào thì mở đúng trang.
const CACHE = "taskify-shell-v1";
const SHELL = ["/", "/manifest.webmanifest", "/pwa-192.png"];
// Mỗi lần cập nhật bản mới, tệp /assets/ đổi tên (mã băm): chỉ giữ chừng này tệp gần nhất, tệp cũ hơn bị xóa
// để bộ nhớ của trình duyệt không phình mãi qua các lần triển khai
const MAX_ASSETS = 150;

async function trimAssets(cache) {
  const keys = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith("/assets/"));
  // cache.keys() trả theo thứ tự lưu: phần đầu là tệp cũ nhất
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ASSETS)).map((r) => cache.delete(r)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api") || url.pathname.startsWith("/ws")) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy).then(() => trimAssets(c)));
        }
        return res;
      })),
    );
  }
});

self.addEventListener("push", (event) => {
  let data;
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Taskify", body: event.data ? event.data.text() : "" };
  }
  const link = typeof data.link === "string" && data.link.startsWith("/") ? data.link : "/notifications";
  event.waitUntil(self.registration.showNotification(data.title || "Taskify", {
    body: data.body || "",
    icon: "/pwa-192.png",
    badge: "/pwa-192.png",
    data: { link },
    tag: data.tag || undefined,
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = event.notification.data?.link || "/notifications";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (new URL(w.url).origin === self.location.origin) {
          w.focus();
          return w.navigate(link);
        }
      }
      return self.clients.openWindow(link);
    }),
  );
});

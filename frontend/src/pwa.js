// P5-C1: giữ lời mời "cài ứng dụng" của trình duyệt (sự kiện chỉ đến một lần, thường trước khi trang Hồ sơ mở)
let deferred = null;
const listeners = new Set();

export function watchInstallPrompt(target = window) {
  target.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    listeners.forEach((fn) => fn(true));
  });
  target.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((fn) => fn(false));
  });
}

export const canInstall = () => deferred !== null;

export function onInstallAvailability(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function promptInstall() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  listeners.forEach((fn) => fn(false));
  await e.prompt();
  const choice = await e.userChoice;
  return choice?.outcome === "accepted";
}

/** Đang mở như app đã cài (màn hình chính / cửa sổ riêng). */
export const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

export const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

export const pushSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** Service worker cho thông báo đẩy; bản dev chưa đăng ký sẵn thì đăng ký tại đây. */
export async function swRegistration() {
  const existing = await navigator.serviceWorker.getRegistration();
  if (existing) return existing;
  await navigator.serviceWorker.register("/sw.js");
  return navigator.serviceWorker.ready;
}

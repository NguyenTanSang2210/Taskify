import api from "../api";

// P5-C1: thông báo đẩy ra điện thoại / máy tính (Web Push)
export const pushApi = {
  config: async () => (await api.get("/push/config")).data,
  subscribe: async (subscription) => (await api.post("/push/subscriptions", subscription)).data,
  unsubscribe: async (endpoint) => {
    await api.delete("/push/subscriptions", { data: { endpoint } });
  },
};

/** Khóa công khai VAPID (base64url) thành mảng byte cho pushManager.subscribe. */
export function vapidKeyBytes(b64) {
  const padded = (b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

// Tín hiệu đăng nhập/đăng xuất dùng chung giữa các tab (sự kiện "storage").
// Chỉ lưu MỐC THỜI GIAN, không lưu thông tin người dùng: localStorage đọc được bởi mọi script trên trang,
// nên họ tên, email, vai trò... chỉ nằm trong bộ nhớ (CodeQL js/clear-text-storage-of-sensitive-data).
export const SESSION_SIGNAL_KEY = "auth_session";

// Khóa cũ từng chứa token (trước P3-14) hoặc thông tin người dùng (trước khi có tín hiệu này) — xóa khi khởi động
export const LEGACY_KEYS = ["token", "temp_user", "temp_token", "user"];

export const signalSignedIn = () => {
    try {
        localStorage.setItem(SESSION_SIGNAL_KEY, String(Date.now()));
    } catch { void 0; }
};

export const signalSignedOut = () => {
    try {
        localStorage.removeItem(SESSION_SIGNAL_KEY);
    } catch { void 0; }
};

export const hasSessionSignal = () => {
    try {
        return localStorage.getItem(SESSION_SIGNAL_KEY) !== null;
    } catch {
        return false;
    }
};

export const removeLegacyKeys = () => {
    try {
        LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch { void 0; }
};

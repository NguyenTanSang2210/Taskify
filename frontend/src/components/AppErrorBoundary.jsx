// Bắt lỗi khi vẽ giao diện để người dùng không gặp trang trắng.
// - Lỗi tải trang (chunk) sau khi máy chủ vừa cập nhật bản mới: tệp cũ đã bị thay → tự tải lại trang một lần.
// - Lỗi khác: hiện thông báo + nút tải lại / về Tổng quan; đổi trang (resetKey) thì thử vẽ lại.
import { Component } from "react";
import Button from "./ui/Button";

const RELOAD_KEY = "taskify.chunkReloadAt";

/** Lỗi do trình duyệt không tải được tệp JS/CSS của một trang (thường gặp ngay sau khi triển khai bản mới). */
export function isChunkLoadError(error) {
  const text = `${error?.name || ""} ${error?.message || ""}`;
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|ChunkLoadError/i.test(text);
}

/** Tải lại trang để lấy bản mới, nhưng không quá một lần mỗi 30 giây (tránh vòng lặp khi mất mạng thật). */
export function reloadForNewVersion() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 30_000) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage bị chặn: vẫn tải lại một lần
  }
  window.location.reload();
  return true;
}

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, resetKey: props.resetKey };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    // đổi trang thì xóa lỗi cũ để trang mới được vẽ
    if (props.resetKey !== state.resetKey) return { error: null, resetKey: props.resetKey };
    return null;
  }

  componentDidCatch(error) {
    if (isChunkLoadError(error)) reloadForNewVersion();
    else console.error("Lỗi giao diện:", error);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const chunk = isChunkLoadError(error);
    return (
      <div className="py-16 px-4 flex justify-center" role="alert">
        <div className="bg-card rounded-2xl border border-outline-variant/60 p-8 md:p-10 text-center max-w-lg">
          <span className="material-symbols-outlined text-4xl text-error" aria-hidden="true">{chunk ? "system_update" : "error"}</span>
          <p className="mt-3 text-base font-semibold text-on-surface">
            {chunk ? "Taskify vừa có bản cập nhật" : "Trang này gặp lỗi khi hiển thị"}
          </p>
          <p className="mt-1 text-[15px] text-on-surface-variant">
            {chunk ? "Tải lại trang để dùng bản mới. Dữ liệu của bạn không bị mất."
              : "Bạn thử tải lại trang. Nếu vẫn lỗi, hãy báo quản trị viên kèm thời điểm gặp lỗi."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button variant="primary" icon="refresh" onClick={() => window.location.reload()}>Tải lại trang</Button>
            {!chunk && <Button icon="home" onClick={() => window.location.assign("/dashboard")}>Về Tổng quan</Button>}
          </div>
        </div>
      </div>
    );
  }
}

import { Link } from "react-router-dom";

/** Đường dẫn không tồn tại (gõ sai, liên kết cũ) khi đã đăng nhập. */
export default function NotFoundPage() {
  return (
    <div className="py-16 px-4 flex justify-center">
      <div className="bg-card rounded-2xl border border-dashed border-outline-variant/60 p-8 md:p-10 text-center max-w-lg">
        <span className="material-symbols-outlined text-4xl text-outline" aria-hidden="true">travel_explore</span>
        <h1 className="mt-3 text-xl font-semibold text-on-surface">Không tìm thấy trang</h1>
        <p className="mt-1 text-[15px] text-on-surface-variant">Đường dẫn có thể đã cũ hoặc gõ chưa đúng.</p>
        <Link to="/dashboard"
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl font-semibold min-h-11 px-4 text-[15px] bg-primary text-on-primary hover:brightness-110">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">home</span>Về Tổng quan
        </Link>
      </div>
    </div>
  );
}

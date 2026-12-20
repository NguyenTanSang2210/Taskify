import { useCallback, useState } from "react";
import { authApi } from "../../api/auth";
import useLoadEffect from "../../hooks/useLoadEffect";

/** P5-C3 — nút đăng nhập bằng tài khoản trường; ẩn khi máy chủ chưa cấu hình. */
export default function SsoButton({ disabled, setError }) {
  const [config, setConfig] = useState(null);
  const [going, setGoing] = useState(false);

  const load = useCallback(async () => {
    try {
      const c = await authApi.ssoConfig();
      if (c?.enabled) setConfig(c);
    } catch {
      setConfig(null);
    }
  }, []);
  useLoadEffect(load);

  if (!config) return null;

  const go = async () => {
    setError("");
    setGoing(true);
    try {
      const { authorizationUrl } = await authApi.ssoStart();
      window.location.assign(authorizationUrl);
    } catch (e) {
      setError(e.message || "Không mở được trang đăng nhập của trường.");
      setGoing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-xs font-semibold text-outline">
        <span className="h-px flex-1 bg-outline-variant/40" />hoặc<span className="h-px flex-1 bg-outline-variant/40" />
      </div>
      <button
        type="button"
        onClick={go}
        disabled={disabled || going}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-outline-variant bg-card py-3.5 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
      >
        <span className="material-symbols-outlined text-lg" aria-hidden="true">school</span>
        {going ? "Đang mở trang đăng nhập của trường..." : `Đăng nhập bằng ${config.displayName}`}
      </button>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { pushApi, vapidKeyBytes } from "../api/pushApi";
import useLoadEffect from "../hooks/useLoadEffect";
import Button from "./ui/Button";
import InlineNotice from "./InlineNotice";
import { canInstall, isIos, isStandalone, onInstallAvailability, promptInstall, pushSupported, swRegistration } from "../pwa";

/**
 * P5-C1 — cài Taskify lên máy và bật thông báo đẩy trên thiết bị đang dùng. Thông báo trong ứng dụng không đổi;
 * máy chủ chưa cấu hình thông báo đẩy thì chỉ còn phần cài ứng dụng.
 */
export default function DeviceNotificationsCard() {
  const [config, setConfig] = useState(null);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [installable, setInstallable] = useState(canInstall());
  const supported = pushSupported();
  const iosNeedsInstall = isIos() && !isStandalone();

  useEffect(() => onInstallAvailability(setInstallable), []);

  const load = useCallback(async () => {
    try {
      const c = await pushApi.config();
      setConfig(c);
      if (c?.enabled && supported) {
        const reg = await navigator.serviceWorker.getRegistration();
        setSubscribed(Boolean(await reg?.pushManager.getSubscription()));
      }
    } catch {
      setConfig({ enabled: false });
    }
  }, [supported]);
  useLoadEffect(load);

  const enable = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setNotice({ type: "warning", message: "Trình duyệt đang chặn thông báo của Taskify. Mở cài đặt của trang này và cho phép thông báo rồi thử lại." });
        return;
      }
      const reg = await swRegistration();
      const sub = (await reg.pushManager.getSubscription())
        || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKeyBytes(config.publicKey) }));
      setConfig(await pushApi.subscribe(sub.toJSON()));
      setSubscribed(true);
      setNotice({ type: "success", message: "Đã bật thông báo trên thiết bị này." });
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Không bật được thông báo trên thiết bị này." });
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await pushApi.unsubscribe(sub.endpoint);
        await sub.unsubscribe();
      }
      setSubscribed(false);
      setConfig((c) => ({ ...c, devices: Math.max(0, (c?.devices || 1) - 1) }));
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Không tắt được thông báo." });
    } finally {
      setBusy(false);
    }
  };

  const pushOn = config?.enabled;
  if (!pushOn && !installable) return null;

  return (
    <section className="space-y-4 rounded-2xl bg-surface-container-low p-5" aria-labelledby="device-notifications">
      <div>
        <h3 id="device-notifications" className="text-xl font-semibold text-on-surface tracking-tight font-headline">Trên điện thoại và máy tính</h3>
        <p className="text-[13px] text-on-surface-variant mt-1">
          Cài Taskify như một ứng dụng và nhận thông báo ngay cả khi không mở trang.
        </p>
      </div>
      {notice && <InlineNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      {installable && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-on-surface">Cài Taskify lên thiết bị này để mở nhanh từ màn hình chính.</span>
          <Button variant="secondary" icon="install_mobile" onClick={() => promptInstall()}>Cài ứng dụng</Button>
        </div>
      )}

      {pushOn && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-on-surface">
            {subscribed ? "Thiết bị này đang nhận thông báo." : "Nhận thông báo đẩy trên thiết bị này."}
            {config.devices > 0 && <span className="block text-xs text-outline">Đang bật trên {config.devices} thiết bị.</span>}
          </span>
          {!supported ? (
            <span className="text-xs text-outline max-w-xs">
              {iosNeedsInstall
                ? "Trên iPhone, thêm Taskify vào Màn hình chính trước (nút Chia sẻ, chọn Thêm vào MH chính), rồi mở từ đó để bật thông báo."
                : "Trình duyệt này chưa hỗ trợ thông báo đẩy."}
            </span>
          ) : subscribed ? (
            <Button variant="ghost" loading={busy} onClick={disable}>Tắt trên thiết bị này</Button>
          ) : (
            <Button variant="primary" icon="notifications_active" loading={busy} onClick={enable}>Bật thông báo</Button>
          )}
        </div>
      )}
    </section>
  );
}

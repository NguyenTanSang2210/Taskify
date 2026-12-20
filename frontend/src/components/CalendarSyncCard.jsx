import { useCallback, useState } from "react";
import { calendarFeedApi, feedUrl } from "../api/calendarApi";
import useLoadEffect from "../hooks/useLoadEffect";
import Button from "./ui/Button";
import { confirmAction } from "../confirm";

/**
 * P5-C2 — đồng bộ lịch: tạo đường dẫn iCal riêng để thêm vào Google Calendar, Outlook hoặc lịch điện thoại.
 * Đường dẫn chỉ hiện ngay sau khi tạo (máy chủ không lưu bản gốc); tạo lại hoặc tắt thì đường dẫn cũ hết dùng được.
 */
export default function CalendarSyncCard() {
  const [enabled, setEnabled] = useState(false);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setEnabled(Boolean((await calendarFeedApi.status())?.enabled));
    } catch {
      setEnabled(false);
    }
  }, []);
  useLoadEffect(load);

  const create = async () => {
    if (enabled && !(await confirmAction({ title: "Tạo đường dẫn mới?", message: "Đường dẫn cũ sẽ ngừng hoạt động, ứng dụng lịch đang dùng nó cần thêm lại đường dẫn mới.", confirmLabel: "Tạo đường dẫn mới" }))) return;
    setBusy(true);
    setError("");
    try {
      const r = await calendarFeedApi.create();
      setUrl(feedUrl(r.path));
      setEnabled(true);
      setCopied(false);
    } catch (e) {
      setError(e.message || "Không tạo được đường dẫn lịch.");
    } finally {
      setBusy(false);
    }
  };
  const revoke = async () => {
    if (!(await confirmAction({ title: "Tắt đồng bộ lịch?", message: "Ứng dụng lịch sẽ không cập nhật thêm sự kiện từ Taskify.", confirmLabel: "Tắt đồng bộ", danger: true }))) return;
    setBusy(true);
    try {
      await calendarFeedApi.revoke();
      setEnabled(false);
      setUrl("");
    } catch (e) {
      setError(e.message || "Không tắt được đồng bộ.");
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-outline-variant bg-card p-5" aria-labelledby="calendar-sync">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="calendar-sync" className="text-lg font-semibold text-on-surface">Đồng bộ với lịch của bạn</h2>
          <p className="text-[15px] text-on-surface-variant">
            Thêm lịch Taskify vào Google Calendar, Outlook hoặc lịch điện thoại: sự kiện, hạn nộp mốc và giờ bảo vệ tự cập nhật.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={enabled ? "secondary" : "primary"} icon="link" loading={busy} onClick={create}>{enabled ? "Tạo đường dẫn mới" : "Tạo đường dẫn lịch"}</Button>
          {enabled && <Button variant="ghost" loading={busy} onClick={revoke}>Tắt đồng bộ</Button>}
        </div>
      </div>
      {url && (
        <div className="space-y-2 rounded-xl bg-surface-container-low p-3">
          <label htmlFor="calendar-feed-url" className="block text-[13px] font-semibold text-on-surface-variant">Đường dẫn lịch của bạn, chỉ hiện một lần</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id="calendar-feed-url" readOnly value={url} onFocus={(e) => e.target.select()}
              className="min-h-11 flex-1 rounded-xl border border-outline-variant bg-card px-3 text-[13px] text-on-surface" />
            <Button onClick={copy} icon={copied ? "check" : "content_copy"}>{copied ? "Đã chép" : "Chép"}</Button>
          </div>
          <p className="text-[13px] text-on-surface-variant">
            Google Calendar: Cài đặt, Thêm lịch, Từ URL, rồi dán đường dẫn. Ai có đường dẫn này đều xem được lịch của bạn, nên đừng chia sẻ nó.
          </p>
        </div>
      )}
      {enabled && !url && <p className="text-[13px] text-on-surface-variant">Đồng bộ đang bật. Nếu bạn mất đường dẫn, bấm Tạo đường dẫn mới.</p>}
      {error && <p role="alert" className="text-[15px] text-error">{error}</p>}
    </section>
  );
}

import { useCallback, useState } from "react";
import { preferenceApi } from "../../api/preferenceApi";
import Button from "../../components/ui/Button";
import InlineNotice from "../../components/InlineNotice";
import useLoadEffect from "../../hooks/useLoadEffect";
import { confirmAction } from "../../confirm";

const field = "min-h-11 w-full rounded-xl border border-outline-variant bg-card px-3 text-[15px] text-on-surface outline-none focus:border-primary";

/** P5-B5 — quản trị khoa: nhu cầu nguyện vọng theo đề tài và xếp đề tài tự động. */
export default function PreferencePanel({ workspaces = [] }) {
  const options = workspaces.filter((w) => w.registrationMode === "PREFERENCE" && w.status !== "DRAFT" && w.status !== "CLOSED");
  const [workspaceId, setWorkspaceId] = useState("");
  const wsId = workspaceId || (options[0] ? String(options[0].id) : "");
  const [data, setData] = useState(null);
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!wsId) return;
    try {
      setData(await preferenceApi.summary(Number(wsId)));
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Không tải được nguyện vọng." });
    }
  }, [wsId, setNotice]);
  useLoadEffect(load);

  const allocate = async () => {
    const ok = await confirmAction({
      title: "Xếp đề tài theo nguyện vọng?",
      message: `${data?.waiting ?? 0} người đang chờ sẽ được xếp và có đăng ký đã duyệt ngay. Người đã có đề tài giữ nguyên. Đăng ký đã tạo phải gỡ từng cái nếu muốn đổi.`,
      confirmLabel: "Xếp đề tài",
      cancelLabel: "Để sau",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const r = await preferenceApi.allocate(Number(wsId));
      setResult(r);
      setNotice({ type: "success", message: `Đã xếp ${r.assignedStudents} sinh viên vào đề tài.` });
      await load();
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Không xếp được đề tài." });
    } finally {
      setBusy(false);
    }
  };

  if (options.length === 0) {
    return <p className="p-8 text-[15px] text-on-surface-variant">Chưa có đợt nào xếp đề tài theo nguyện vọng. Bạn đổi cách xếp đề tài của đợt ở tab Không gian.</p>;
  }
  const canAllocate = data && (data.workspaceStatus === "OPEN_REGISTRATION" || data.workspaceStatus === "LOCK_REGISTRATION") && data.waiting > 0;

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-64">
          <label htmlFor="pref-ws" className="block text-[13px] font-semibold text-on-surface-variant mb-1">Đợt</label>
          <select id="pref-ws" className={field} value={wsId} onChange={(e) => { setWorkspaceId(e.target.value); setData(null); setResult(null); }}>
            {options.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        <Button variant="primary" icon="auto_awesome" disabled={!canAllocate} loading={busy} onClick={allocate}>Xếp đề tài tự động</Button>
      </div>
      {notice && <InlineNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} autoHideMs={notice.type === "success" ? 4000 : undefined} />}
      {data && (
        <>
          <p className="text-[15px] text-on-surface-variant">
            {data.applicants} lượt nộp nguyện vọng, {data.waiting} người đang chờ xếp. Khoa xét nguyện vọng 1 của mọi người trước, ai nộp trước được xét trước; đề tài phải còn đủ chỗ cho cả nhóm.
          </p>
          <div className="overflow-x-auto">
            <table className="data-table min-w-[560px]">
              <thead>
                <tr>
                  <th scope="col">Đề tài</th>
                  <th scope="col" className="text-right">Đã có / chỗ</th>
                  <th scope="col" className="text-right">NV 1</th>
                  <th scope="col" className="text-right">NV 2</th>
                  <th scope="col" className="text-right">NV 3</th>
                </tr>
              </thead>
              <tbody>
                {data.topics.map((t) => (
                  <tr key={t.topicId}>
                    <th scope="row" className="font-normal"><span className="font-semibold">{t.title}</span>{t.lecturerName && <span className="block text-[13px] text-outline">{t.lecturerName}</span>}</th>
                    <td className="text-right tabular-nums">{t.approved}/{t.capacity}</td>
                    <td className={`text-right tabular-nums ${t.rank1 > t.capacity - t.approved ? "font-bold text-warning" : ""}`}>{t.rank1}</td>
                    <td className="text-right tabular-nums">{t.rank2}</td>
                    <td className="text-right tabular-nums">{t.rank3}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {result && result.unassigned.length > 0 && (
        <section className="space-y-2 rounded-2xl border border-warning/40 bg-warning-container/40 p-5" aria-label="Chưa xếp được">
          <h3 className="text-[15px] font-semibold">Chưa xếp được {result.unassigned.length} lượt, cần khoa xử lý</h3>
          <ul className="space-y-1 text-[15px]">
            {result.unassigned.map((u, i) => (
              <li key={i}><span className="font-semibold">{u.teamName ? `Nhóm ${u.teamName}` : u.name}</span>{u.size > 1 ? ` (${u.size} người)` : ""}: đã chọn {u.choices.join(", ")}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

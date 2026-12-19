import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { defenseApi, fmtDateTime, memberError, ROLE_OPTIONS } from "../../api/defenseApi";
import Button from "../../components/ui/Button";
import StatusChip from "../../components/ui/StatusChip";
import InlineNotice from "../../components/InlineNotice";
import useLoadEffect from "../../hooks/useLoadEffect";
import { confirmAction } from "../../confirm";

const field = "min-h-11 w-full rounded-xl border border-outline-variant bg-card px-3 text-[15px] text-on-surface outline-none focus:border-primary";
const label = "block text-[13px] font-semibold text-on-surface-variant mb-1";
const usable = (w) => w.status !== "DRAFT" && w.status !== "CLOSED";

/** P5-B4 — tab Hội đồng bảo vệ của quản trị khoa: lập hội đồng, thành viên, xếp đề tài và phản biện. */
export default function DefensePanel({ workspaces = [], lecturers = [] }) {
  const options = workspaces.filter(usable);
  const [workspaceId, setWorkspaceId] = useState("");
  const wsId = workspaceId || (options[0] ? String(options[0].id) : "");
  const [data, setData] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", location: "", defenseAt: "" });

  const load = useCallback(async () => {
    if (!wsId) return;
    try {
      setData(await defenseApi.list(Number(wsId)));
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Không tải được hội đồng." });
    }
  }, [wsId, setNotice]);
  useLoadEffect(load);

  const act = async (fn, success) => {
    setBusy(true);
    try {
      await fn();
      await load();
      if (success) setNotice({ type: "success", message: success });
      return true;
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Thao tác thất bại." });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const create = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const ok = await act(() => defenseApi.create({ workspaceId: Number(wsId), name: form.name.trim(), location: form.location, defenseAt: form.defenseAt || null }), "Đã tạo hội đồng.");
    if (ok) setForm({ name: "", location: "", defenseAt: "" });
  };

  if (options.length === 0) {
    return <p className="p-8 text-[15px] text-on-surface-variant">Chưa có đợt nào đang mở để lập hội đồng bảo vệ.</p>;
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-64">
          <label htmlFor="defense-ws" className={label}>Đợt</label>
          <select id="defense-ws" className={field} value={wsId} onChange={(e) => { setWorkspaceId(e.target.value); setData(null); }}>
            {options.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        {data && <p className="text-[15px] text-on-surface-variant">{data.committees.length} hội đồng, {data.unassignedTopics.length} đề tài chưa xếp</p>}
      </div>

      {notice && <InlineNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} autoHideMs={notice.type === "success" ? 3000 : undefined} />}

      <form onSubmit={create} className="grid gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low/40 p-5 md:grid-cols-12 md:items-end" aria-label="Tạo hội đồng">
        <div className="md:col-span-4">
          <label htmlFor="defense-name" className={label}>Tên hội đồng</label>
          <input id="defense-name" className={field} value={form.name} maxLength={150} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ví dụ: Hội đồng 1" />
        </div>
        <div className="md:col-span-3">
          <label htmlFor="defense-location" className={label}>Phòng</label>
          <input id="defense-location" className={field} value={form.location} maxLength={150} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Ví dụ: A1.203" />
        </div>
        <div className="md:col-span-3">
          <label htmlFor="defense-at" className={label}>Ngày giờ bảo vệ</label>
          <input id="defense-at" type="datetime-local" className={field} value={form.defenseAt} onChange={(e) => setForm({ ...form, defenseAt: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" variant="primary" icon="add" className="w-full" disabled={!form.name.trim()} loading={busy}>Tạo hội đồng</Button>
        </div>
      </form>

      {data?.committees.map((c) => (
        <CommitteeCard key={c.id} c={c} lecturers={lecturers} unassigned={data.unassignedTopics} busy={busy} act={act} />
      ))}
    </div>
  );
}

function CommitteeCard({ c, lecturers, unassigned, busy, act }) {
  const [editMembers, setEditMembers] = useState(c.members.length === 0);
  const [rows, setRows] = useState(() =>
    c.members.length ? c.members.map((m) => ({ lecturerId: String(m.lecturerId), role: m.role }))
      : [{ lecturerId: "", role: "CHAIR" }, { lecturerId: "", role: "SECRETARY" }, { lecturerId: "", role: "MEMBER" }]);
  const [memberErr, setMemberErr] = useState("");
  const [add, setAdd] = useState({ topicId: "", reviewerId: "", slotAt: "" });

  const saveMembers = async () => {
    const err = memberError(rows);
    setMemberErr(err || "");
    if (err) return;
    const ok = await act(() => defenseApi.setMembers(c.id, rows.filter((r) => r.lecturerId).map((r) => ({ lecturerId: Number(r.lecturerId), role: r.role }))), "Đã lưu thành viên hội đồng.");
    if (ok) setEditMembers(false);
  };
  const remove = async () => {
    if (await confirmAction({ title: `Xóa "${c.name}"?`, message: "Các đề tài đã xếp sẽ trở về danh sách chưa xếp. Thao tác này không thể hoàn tác.", confirmLabel: "Xóa hội đồng", danger: true })) {
      act(() => defenseApi.remove(c.id), "Đã xóa hội đồng.");
    }
  };
  const addTopic = async (e) => {
    e.preventDefault();
    if (!add.topicId) return;
    const ok = await act(() => defenseApi.addTopic(c.id, { topicId: Number(add.topicId), reviewerId: add.reviewerId ? Number(add.reviewerId) : null, slotAt: add.slotAt || null }), "Đã xếp đề tài vào hội đồng.");
    if (ok) setAdd({ topicId: "", reviewerId: "", slotAt: "" });
  };
  const supervisorOfAdd = unassigned.find((t) => String(t.id) === add.topicId);

  return (
    <section className="space-y-5 rounded-2xl border border-outline-variant bg-card p-5" aria-labelledby={`committee-${c.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={`committee-${c.id}`} className="text-lg font-semibold text-on-surface">{c.name}</h3>
          <p className="text-[13px] text-on-surface-variant">{c.location || "Chưa có phòng"} · {fmtDateTime(c.defenseAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {c.hasScores && <StatusChip tone="info" icon="grading">Đã có điểm</StatusChip>}
          <Link to={`/defense/minutes/${c.id}`} className="inline-flex min-h-9 items-center rounded-xl border border-outline-variant px-3 text-[13px] font-semibold hover:bg-surface-container">Xem biên bản</Link>
          {!c.hasScores && <Button size="sm" variant="danger" onClick={remove}>Xóa</Button>}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-[15px] font-semibold">Thành viên</h4>
          {!editMembers && !c.hasScores && <Button size="sm" variant="ghost" onClick={() => setEditMembers(true)}>Sửa thành viên</Button>}
        </div>
        {editMembers ? (
          <div className="space-y-2">
            {rows.map((r, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-12">
                <label className="sr-only" htmlFor={`m-${c.id}-${i}`}>Giảng viên {i + 1}</label>
                <select id={`m-${c.id}-${i}`} className={`${field} sm:col-span-7`} value={r.lecturerId}
                  onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, lecturerId: e.target.value } : x)))}>
                  <option value="">Chọn giảng viên</option>
                  {lecturers.map((l) => <option key={l.id} value={l.id}>{l.fullName}</option>)}
                </select>
                <label className="sr-only" htmlFor={`r-${c.id}-${i}`}>Vai trò {i + 1}</label>
                <select id={`r-${c.id}-${i}`} className={`${field} sm:col-span-4`} value={r.role}
                  onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))}>
                  {ROLE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <button type="button" className="min-h-11 rounded-xl border border-outline-variant text-[13px] font-semibold sm:col-span-1"
                  aria-label={`Bỏ dòng ${i + 1}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}>Bỏ</button>
              </div>
            ))}
            {memberErr && <p role="alert" className="text-[15px] text-error">{memberErr}</p>}
            <div className="flex flex-wrap gap-2">
              {rows.length < 7 && <Button size="sm" onClick={() => setRows([...rows, { lecturerId: "", role: "MEMBER" }])}>Thêm thành viên</Button>}
              <Button size="sm" variant="primary" loading={busy} onClick={saveMembers}>Lưu thành viên</Button>
              {c.members.length > 0 && <Button size="sm" variant="ghost" onClick={() => setEditMembers(false)}>Hủy</Button>}
            </div>
          </div>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {c.members.map((m) => (
              <li key={m.lecturerId} className="rounded-lg bg-surface-container-low px-3 py-1.5 text-[15px]">
                <span className="font-semibold">{m.fullName}</span> <span className="text-on-surface-variant">· {m.roleLabel}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        <h4 className="text-[15px] font-semibold">Đề tài bảo vệ ({c.topics.length})</h4>
        {c.topics.length > 0 && (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[640px]">
              <thead>
                <tr><th scope="col">Đề tài</th><th scope="col">Hướng dẫn</th><th scope="col">Phản biện</th><th scope="col">Giờ bảo vệ</th><th scope="col"><span className="sr-only">Thao tác</span></th></tr>
              </thead>
              <tbody>
                {c.topics.map((t) => <TopicRowEdit key={t.defenseTopicId} t={t} lecturers={lecturers} locked={c.hasScores} busy={busy} act={act} />)}
              </tbody>
            </table>
          </div>
        )}
        {unassigned.length > 0 && (
          <form onSubmit={addTopic} className="grid gap-2 sm:grid-cols-12 sm:items-end" aria-label={`Xếp đề tài vào ${c.name}`}>
            <div className="sm:col-span-5">
              <label htmlFor={`add-topic-${c.id}`} className={label}>Đề tài chưa xếp</label>
              <select id={`add-topic-${c.id}`} className={field} value={add.topicId} onChange={(e) => setAdd({ ...add, topicId: e.target.value })}>
                <option value="">Chọn đề tài</option>
                {unassigned.map((t) => <option key={t.id} value={t.id}>{t.title}{t.supervisorName ? ` (${t.supervisorName})` : ""}</option>)}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label htmlFor={`add-rev-${c.id}`} className={label}>Phản biện</label>
              <select id={`add-rev-${c.id}`} className={field} value={add.reviewerId} onChange={(e) => setAdd({ ...add, reviewerId: e.target.value })}>
                <option value="">Chưa phân công</option>
                {lecturers.filter((l) => l.fullName !== supervisorOfAdd?.supervisorName).map((l) => <option key={l.id} value={l.id}>{l.fullName}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`add-slot-${c.id}`} className={label}>Giờ</label>
              <input id={`add-slot-${c.id}`} type="datetime-local" className={field} value={add.slotAt} onChange={(e) => setAdd({ ...add, slotAt: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full" disabled={!add.topicId} loading={busy}>Xếp vào</Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function TopicRowEdit({ t, lecturers, locked, busy, act }) {
  const [reviewerId, setReviewerId] = useState(t.reviewerId ? String(t.reviewerId) : "");
  const [slotAt, setSlotAt] = useState(t.slotAt ? t.slotAt.slice(0, 16) : "");
  const dirty = reviewerId !== (t.reviewerId ? String(t.reviewerId) : "") || slotAt !== (t.slotAt ? t.slotAt.slice(0, 16) : "");
  return (
    <tr>
      <td className="font-semibold">{t.topicTitle}</td>
      <td>{t.supervisorName || "—"}</td>
      <td>
        <label className="sr-only" htmlFor={`rev-${t.defenseTopicId}`}>Phản biện của {t.topicTitle}</label>
        <select id={`rev-${t.defenseTopicId}`} className={field} value={reviewerId} onChange={(e) => setReviewerId(e.target.value)}>
          <option value="">Chưa phân công</option>
          {lecturers.filter((l) => l.id !== t.supervisorId).map((l) => <option key={l.id} value={l.id}>{l.fullName}</option>)}
        </select>
      </td>
      <td>
        <label className="sr-only" htmlFor={`slot-${t.defenseTopicId}`}>Giờ bảo vệ của {t.topicTitle}</label>
        <input id={`slot-${t.defenseTopicId}`} type="datetime-local" className={field} value={slotAt} onChange={(e) => setSlotAt(e.target.value)} />
      </td>
      <td className="whitespace-nowrap text-right">
        {dirty && (
          <Button size="sm" variant="primary" loading={busy}
            onClick={() => act(() => defenseApi.updateTopic(t.defenseTopicId, { reviewerId: reviewerId ? Number(reviewerId) : null, slotAt: slotAt || null }), "Đã lưu phản biện và giờ bảo vệ.")}>
            Lưu
          </Button>
        )}
        {!locked && (
          <Button size="sm" variant="ghost" loading={busy} onClick={() => act(() => defenseApi.removeTopic(t.defenseTopicId), "Đã gỡ đề tài khỏi hội đồng.")}>Gỡ</Button>
        )}
      </td>
    </tr>
  );
}

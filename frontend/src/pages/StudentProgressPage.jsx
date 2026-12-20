import { useEffect, useState, useCallback, useMemo } from "react";
import { registrationApi } from "../api/registrationApi";
import { progressApi } from "../api/progressApi";
import { fileApi } from "../api/fileApi";
import { connectAndSubscribe } from "../ws/stomp";
import { useAuth } from "../context/AuthContext";
import InlineNotice from "../components/InlineNotice";
import Modal from "../components/Modal";
import { EmptyState } from "../components/PageState";
import Button from "../components/ui/Button";
import { SkeletonBlock } from "../components/ui/Skeleton";

import { FILTERS, STATUS_CONFIG, STATUS_ORDER } from "./studentProgress/kanbanConfig";
import KanbanColumn from "./studentProgress/KanbanColumn";
import ProgressDetail from "./studentProgress/ProgressDetail";
import ProgressForm from "./studentProgress/ProgressForm";
import ProgressTable from "./studentProgress/ProgressTable";
import useLoadEffect from '../hooks/useLoadEffect';

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function StudentProgressPage() {
  const { user } = useAuth();
  const userId = user?.id;

  const [topicId, setTopicId] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [viewMode, setViewMode] = useState("kanban"); // 'list' | 'kanban'
  const [updatingId, setUpdatingId] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

  // --- LOAD TOPIC ---
  const loadStudentTopic = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await registrationApi.getMine(userId);
      const approved = (data || []).filter((r) => r.approved === true);
      if (approved.length > 0) {
        setTopicId(String(approved[0].topic?.id || ""));
      }
    } catch (e) {
      console.error(e);
    }
  }, [userId]);

  useLoadEffect(loadStudentTopic);

  // --- LOAD PROGRESS ---
  const loadProgress = useCallback(async () => {
    if (!topicId) { setItems([]); return; }
    setLoading(true);
    try {
      const arr = await progressApi.listByStudent(userId, topicId);
      setItems(arr || []);
    } catch (e) {
      console.error(e);
      setNotice({ type: "danger", message: "Không tải được dữ liệu tiến độ" });
    } finally {
      setLoading(false);
    }
  }, [topicId, userId]);

  useLoadEffect(loadProgress);

  // --- WEBSOCKET ---
  useEffect(() => {
    if (!topicId) return;
    const client = connectAndSubscribe({
      destination: `/topic/progress.${topicId}`,
      onMessage: (payload) => {
        const type = payload?.type;
        const pr = payload?.progress;
        if (!type || !pr) return;
        if (type === "PROGRESS_UPDATED") {
          setItems((prev) => prev.map((x) => (x.id === pr.id ? pr : x)));
          setNotice({ type: "info", message: "Giảng viên đã cập nhật đánh giá báo cáo của bạn!" });
        }
        if (type === "PROGRESS_CREATED") {
          setItems((prev) => {
            const exists = prev.find((x) => x.id === pr.id);
            return exists ? prev : [pr, ...prev];
          });
        }
      },
    });
    return () => client?.deactivate?.();
  }, [topicId]);

  // --- MOVE CARD (Kanban) ---
  const handleMove = useCallback(async (id, newStatus) => {
    setUpdatingId(id);
    // Optimistic update
    setItems((prev) => prev.map((x) => x.id === id ? { ...x, status: newStatus } : x));
    try {
      await progressApi.updateStatus(id, newStatus);
      setNotice({ type: "success", message: `Đã chuyển sang "${STATUS_CONFIG[newStatus].label}"` });
    } catch {
      // Rollback on failure
      loadProgress();
      setNotice({ type: "danger", message: "Cập nhật trạng thái thất bại" });
    } finally {
      setUpdatingId(null);
    }
  }, [loadProgress]);

  // --- SUBMIT ---
  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setNotice({ type: "warning", message: "Vui lòng nhập tiêu đề báo cáo." });
      return;
    }
    setSubmitting(true);
    try {
      let fileUrl = "";
      if (file) fileUrl = (await fileApi.upload(file)).fileUrl;
      await progressApi.create(userId, topicId, {
        title: title.trim(),
        content: content.trim(),
        fileUrl,
      });
      setNotice({ type: "success", message: "Gửi báo cáo tiến độ thành công!" });
      setTitle(""); setContent(""); setFile(null);
      setFormOpen(false);
      loadProgress();
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", message: "Lỗi hệ thống khi gửi báo cáo." });
    } finally {
      setSubmitting(false);
    }
  };

  // --- KANBAN DATA ---
  const visible = useMemo(() => items.filter((FILTERS.find((f) => f.key === filter) || FILTERS[0]).test), [items, filter]);
  const kanbanData = useMemo(() => Object.fromEntries(STATUS_ORDER.map((s) => [s, visible.filter((x) => x.status === s)])), [visible]);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.key, items.filter(f.test).length])), [items]);
  const selected = items.find((x) => x.id === selectedId) || null;
  const doneCount = items.filter((x) => x.status === "DONE").length;

  const segment = (on) =>
    `inline-flex items-center gap-2 min-h-10 px-3.5 rounded-lg text-[15px] font-medium transition-colors ${on ? "bg-card text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`;

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[15px] text-on-surface-variant">
            {items.length ? `${doneCount} trên ${items.length} việc đã xong` : "Chia đồ án thành các việc nhỏ để giảng viên theo dõi"}
          </p>
          <h1 className="mt-1 text-[28px] md:text-[32px] font-bold tracking-tight text-on-surface">Bảng tiến độ</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-surface-container p-1 rounded-xl flex gap-1" role="group" aria-label="Cách xem">
            <button type="button" aria-pressed={viewMode === "kanban"} onClick={() => setViewMode("kanban")} className={segment(viewMode === "kanban")}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">view_kanban</span>Bảng
            </button>
            <button type="button" aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")} className={segment(viewMode === "list")}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">view_list</span>Danh sách
            </button>
          </div>
          <Button variant="ghost" icon="refresh" onClick={loadProgress} aria-label="Làm mới" />
          {topicId && <Button variant="primary" icon="add" onClick={() => setFormOpen(true)}>Thêm việc</Button>}
        </div>
      </header>

      {notice && (
        <div className="max-w-2xl">
          <InlineNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} autoHideMs={3000} />
        </div>
      )}

      {!topicId && !loading ? (
        <EmptyState icon="lock" title="Bạn chưa có đề tài được duyệt">
          Bảng tiến độ mở khi giảng viên duyệt đăng ký đề tài của bạn.
        </EmptyState>
      ) : loading && items.length === 0 ? (
        <SkeletonBlock lines={5} label="Đang tải bảng tiến độ" />
      ) : items.length === 0 ? (
        <EmptyState icon="view_kanban" title="Bảng tiến độ đang trống"
          action={<Button variant="primary" icon="add" onClick={() => setFormOpen(true)}>Thêm việc đầu tiên</Button>}>
          Tách mốc sắp tới thành vài việc nhỏ, ví dụ "Vẽ ERD" hay "Viết chương 3", để giảng viên nhận xét từng phần.
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc việc">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}
                className={`min-h-10 px-4 rounded-full border text-[15px] transition-colors ${filter === f.key ? "bg-ink text-on-ink border-ink" : "bg-card text-on-surface border-outline-variant hover:bg-surface-container"}`}>
                {f.label} <span className="tabular-nums opacity-80">{counts[f.key]}</span>
              </button>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            {viewMode === "kanban" ? (
              <div className="grid gap-4 md:grid-cols-3 items-start">
                {STATUS_ORDER.map((s) => (
                  <KanbanColumn key={s} status={s} cards={kanbanData[s]} onMove={handleMove} onOpen={setSelectedId}
                    selectedId={selectedId} updatingId={updatingId} filtered={filter !== "all"} />
                ))}
              </div>
            ) : (
              <div className="bg-card rounded-2xl border border-outline-variant/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <ProgressTable items={visible} />
                </div>
              </div>
            )}
            <aside className="xl:sticky xl:top-20 self-start" aria-label="Chi tiết việc">
              <ProgressDetail item={selected} onMove={handleMove} updating={updatingId === selected?.id} />
            </aside>
          </div>
        </>
      )}

      {formOpen && (
        <Modal title="Thêm việc" onClose={() => setFormOpen(false)}>
          <ProgressForm content={content} file={file} handleStudentSubmit={handleStudentSubmit} setContent={setContent} setFile={setFile} setTitle={setTitle} submitting={submitting} title={title} />
        </Modal>
      )}
    </div>
  );
}

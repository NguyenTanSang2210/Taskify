import FileDownloadButton from "../../components/FileDownloadButton";
import Button from "../../components/ui/Button";
import StatusChip, { STATUS_TONE } from "../../components/ui/StatusChip";
import { STATUS_CONFIG, dueChip, fmtDate, neighbourStatus } from "./kanbanConfig";

/** P5-A4 — khung chi tiết một việc: nội dung, hạn, tệp, nhận xét của giảng viên, chuyển trạng thái. */
export default function ProgressDetail({ item, onMove, updating }) {
  if (!item) {
    return (
      <div className="bg-card border border-dashed border-outline-variant rounded-2xl p-6 text-[15px] text-on-surface-variant">
        Chọn một việc trên bảng để xem chi tiết và nhận xét của giảng viên.
      </div>
    );
  }
  const due = dueChip(item);
  const next = neighbourStatus(item.status, 1);
  return (
    <article className="bg-card border border-outline-variant/60 rounded-2xl p-5 flex flex-col gap-4" aria-label={`Chi tiết: ${item.title}`}>
      <div className="flex flex-wrap items-center gap-2">
        <StatusChip tone={STATUS_TONE[item.status]}>{STATUS_CONFIG[item.status]?.label || item.status}</StatusChip>
        {due && <StatusChip tone={due[0]}>{due[1]}</StatusChip>}
      </div>
      <h2 className="text-xl font-semibold leading-snug">{item.title}</h2>
      {item.content ? (
        <p className="text-[15px] text-on-surface-variant whitespace-pre-wrap">{item.content}</p>
      ) : (
        <p className="text-[15px] text-outline">Chưa có mô tả.</p>
      )}
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px]">
        <dt className="text-outline">Tạo ngày</dt><dd>{fmtDate(item.createdAt)}</dd>
        {item.milestone?.title && (<><dt className="text-outline">Thuộc mốc</dt><dd>{item.milestone.title}</dd></>)}
      </dl>
      {item.fileUrl && (
        <FileDownloadButton fileUrl={item.fileUrl} className="inline-flex items-center gap-2 text-[15px] font-semibold text-primary hover:underline" title="Tải tệp đính kèm">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">attach_file</span>Tải tệp đính kèm
        </FileDownloadButton>
      )}
      <div className="rounded-xl bg-primary-container/60 p-4">
        <p className="text-[13px] font-semibold text-on-primary-container mb-1">Nhận xét của giảng viên</p>
        <p className="text-[15px] whitespace-pre-wrap">{item.lecturerComment || "Giảng viên chưa nhận xét việc này."}</p>
      </div>
      {next && (
        <Button variant="primary" loading={updating} onClick={() => onMove(item.id, next)}>
          Chuyển sang {STATUS_CONFIG[next].label}
        </Button>
      )}
    </article>
  );
}

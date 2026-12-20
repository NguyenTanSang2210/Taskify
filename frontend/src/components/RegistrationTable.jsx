// src/components/RegistrationTable.jsx
import { fmtDateTime, fmtScore } from "./GradeHistoryModal";

/** Trạng thái khóa điểm / yêu cầu chấm lại (P2-13). */
function GradeStatus({ r }) {
  const rev = r.latestRevision;
  const chips = [];
  if (r.gradeState === "LOCKED") chips.push(["bg-surface-container text-outline", "lock", "Đã khóa"]);
  if (r.gradeState === "UNLOCKED" && rev?.unlockUntil) {
    chips.push(["bg-success-container text-success", "lock_open", `Được sửa đến ${fmtDateTime(rev.unlockUntil)}`]);
  }
  if (rev?.status === "PENDING") chips.push(["bg-warning-container text-warning", "hourglass_top", "Chờ duyệt chấm lại"]);
  if (rev?.status === "REJECTED") chips.push(["bg-error/10 text-error", "block", `Bị từ chối${rev.reviewNote ? `: ${rev.reviewNote}` : ""}`]);
  if (r.scoreRevisionCount > 0) chips.push(["bg-secondary/10 text-secondary", "history", `Đã sửa ${r.scoreRevisionCount} lần`]);
  if (!chips.length) return null;
  return (
    <div className="mt-2 flex flex-col items-start gap-1">
      {chips.map(([cls, icon, label]) => (
        <span key={label} className={`inline-flex max-w-[220px] items-center gap-1 rounded-full px-2 py-0.5 text-[13px] font-semibold ${cls}`} title={label}>
          <span className="material-symbols-outlined text-[13px]">{icon}</span>
          <span className="truncate">{label}</span>
        </span>
      ))}
    </div>
  );
}

export default function RegistrationTable({ data, onApproveClick, onRejectClick, onGradeClick, onRevisionClick, onHistoryClick, loadingId }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-outline-variant/10 shadow-sm bg-card">
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead className="bg-surface-container-low/30 border-b border-outline-variant/5">
            <tr>
              <th className="px-8 py-5 text-[13px] font-semibold text-outline">Định danh</th>
              <th className="px-8 py-5 text-[13px] font-semibold text-outline">Thông tin Sinh viên</th>
              <th className="px-8 py-5 text-[13px] font-semibold text-outline">Thời gian</th>
              <th className="px-8 py-5 text-[13px] font-semibold text-outline">Người duyệt</th>
              <th className="px-8 py-5 text-[13px] font-semibold text-outline">Trạng thái</th>
              <th className="px-8 py-5 text-[13px] font-semibold text-outline">Kết quả</th>
              <th className="px-8 py-5 text-right text-[13px] font-semibold text-outline">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            {data.length === 0 && (
              <tr>
                <td colSpan="7" className="px-8 py-24 text-center">
                  <div className="flex flex-col items-center gap-4 text-outline [&_.material-symbols-outlined]:opacity-40 select-none">
                    <span className="material-symbols-outlined text-6xl">person_search</span>
                    <p className="text-xs font-semibold leading-relaxed">Chưa có sinh viên đăng ký<br/>tham gia đề tài này</p>
                  </div>
                </td>
              </tr>
            )}

            {data.map((r) => {
              const canGrade = r.gradeState === "OPEN" || r.gradeState === "UNLOCKED";
              const canRequestRevision = r.gradeState === "LOCKED" && r.score !== null && r.latestRevision?.status !== "PENDING";

              return (
                <tr key={r.id} className="group hover:bg-primary/[0.01] transition-all duration-300">
                  <td className="px-8 py-5">
                     <span className="text-xs font-semibold text-primary ">#{r.id}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                       <div className="w-9 h-9 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center font-semibold text-xs shrink-0">
                          {r.studentName?.charAt(0)}
                       </div>
                       <div className="flex flex-col">
                         <span className="text-sm font-semibold text-on-surface tracking-tight group-hover:text-primary transition-colors">{r.studentName}</span>
                         <span className="text-[13px] font-bold text-outline tracking-tight mt-0.5">
                           {r.studentCode}
                         </span>
                         {r.teamName && (
                           <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-md bg-primary-container px-2 text-[13px] font-semibold text-on-primary-container">
                             <span className="material-symbols-outlined text-[16px]" aria-hidden="true">group</span>
                             Nhóm {r.teamName}
                           </span>
                         )}
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                     <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-on-surface tracking-tight">{new Date(r.registeredAt).toLocaleDateString()}</span>
                      <span className="text-[13px] text-outline font-semibold ">
                         {new Date(r.registeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                     <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-secondary tracking-tight">{r.reviewerName || <span className="opacity-20 ">Chưa xét</span>}</span>
                      {r.reviewedAt && (
                        <span className="text-[13px] text-outline font-semibold mt-0.5">{new Date(r.reviewedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    {r.approved === null ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container text-outline text-[13px] font-semibold border border-outline-variant/10">
                         <span className="w-1.5 h-1.5 rounded-full bg-outline animate-pulse"></span>
                         Chờ duyệt
                      </div>
                    ) : r.approved === true ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-success-container text-success text-[13px] font-semibold border border-success/20">
                         <span className="material-symbols-outlined text-[14px]">verified</span>
                         Đã duyệt
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-error/10 text-error text-[13px] font-semibold border border-error/10" title={r.rejectReason || "Không có lý do chi tiết"}>
                         <span className="material-symbols-outlined text-[14px]">cancel</span>
                         Từ chối
                      </div>
                    )}
                  </td>
                  <td className="px-8 py-5">
                    {r.score !== null ? (
                      <span className="px-4 py-2 bg-secondary text-on-secondary rounded-xl text-xs font-semibold shadow-lg shadow-secondary/20">{fmtScore(r.score)}</span>
                    ) : (
                      <span className="text-outline font-semibold text-[13px]">Chưa chấm</span>
                    )}
                    <GradeStatus r={r} />
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-300">
                      {r.approved === null && (
                        <>
                          <button
                            className="p-2.5 rounded-xl bg-primary text-on-primary hover:scale-110 active:scale-95 transition-all shadow-xl shadow-primary/20"
                            disabled={loadingId === r.id}
                            onClick={() => onApproveClick(r)}
                            title="Chấp thuận đăng ký"
                          >
                            <span className="material-symbols-outlined text-lg">check</span>
                          </button>
                          <button
                            className="p-2.5 rounded-xl bg-error/5 text-error border border-error/10 hover:bg-error hover:text-on-error hover:scale-110 active:scale-95 transition-all"
                            disabled={loadingId === r.id}
                            onClick={() => onRejectClick(r)}
                            title="Từ chối đăng ký"
                          >
                            <span className="material-symbols-outlined text-lg">block</span>
                          </button>
                        </>
                      )}
                      {r.approved === true && canGrade && (
                        <button
                          className="p-2.5 rounded-xl bg-secondary text-on-secondary hover:scale-110 active:scale-95 transition-all shadow-xl shadow-secondary/20"
                          disabled={loadingId === r.id}
                          onClick={() => onGradeClick && onGradeClick(r)}
                          title={r.score !== null ? "Điều chỉnh điểm số" : "Cập nhật điểm bảo vệ"}
                        >
                          <span className="material-symbols-outlined text-lg">{r.score !== null ? 'edit_square' : 'history_edu'}</span>
                        </button>
                      )}
                      {r.approved === true && canRequestRevision && onRevisionClick && (
                        <button
                          className="p-2.5 rounded-xl bg-warning-container text-warning border border-warning/20 hover:bg-warning-container hover:text-on-warning-container hover:scale-110 active:scale-95 transition-all"
                          disabled={loadingId === r.id}
                          onClick={() => onRevisionClick(r)}
                          title="Yêu cầu chấm lại (điểm đã khóa)"
                        >
                          <span className="material-symbols-outlined text-lg">lock_reset</span>
                        </button>
                      )}
                      {r.score !== null && onHistoryClick && (
                        <button
                          className="p-2.5 rounded-xl bg-surface-container text-on-surface-variant hover:bg-primary hover:text-on-primary hover:scale-110 active:scale-95 transition-all"
                          onClick={() => onHistoryClick(r)}
                          title="Lịch sử điểm"
                        >
                          <span className="material-symbols-outlined text-lg">history</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

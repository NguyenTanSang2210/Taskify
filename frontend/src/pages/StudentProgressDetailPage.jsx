import React, { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import InlineNotice from "../components/InlineNotice";
import { milestoneApi } from "../api/milestoneApi";
import { progressApi } from "../api/progressApi";
import { fileApi } from "../api/fileApi";
import FileDownloadButton from "../components/FileDownloadButton";
import { useAuth } from "../context/AuthContext";
import useLoadEffect from "../hooks/useLoadEffect";

export default function StudentProgressDetailPage() {
  const { user } = useAuth();
  const studentId = user?.id;
  const navigate = useNavigate();
  const location = useLocation();

  const milestoneId = new URLSearchParams(location.search).get("milestoneId") || "";
  const [milestone, setMilestone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadMilestone = useCallback(async () => {
    if (!milestoneId) return;
    setLoading(true);
    try {
      const ms = await milestoneApi.get(milestoneId);
      setMilestone(ms);
      setTitle(ms?.title || "");
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Không tải được thông tin mốc tiến độ." });
    } finally {
      setLoading(false);
    }
  }, [milestoneId]);

  useLoadEffect(loadMilestone);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const data = await fileApi.upload(file);
      setFileUrl(data.fileUrl);
      setNotice({ type: "success", message: "Tệp đính kèm đã được tải lên thành công!" });
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Tải tệp thất bại." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!studentId || !milestone?.topic?.id) {
      setNotice({ type: "warning", message: "Thiếu thông tin nhận diện sinh viên hoặc đề tài." });
      return;
    }
    if (!title.trim() || !content.trim()) {
      setNotice({ type: "warning", message: "Vui lòng nhập cả tiêu đề và nội dung báo cáo." });
      return;
    }

    setSubmitting(true);
    try {
      let finalFileUrl = fileUrl;
      if (file && !finalFileUrl) {
        try {
            const upData = await fileApi.upload(file);
            finalFileUrl = upData.fileUrl;
        } catch (upErr) {
            throw new Error("Không thể tự động tải tệp: " + (upErr.message || "Lỗi không xác định"), { cause: upErr });
        }
      }

      const payload = {
        title: title.trim(),
        content: content.trim(),
        fileUrl: finalFileUrl || undefined,
        deadline: milestone?.deadline || undefined,
        milestoneId: milestone?.id || undefined,
      };
      await progressApi.create(studentId, milestone.topic.id, payload);
      setNotice({ type: "success", message: "Báo cáo tiến độ đã được nộp thành công!" });
      setTimeout(() => navigate("/progress"), 1500);
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Lỗi khi nộp báo cáo." });
    } finally {
      setSubmitting(false);
    }
  };

  const timeStatus = (() => {
    if (!milestone?.deadline) return { text: "Không giới hạn", color: "text-outline", bg: "bg-surface-container" };
    const diffMs = new Date(milestone.deadline) - new Date();
    if (diffMs <= 0) return { text: "Đã quá hạn", color: "text-error", bg: "bg-error/10" };
    
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    
    if (days < 1) return { text: `Còn ${hours} giờ`, color: "text-warning", bg: "bg-warning-container" };
    return { text: `Còn ${days} ngày`, color: "text-primary", bg: "bg-primary/10" };
  })();

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 shrink-0">
        <div>
          <span className="text-[13px] font-semibold text-primary mb-2 block">Cửa sổ nộp bài</span>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-headline leading-none">Báo cáo Tiến độ</h1>
          <p className="text-sm text-outline mt-2 font-medium max-w-xl">Cập nhật kết quả làm việc định kỳ để giảng viên có thể theo dõi và phản hồi kịp thời cho nhóm của bạn.</p>
        </div>
        
        <button 
           onClick={() => navigate(-1)}
           className="px-6 py-3 bg-card border border-outline-variant/10 rounded-xl shadow-sm text-[13px] font-semibold flex items-center gap-2 hover:bg-surface-container transition-all"
        >
           <span className="material-symbols-outlined text-sm">arrow_back</span>
           Quay lại
        </button>
      </div>

      {notice && (
        <div className="shrink-0 w-full">
          <InlineNotice
            type={notice.type}
            message={notice.message}
            onClose={() => setNotice(null)}
            autoHideMs={3000}
          />
        </div>
      )}

      {loading ? (
        <div className="py-32 flex flex-col items-center justify-center text-outline [&_.material-symbols-outlined]:opacity-40 select-none bg-card rounded-2xl border border-outline-variant/10">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent mb-4"></div>
            <p className="text-[13px] font-semibold ">Đang tải cấu trúc mốc tiến độ...</p>
        </div>
      ) : !milestone ? (
        <div className="py-32 flex flex-col items-center justify-center text-outline [&_.material-symbols-outlined]:opacity-40 select-none bg-card rounded-2xl border border-outline-variant/10">
            <span className="material-symbols-outlined text-6xl mb-4 text-error">error</span>
            <p className="text-[13px] font-semibold ">Không tìm thấy mốc tiến độ yêu cầu.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
           {/* Section 1: Milestone Info Sidebar */}
           <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-8">
              <div className="bg-card p-8 rounded-2xl border border-outline-variant/10 shadow-sm space-y-6">
                 <div>
                    <h3 className="text-xs font-semibold text-outline mb-4">Yêu cầu hiện tại</h3>
                    <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant/5">
                       <h4 className="text-sm font-semibold text-on-surface tracking-tight leading-snug">{milestone.title}</h4>
                       <div className="mt-4 flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg text-[13px] font-semibold ${timeStatus.bg} ${timeStatus.color}`}>
                             {timeStatus.text}
                          </span>
                          <span className="text-[13px] font-bold text-outline tracking-tight">Hạn: {new Date(milestone.deadline).toLocaleDateString('vi-VN')}</span>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div className="flex items-start gap-4">
                       <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-sm">inventory_2</span>
                       </div>
                       <div>
                          <p className="text-[13px] font-semibold text-outline ">Đề tài liên kết</p>
                          <p className="text-xs font-bold text-on-surface-variant mt-0.5 line-clamp-2">#{milestone.topic?.id} - {milestone.topic?.title}</p>
                       </div>
                    </div>
                    
                    {milestone.description && (
                       <div className="pt-4 border-t border-outline-variant/5">
                          <p className="text-[13px] font-semibold text-outline mb-2">Hướng dẫn chi tiết</p>
                          <div className="p-4 bg-surface-container-lowest/50 rounded-xl border border-outline-variant/5 text-[13px] font-medium text-on-surface-variant leading-relaxed">
                             "{milestone.description}"
                          </div>
                       </div>
                    )}
                    {milestone.criteria?.length > 0 && (
                       <div className="pt-4 border-t border-outline-variant/5">
                          <p className="text-[13px] font-semibold text-outline mb-2">Tiêu chí chấm, tổng 10 điểm</p>
                          <ul className="space-y-2">
                             {milestone.criteria.map((c, i) => (
                                <li key={i} className="flex justify-between gap-3 text-[13px]">
                                   <span>
                                      <span className="font-semibold text-on-surface">{c.title}</span>
                                      {c.description && <span className="block text-on-surface-variant">{c.description}</span>}
                                   </span>
                                   <span className="font-semibold tabular-nums whitespace-nowrap">{String(c.maxScore).replace(".", ",")} điểm</span>
                                </li>
                             ))}
                          </ul>
                       </div>
                    )}
                 </div>
              </div>

              <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 flex items-center gap-4">
                 <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">lightbulb_circle</span>
                 </div>
                 <p className="text-[13px] font-bold text-on-surface-variant leading-relaxed">Bạn có thể đính kèm đường dẫn mã nguồn hoặc tài liệu PDF để minh chứng cho tiến độ.</p>
              </div>
           </aside>

           {/* Section 2: Main Submission Form */}
           <section className="lg:col-span-8 space-y-8">
              <div className="bg-card p-10 rounded-2xl border border-outline-variant/10 shadow-sm space-y-8 animate-in slide-in-from-right-4 duration-500">
                 <div>
                    <h2 className="text-xl font-semibold text-on-surface tracking-tight font-headline">Nội dung báo cáo</h2>
                    <p className="text-[13px] text-outline font-bold mt-1 ">Trình bày tóm tắt các kết quả đã đạt được trong giai đoạn này</p>
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-1.5">
                       <label htmlFor="studentprogressdetailpage-input-209" className="text-[13px] font-semibold text-outline ml-1">Tiêu đề báo cáo công việc</label>
                       <input id="studentprogressdetailpage-input-209" 
                          type="text" 
                          className="w-full px-6 py-4 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 focus:bg-surface-container-lowest rounded-2xl text-sm font-semibold transition-all duration-300 outline-none" 
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="VD: Hoàn thiện thiết kế Database và API Login..."
                       />
                    </div>

                    <div className="space-y-1.5">
                       <label htmlFor="studentprogressdetailpage-textarea-220" className="text-[13px] font-semibold text-outline ml-1">Chi tiết nội dung thực hiện</label>
                       <textarea id="studentprogressdetailpage-textarea-220" 
                          className="w-full px-6 py-5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 focus:bg-surface-container-lowest rounded-2xl text-sm font-medium transition-all duration-300 outline-none min-h-[240px] leading-relaxed" 
                          value={content}
                          onChange={(e) => setContent(e.target.value)}
                          placeholder="Mô tả cụ thể các công việc, những khó khăn gặp phải và hướng giải quyết..."
                       />
                    </div>

                    <div className="pt-6 border-t border-outline-variant/5">
                       <h3 className="text-xs font-semibold text-outline mb-4">Tài liệu và tệp đính kèm</h3>
                       <div className="bg-surface-container-low/20 p-6 rounded-2xl border border-outline-variant/5 space-y-5">
                          <div className="flex items-center gap-4 bg-card p-2 rounded-2xl border border-outline-variant/10 overflow-hidden">
                             <input 
                                type="file" 
                                id="file-upload"
                                className="hidden" 
                                onChange={(e) => setFile(e.target.files?.[0] || null)} 
                             />
                             <label 
                                htmlFor="file-upload"
                                className="px-6 py-3 bg-surface-container text-on-surface-variant rounded-xl text-[13px] font-semibold cursor-pointer hover:bg-primary transition-all hover:text-on-primary shrink-0"
                             >
                                <span className="flex items-center gap-2">
                                   <span className="material-symbols-outlined text-sm">attach_file</span>
                                   Chọn tệp tin
                                </span>
                             </label>
                             <div className="flex-grow px-2 overflow-hidden">
                                <span className="text-xs font-semibold text-outline truncate block">
                                   {file ? file.name : "Chưa chọn tệp nào..."}
                                </span>
                             </div>
                             {file && (
                                <button aria-label="Tải tệp lên" 
                                   onClick={handleUpload}
                                   disabled={uploading}
                                   className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-30"
                                >
                                   <span className="material-symbols-outlined text-lg">{uploading ? 'sync' : 'cloud_upload'}</span>
                                </button>
                             )}
                          </div>

                          {fileUrl && (
                             <div className="flex items-center justify-between bg-primary/[0.03] p-4 rounded-2xl border border-primary/10 animate-in zoom-in-95 duration-300">
                                <div className="flex items-center gap-3">
                                   <span className="material-symbols-outlined text-primary">verified</span>
                                   <span className="text-[13px] font-semibold text-primary ">Đã tải lên hệ thống</span>
                                </div>
                                <div className="flex items-center gap-2">
                                   <FileDownloadButton
                                      fileUrl={fileUrl}
                                      className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-all"
                                      title="Tải tệp"
                                   >
                                      <span className="material-symbols-outlined text-lg">download</span>
                                   </FileDownloadButton>
                                   <button 
                                      onClick={() => { setFileUrl(""); setFile(null); }}
                                      className="p-2 text-error hover:bg-error/10 rounded-lg transition-all"
                                      title="Gỡ tệp"
                                   >
                                      <span className="material-symbols-outlined text-lg">delete</span>
                                   </button>
                                </div>
                             </div>
                          )}

                          <div className="flex items-center gap-2 px-2">
                             <span className="material-symbols-outlined text-outline text-sm">info</span>
                             <span className="text-[13px] font-bold text-outline tracking-tight">Hỗ trợ PDF, DOCX, ZIP, JPG (Max 50MB)</span>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="pt-8 border-t border-outline-variant/5 flex justify-end gap-3">
                    <button 
                       onClick={() => navigate(-1)}
                       className="px-8 py-4 bg-surface-container text-on-surface-variant rounded-2xl font-semibold text-xs hover:bg-surface-container-high transition-all"
                    >
                       Hủy bỏ
                    </button>
                    <button 
                       onClick={handleSubmit}
                       disabled={submitting}
                       className="px-12 py-4 bg-primary text-on-primary rounded-2xl font-semibold text-xs shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50"
                    >
                       {submitting ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> : <span className="material-symbols-outlined">send</span>}
                       Xác nhận nộp báo cáo
                    </button>
                 </div>
              </div>
           </section>
        </div>
      )}
    </div>
  );
}

/** Tách từ StudentProgressPage.jsx (P3-11). */
export default function ProgressForm({ content, file, handleStudentSubmit, setContent, setFile, setTitle, submitting, title }) {
  return (
    <form onSubmit={handleStudentSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="progressform-input-7" className="text-[15px] font-semibold text-on-surface">Tên việc</label>
        <input id="progressform-input-7"
          className="w-full px-4 py-3 bg-card border border-outline-variant focus:border-primary focus:ring-0 rounded-xl text-[15px] transition-all duration-300 outline-none"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: Vẽ ERD cho phân hệ đặt lịch" data-autofocus
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="progressform-textarea-16" className="text-[15px] font-semibold text-on-surface">Mô tả</label>
        <textarea id="progressform-textarea-16"
          className="w-full px-4 py-3 bg-card border border-outline-variant focus:border-primary focus:ring-0 rounded-xl text-[15px] transition-all duration-300 outline-none min-h-[120px]"
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Mô tả công việc đã hoàn thành, các khó khăn gặp phải..."
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="progressform-input-27" className="text-[15px] font-semibold text-on-surface">Tệp đính kèm</label>
        <div className="relative group">
          <input id="progressform-input-27"
            type="file"
            className="absolute inset-0 opacity-0 cursor-pointer z-10"
            onChange={(e) => setFile(e.target.files[0])}
          />
          <div className="w-full px-4 py-4 border-2 border-dashed border-outline-variant/30 group-hover:border-primary/50 group-hover:bg-primary/[0.02] rounded-xl flex items-center justify-center gap-3 transition-all">
            <span className="material-symbols-outlined text-outline group-hover:text-primary">upload_file</span>
            <span className="text-[13px] font-semibold text-outline group-hover:text-primary truncate">
              {file ? file.name : "Tải tệp đính kèm"}
            </span>
          </div>
        </div>
      </div>
      <button
        className="w-full min-h-11 bg-primary text-on-primary rounded-xl font-semibold text-[15px] hover:brightness-110 disabled:opacity-50"
        type="submit"
        disabled={submitting}
      >
        {submitting ? "Đang lưu..." : "Thêm việc"}
      </button>
    </form>
  );
}

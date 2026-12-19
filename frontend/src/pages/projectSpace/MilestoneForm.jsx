import { useState } from "react";
import { rubricPayload, rubricTotal, toLocalInput } from "./milestoneUtils";

const input = "w-full px-4 py-3 bg-surface-container-low rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary/30";
const label = "block text-[13px] font-semibold   text-outline mb-1.5";

const emptyRow = () => ({ title: "", maxScore: "", description: "" });

/** Tạo / sửa một mốc: tên, hạn chót, trọng số (%), mô tả và tiêu chí chấm (P5-B3, tổng 10 điểm). */
export default function MilestoneForm({ initial, onSubmit, onCancel, busy }) {
    const [form, setForm] = useState({
        title: initial?.title || "",
        deadline: toLocalInput(initial?.deadline),
        weight: initial?.weight ?? "",
        description: initial?.description || "",
    });
    const [rows, setRows] = useState(() => (initial?.criteria || []).map((c) => ({ title: c.title, maxScore: String(c.maxScore), description: c.description || "" })));
    const [error, setError] = useState("");
    const setRow = (i, k) => (e) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: e.target.value } : r)));
    const total = rubricTotal(rows);
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
    const submit = (e) => {
        e.preventDefault();
        const rubric = rubricPayload(rows);
        if (rubric.error) {
            setError(rubric.error);
            return;
        }
        setError("");
        onSubmit({
            criteria: rubric.criteria,
            title: form.title,
            deadline: form.deadline || null,
            weight: form.weight === "" ? null : Number(form.weight),
            description: form.description,
        });
    };
    return (
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-12 items-end bg-surface-container-low/50 p-5 rounded-2xl" aria-label={initial ? "Sửa mốc" : "Thêm mốc"}>
            <div className="md:col-span-4">
                <label htmlFor="ms-title" className={label}>Tên mốc</label>
                <input id="ms-title" required value={form.title} onChange={set("title")} placeholder="VD: Nộp đề cương" className={input} />
            </div>
            <div className="md:col-span-3">
                <label htmlFor="ms-deadline" className={label}>Hạn chót</label>
                <input id="ms-deadline" required type="datetime-local" value={form.deadline} onChange={set("deadline")} className={input} />
            </div>
            <div className="md:col-span-2">
                <label htmlFor="ms-weight" className={label}>Trọng số (%)</label>
                <input id="ms-weight" type="number" min="0" max="100" value={form.weight} onChange={set("weight")} placeholder="Không tính điểm" className={input} />
            </div>
            <div className="md:col-span-3 flex gap-2">
                <button type="submit" disabled={busy} className="flex-1 px-5 py-3 rounded-xl bg-primary text-on-primary text-[13px] font-semibold shadow-lg shadow-primary/20 disabled:opacity-50">
                    {initial ? "Lưu" : "Thêm mốc"}
                </button>
                {onCancel && <button type="button" onClick={onCancel} className="px-4 py-3 rounded-xl bg-surface-container text-[13px] font-semibold ">Hủy</button>}
            </div>
            <div className="md:col-span-12">
                <label htmlFor="ms-desc" className={label}>Yêu cầu nộp (mô tả)</label>
                <textarea id="ms-desc" rows={2} value={form.description} onChange={set("description")} placeholder="Nội dung, định dạng file cần nộp…" className={input} />
            </div>
            <fieldset className="md:col-span-12 space-y-3">
                <legend className="text-[15px] font-semibold text-on-surface">Tiêu chí chấm (không bắt buộc)</legend>
                <p className="text-[13px] text-on-surface-variant">Sinh viên thấy tiêu chí trước khi nộp. Tổng điểm tối đa các tiêu chí là 10; khi chấm, điểm mốc là tổng điểm từng tiêu chí.</p>
                {rows.map((r, i) => (
                    <div key={i} className="grid gap-2 sm:grid-cols-12 items-end">
                        <div className="sm:col-span-4">
                            <label htmlFor={`crit-title-${i}`} className={label}>Tiêu chí {i + 1}</label>
                            <input id={`crit-title-${i}`} value={r.title} onChange={setRow(i, "title")} maxLength={200} placeholder="VD: Nội dung đầy đủ" className={input} />
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor={`crit-max-${i}`} className={label}>Điểm tối đa</label>
                            <input id={`crit-max-${i}`} inputMode="decimal" value={r.maxScore} onChange={setRow(i, "maxScore")} placeholder="VD: 4" className={input} />
                        </div>
                        <div className="sm:col-span-5">
                            <label htmlFor={`crit-desc-${i}`} className={label}>Mô tả</label>
                            <input id={`crit-desc-${i}`} value={r.description} onChange={setRow(i, "description")} maxLength={1000} placeholder="Thế nào là đạt điểm tối đa" className={input} />
                        </div>
                        <div className="sm:col-span-1">
                            <button type="button" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} aria-label={`Bỏ tiêu chí ${i + 1}`}
                                className="min-h-11 w-full rounded-xl border border-outline-variant text-[13px] font-semibold hover:bg-surface-container">Bỏ</button>
                        </div>
                    </div>
                ))}
                <div className="flex flex-wrap items-center gap-3">
                    {rows.length < 10 && (
                        <button type="button" onClick={() => setRows((rs) => [...rs, emptyRow()])}
                            className="min-h-11 rounded-xl border border-outline-variant px-4 text-[13px] font-semibold hover:bg-surface-container">Thêm tiêu chí</button>
                    )}
                    {rows.some((r) => r.title.trim()) && (
                        <span className={`text-[15px] font-semibold ${Math.abs(total - 10) < 0.001 ? "text-success" : "text-warning"}`}>
                            Tổng {String(total).replace(".", ",")}/10 điểm
                        </span>
                    )}
                </div>
                {error && <p className="text-[15px] text-error" role="alert">{error}</p>}
            </fieldset>
        </form>
    );
}

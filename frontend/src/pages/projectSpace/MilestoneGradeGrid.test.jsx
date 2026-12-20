import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import MilestoneGradeGrid, { cellState, nextPending } from "./MilestoneGradeGrid";

const board = {
  canGrade: true,
  milestones: [
    { id: 10, title: "Đề cương", deadline: "2026-01-01T00:00:00", weight: 40 },
    { id: 11, title: "Giữa kỳ", deadline: "2099-01-01T00:00:00", weight: 60 },
  ],
  students: [
    { studentId: 1, fullName: "Trần Minh Khang", studentCode: "SV1", weightedScore: 8.5, complete: false,
      cells: [{ milestoneId: 10, submittedAt: "2025-12-30T00:00:00", score: 8.5 }, { milestoneId: 11, submittedAt: "2026-02-01T00:00:00", score: null }] },
    { studentId: 2, fullName: "Nguyễn Thảo Vy", studentCode: "SV2", weightedScore: null, complete: false,
      cells: [{ milestoneId: 10, submittedAt: "2025-12-31T00:00:00", late: true, score: null }, { milestoneId: 11, submittedAt: null, score: null }] },
  ],
};

describe("Chấm điểm theo mốc (P5-A5)", () => {
  it("cellState và nextPending", () => {
    expect(cellState(board.students[0].cells[0], board.milestones[0]).label).toBe("Đã chấm");
    expect(cellState(board.students[1].cells[0], board.milestones[0]).label).toBe("Nộp trễ, chờ chấm");
    expect(nextPending(board)).toEqual({ studentId: 1, milestoneId: 11 });
    expect(nextPending(board, { studentId: 1, milestoneId: 11 })).toEqual({ studentId: 2, milestoneId: 10 });
  });

  it("mở sẵn bài chờ chấm đầu tiên; điểm nhanh + Lưu và sang bài tiếp nhảy tới bài kế", async () => {
    const onGrade = vi.fn(async () => true);
    render(<MilestoneGradeGrid board={board} onGrade={onGrade} onEdit={() => {}} onDelete={() => {}} busy={false} />);
    expect(screen.getByText("2 bài đã nộp đang chờ chấm")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Trần Minh Khang" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "9" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Lưu và sang bài tiếp" })));
    expect(onGrade).toHaveBeenCalledWith({ milestoneId: 11, studentId: 1, score: 9, feedback: "" });
    expect(screen.getByRole("heading", { name: "Nguyễn Thảo Vy" })).toBeInTheDocument();
  });

  it("điểm ngoài 0–10 bị chặn trước khi gửi", async () => {
    const onGrade = vi.fn(async () => true);
    render(<MilestoneGradeGrid board={board} onGrade={onGrade} onEdit={() => {}} onDelete={() => {}} busy={false} />);
    fireEvent.change(screen.getByLabelText("Điểm, thang 10"), { target: { value: "12" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Lưu điểm" })));
    expect(onGrade).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Nhập điểm từ 0 đến 10.");
  });

  it("mốc có tiêu chí: chấm từng tiêu chí, điểm mốc là tổng (P5-B3)", async () => {
    const onGrade = vi.fn(async () => true);
    const withRubric = {
      ...board,
      milestones: [board.milestones[0], { ...board.milestones[1], criteria: [{ title: "Nội dung", maxScore: 6 }, { title: "Trình bày", maxScore: 4 }] }],
    };
    render(<MilestoneGradeGrid board={withRubric} onGrade={onGrade} onEdit={() => {}} onDelete={() => {}} busy={false} />);
    expect(screen.queryByRole("group", { name: "Điểm nhanh" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Điểm Nội dung"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Điểm Trình bày"), { target: { value: "3,5" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Lưu điểm" })));
    expect(onGrade).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent('"Nội dung" phải từ 0 đến 6');
    fireEvent.change(screen.getByLabelText("Điểm Nội dung"), { target: { value: "5" } });
    expect(screen.getByText("Điểm mốc").nextSibling).toHaveTextContent("8,5");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Lưu điểm" })));
    expect(onGrade).toHaveBeenCalledWith({ milestoneId: 11, studentId: 1, score: 8.5, feedback: "", criteriaScores: [5, 3.5] });
  });
});

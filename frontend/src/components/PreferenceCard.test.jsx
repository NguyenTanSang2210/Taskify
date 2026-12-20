import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { preferenceApi, preferencePayload } from "../api/preferenceApi";
import PreferenceCard from "./PreferenceCard";

vi.mock("../api/preferenceApi", async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, preferenceApi: { mine: vi.fn(), submit: vi.fn(async () => ({})) } };
});

describe("Nguyện vọng đề tài (P5-B5)", () => {
  it("chọn theo thứ tự, không chọn trùng, gửi đúng thứ tự", async () => {
    preferenceApi.mine.mockResolvedValue([{ workspaceId: 2, workspaceName: "Đồ án 2027", teamMode: false, applicantSize: 1, canSubmit: true,
      preferences: [], submittedAt: null, assignedTopicTitle: null,
      options: [{ topicId: 10, title: "Đặt lịch", lecturerName: "Cô Lan", capacity: 2 }, { topicId: 11, title: "Thư viện", capacity: 1 }] }]);
    render(<PreferenceCard />);
    expect(await screen.findByText("Chưa nộp")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Nguyện vọng 1"), { target: { value: "11" } });
    fireEvent.change(screen.getByLabelText("Nguyện vọng 2 (không bắt buộc)"), { target: { value: "10" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Nộp nguyện vọng" })));
    expect(preferenceApi.submit).toHaveBeenCalledWith(2, [11, 10]);
  });

  it("đã được xếp thì chỉ hiện đề tài", async () => {
    preferenceApi.mine.mockResolvedValue([{ workspaceId: 2, workspaceName: "Đồ án 2027", teamMode: false, applicantSize: 1, canSubmit: false,
      blockedReason: "Bạn đã có đề tài trong đợt này.", preferences: [{ rank: 1, topicId: 10, title: "Đặt lịch" }], submittedAt: "2026-12-19T10:00:00",
      assignedTopicTitle: "Đặt lịch", options: [] }]);
    render(<PreferenceCard />);
    expect(await screen.findByText("Đã được xếp")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /nguyện vọng/ })).toBeNull();
  });

  it("kiểm tra lựa chọn trước khi gửi", () => {
    expect(preferencePayload(["", "", ""]).error).toMatch("nguyện vọng 1");
    expect(preferencePayload(["3", "3", ""]).error).toMatch("một lần");
    expect(preferencePayload(["3", "", "5"])).toEqual({ topicIds: [3, 5] });
  });
});

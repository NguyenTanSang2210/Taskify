import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { progressApi } from "../api/progressApi";
import StudentProgressPage from "./StudentProgressPage";

vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: { id: 4, fullName: "Sinh viên Demo" } }) }));
vi.mock("../ws/stomp", () => ({ connectAndSubscribe: () => ({ deactivate: () => {} }) }));
vi.mock("../api/fileApi", () => ({ fileApi: { upload: vi.fn() } }));
vi.mock("../api/registrationApi", () => ({ registrationApi: { getMine: vi.fn(async () => [{ approved: true, topic: { id: 1 } }]) } }));
vi.mock("../api/progressApi", () => ({
  progressApi: {
    listByStudent: vi.fn(async () => [
      { id: 1, title: "Cài CI", status: "TODO", deadline: "2020-01-01T00:00:00", createdAt: "2019-12-01T00:00:00" },
      { id: 2, title: "Vẽ ERD", status: "IN_PROGRESS", createdAt: "2019-12-01T00:00:00", lecturerComment: "Thêm bảng lịch sử" },
      { id: 3, title: "Khảo sát", status: "DONE", createdAt: "2019-12-01T00:00:00" },
    ]),
    updateStatus: vi.fn(async () => ({})),
    create: vi.fn(),
  },
}));

const renderPage = () => render(<MemoryRouter><StudentProgressPage /></MemoryRouter>);

describe("Bảng tiến độ (P5-A4)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chuyển việc sang cột sau bằng nút, không cần kéo thả", async () => {
    renderPage();
    const btn = await screen.findByRole("button", { name: 'Chuyển "Cài CI" sang Đang thực hiện' });
    fireEvent.click(btn);
    expect(progressApi.updateStatus).toHaveBeenCalledWith(1, "IN_PROGRESS");
    expect(await screen.findByRole("region", { name: "Đang thực hiện, 2 việc" })).toBeInTheDocument();
  });

  it("lọc Quá hạn và Có nhận xét; bấm thẻ mở chi tiết kèm nhận xét", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: /Quá hạn 1/ }));
    expect(screen.getByText("Cài CI")).toBeInTheDocument();
    expect(screen.queryByText("Vẽ ERD")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Có nhận xét 1/ }));
    fireEvent.click(screen.getByRole("button", { name: /Vẽ ERD/, pressed: false }));
    const detail = screen.getByRole("article", { name: "Chi tiết: Vẽ ERD" });
    expect(within(detail).getByText("Thêm bảng lịch sử")).toBeInTheDocument();
  });

  it("nút Thêm việc mở hộp thoại có ô Tên việc", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Thêm việc" }));
    expect(screen.getByRole("dialog", { name: "Thêm việc" })).toBeInTheDocument();
    expect(screen.getByLabelText("Tên việc")).toHaveFocus();
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Button from "./Button";
import StatusChip, { STATUS_TONE } from "./StatusChip";
import { SkeletonBlock } from "./Skeleton";

describe("thành phần dùng chung (P5-A1)", () => {
  it("Button đang chạy thì bị khóa, giữ nhãn và báo aria-busy", () => {
    const onClick = vi.fn();
    render(<Button variant="primary" loading onClick={onClick}>Lưu điểm</Button>);
    const btn = screen.getByRole("button", { name: "Lưu điểm" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("Button mặc định là type=button để không gửi form ngoài ý muốn", () => {
    render(<Button>Hủy</Button>);
    expect(screen.getByRole("button", { name: "Hủy" })).toHaveAttribute("type", "button");
  });

  it("StatusChip luôn có chữ, tông màu lấy từ bảng chung", () => {
    render(<StatusChip tone={STATUS_TONE.PENDING}>Chờ duyệt</StatusChip>);
    expect(screen.getByText("Chờ duyệt")).toHaveClass("bg-warning-container");
    expect(STATUS_TONE.REJECTED).toBe("danger");
  });

  it("SkeletonBlock có nhãn cho trình đọc màn hình", () => {
    render(<SkeletonBlock label="Đang tải đề tài" />);
    expect(screen.getByRole("status", { name: "Đang tải đề tài" })).toBeInTheDocument();
  });
});

import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { confirmAction } from "../confirm";
import ConfirmHost from "./ConfirmHost";

describe("ConfirmHost (P5-A6)", () => {
  it("bấm nút xác nhận trả về true và đóng hộp thoại", async () => {
    render(<ConfirmHost />);
    let result;
    await act(async () => {
      confirmAction({ title: "Xóa mốc?", message: "Không thể hoàn tác.", confirmLabel: "Xóa mốc", danger: true }).then((r) => { result = r; });
    });
    expect(screen.getByRole("dialog", { name: "Xóa mốc?" })).toBeInTheDocument();
    expect(screen.getByText("Không thể hoàn tác.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xóa mốc" })).toHaveFocus();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Xóa mốc" })));
    expect(result).toBe(true);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Hủy hoặc Esc trả về false", async () => {
    render(<ConfirmHost />);
    let first;
    await act(async () => { confirmAction({ title: "Đóng đề tài?" }).then((r) => { first = r; }); });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Hủy" })));
    expect(first).toBe(false);

    let second;
    await act(async () => { confirmAction({ title: "Đổi vai trò?" }).then((r) => { second = r; }); });
    await act(async () => fireEvent.keyDown(document, { key: "Escape" }));
    expect(second).toBe(false);
  });

  it("yêu cầu thứ hai khi đang mở hộp thoại bị từ chối", async () => {
    render(<ConfirmHost />);
    let second;
    await act(async () => {
      confirmAction({ title: "Một" });
      confirmAction({ title: "Hai" }).then((r) => { second = r; });
    });
    expect(second).toBe(false);
    expect(screen.getByRole("dialog", { name: "Một" })).toBeInTheDocument();
  });
});

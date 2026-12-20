import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ActivateStep from "../pages/login/ActivateStep";
import PasswordInput from "./PasswordInput";

describe("Ô mật khẩu", () => {
  it("nút con mắt hiện rồi ẩn mật khẩu", () => {
    render(<><label htmlFor="pw">Mật khẩu</label><PasswordInput id="pw" value="Bimat2026" onChange={() => {}} /></>);
    const input = screen.getByLabelText("Mật khẩu");
    expect(input).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(input).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Ẩn mật khẩu" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("kích hoạt: nhập lại không khớp thì báo ngay và khóa nút", () => {
    const props = { activationCode: "123456", backToLogin: vi.fn(), loading: false, newPassword: "MatKhau2026", setActivationCode: vi.fn(),
      setConfirmPassword: vi.fn(), setNewPassword: vi.fn(), setUsername: vi.fn(), username: "sv01" };
    const { rerender } = render(<ActivateStep {...props} confirmPassword="MatKhau2027" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Mật khẩu nhập lại chưa khớp với mật khẩu mới.");
    expect(screen.getByRole("button", { name: "Kích hoạt" })).toBeDisabled();
    rerender(<ActivateStep {...props} confirmPassword="MatKhau2026" />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kích hoạt" })).toBeEnabled();
  });
});

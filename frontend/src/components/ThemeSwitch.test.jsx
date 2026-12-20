import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ThemeSwitch, { ThemeCycleButton } from "./ThemeSwitch";

describe("ThemeSwitch (P5-A7)", () => {
  it("chọn Tối trong Hồ sơ thì nút trên thanh trên cập nhật theo", async () => {
    render(<><ThemeCycleButton userId={1} /><ThemeSwitch userId={1} /></>);
    expect(screen.getByRole("radio", { name: /Theo máy/ })).toHaveAttribute("aria-checked", "true");
    await act(async () => fireEvent.click(screen.getByRole("radio", { name: /Tối/ })));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.getByRole("button", { name: /Giao diện: Tối/ })).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Giao diện: Tối/ })));
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(screen.getByRole("radio", { name: /Theo máy/ })).toHaveAttribute("aria-checked", "true");
  });
});

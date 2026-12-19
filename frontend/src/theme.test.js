import { describe, expect, it } from "vitest";
import { applyTheme, nextTheme, readTheme, saveTheme } from "./theme";

describe("chế độ giao diện (P5-A7)", () => {
  it("mặc định theo máy, lưu theo tài khoản và nhớ lựa chọn gần nhất", () => {
    expect(readTheme(7)).toBe("system");
    saveTheme(7, "dark");
    expect(readTheme(7)).toBe("dark");
    expect(readTheme(undefined)).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    saveTheme(8, "light");
    expect(readTheme(7)).toBe("dark");
    expect(readTheme(8)).toBe("light");
  });

  it("theo máy thì bỏ data-theme; vòng chuyển theo máy → sáng → tối", () => {
    applyTheme("system");
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(nextTheme("system")).toBe("light");
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("system");
  });

  it("giá trị lạ trong localStorage bị bỏ qua", () => {
    localStorage.setItem("taskify.theme.9", "neon");
    localStorage.removeItem("taskify.theme.last");
    expect(readTheme(9)).toBe("system");
  });
});

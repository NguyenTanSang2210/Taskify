import { afterEach, describe, expect, it } from "vitest";
import { isSafeReturnPath, rememberReturnTo, takeReturnTo } from "./returnTo";

describe("returnTo", () => {
  afterEach(() => sessionStorage.clear());

  it("nhớ và trả lại trang nội bộ một lần", () => {
    rememberReturnTo("/dossier/12?tab=scores");
    expect(takeReturnTo()).toBe("/dossier/12?tab=scores");
    expect(takeReturnTo()).toBeNull();
  });

  it("không nhận địa chỉ ra ngoài hoặc trang đăng nhập", () => {
    for (const p of ["//evil.example", "/\\evil.example", "https://evil.example", "/login", "/login/sso?code=x", "/", "", null]) {
      expect(isSafeReturnPath(p)).toBe(false);
    }
    rememberReturnTo("//evil.example");
    expect(takeReturnTo()).toBeNull();
  });

  it("bỏ qua giá trị bị sửa tay trong sessionStorage", () => {
    sessionStorage.setItem("taskify.returnTo", "//evil.example");
    expect(takeReturnTo()).toBeNull();
  });
});

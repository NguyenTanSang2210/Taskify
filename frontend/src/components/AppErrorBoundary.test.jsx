import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppErrorBoundary, { isChunkLoadError } from "./AppErrorBoundary";

function Boom({ error }) {
  throw error;
}

describe("AppErrorBoundary", () => {
  afterEach(() => vi.restoreAllMocks());

  it("lỗi khi vẽ trang → hiện thông báo thay vì trang trắng", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<AppErrorBoundary resetKey="/a"><Boom error={new Error("x is undefined")} /></AppErrorBoundary>);
    expect(screen.getByRole("alert")).toHaveTextContent("Trang này gặp lỗi khi hiển thị");
    expect(screen.getByRole("button", { name: /Tải lại trang/ })).toBeInTheDocument();
  });

  it("đổi trang (resetKey) thì vẽ lại nội dung mới", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<AppErrorBoundary resetKey="/a"><Boom error={new Error("x")} /></AppErrorBoundary>);
    rerender(<AppErrorBoundary resetKey="/b"><p>Trang B</p></AppErrorBoundary>);
    expect(screen.getByText("Trang B")).toBeInTheDocument();
  });

  it("nhận ra lỗi tải tệp trang sau khi cập nhật bản mới", () => {
    expect(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: /assets/A-1.js"))).toBe(true);
    expect(isChunkLoadError(new Error("Importing a module script failed."))).toBe(true);
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
  });
});

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useDebouncedValue from "./useDebouncedValue";

describe("useDebouncedValue (P5-A6)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("chỉ đổi giá trị sau khi ngừng gõ đủ thời gian", () => {
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 300), { initialProps: { v: "" } });
    rerender({ v: "a" });
    rerender({ v: "ap" });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe("");
    rerender({ v: "api" });
    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe("");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("api");
  });
});

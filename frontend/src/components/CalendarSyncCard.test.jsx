import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { calendarFeedApi, feedUrl } from "../api/calendarApi";
import CalendarSyncCard from "./CalendarSyncCard";

vi.mock("../api/calendarApi", async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, calendarFeedApi: { status: vi.fn(async () => ({ enabled: false })), create: vi.fn(async () => ({ enabled: true, path: "/api/calendar/feed/abc.ics" })), revoke: vi.fn() } };
});

describe("Đồng bộ lịch (P5-C2)", () => {
  it("tạo đường dẫn rồi hiện đường dẫn đầy đủ một lần", async () => {
    render(<CalendarSyncCard />);
    await act(async () => fireEvent.click(await screen.findByRole("button", { name: "Tạo đường dẫn lịch" })));
    expect(calendarFeedApi.create).toHaveBeenCalled();
    expect(screen.getByLabelText("Đường dẫn lịch của bạn, chỉ hiện một lần")).toHaveValue(window.location.origin + "/api/calendar/feed/abc.ics");
    expect(screen.getByRole("button", { name: "Tắt đồng bộ" })).toBeInTheDocument();
  });

  it("ghép đường dẫn với tên miền của web", () => {
    expect(feedUrl("/api/calendar/feed/x.ics", "https://taskifyvn.id.vn")).toBe("https://taskifyvn.id.vn/api/calendar/feed/x.ics");
    expect(feedUrl(null)).toBe("");
  });
});

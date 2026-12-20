import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { pushApi, vapidKeyBytes } from "../api/pushApi";
import { watchInstallPrompt } from "../pwa";
import DeviceNotificationsCard from "./DeviceNotificationsCard";

vi.mock("../api/pushApi", async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, pushApi: { config: vi.fn(), subscribe: vi.fn(), unsubscribe: vi.fn() } };
});

describe("Thông báo trên thiết bị (P5-C1)", () => {
  it("máy chủ chưa bật thông báo đẩy và không cài được thì không hiện gì", async () => {
    pushApi.config.mockResolvedValueOnce({ enabled: false });
    const { container } = render(<DeviceNotificationsCard />);
    await act(async () => {});
    expect(container).toBeEmptyDOMElement();
  });

  it("trình duyệt không hỗ trợ thì nói rõ thay vì hiện nút bật", async () => {
    pushApi.config.mockResolvedValueOnce({ enabled: true, publicKey: "BP4z", devices: 2 });
    render(<DeviceNotificationsCard />);
    expect(await screen.findByText("Trình duyệt này chưa hỗ trợ thông báo đẩy.")).toBeInTheDocument();
    expect(screen.getByText("Đang bật trên 2 thiết bị.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Bật thông báo" })).not.toBeInTheDocument();
  });

  it("hiện nút cài ứng dụng khi trình duyệt mời cài", async () => {
    const target = new EventTarget();
    watchInstallPrompt(target);
    pushApi.config.mockResolvedValueOnce({ enabled: false });
    render(<DeviceNotificationsCard />);
    await act(async () => {
      const e = new Event("beforeinstallprompt", { cancelable: true });
      e.prompt = vi.fn(async () => {});
      e.userChoice = Promise.resolve({ outcome: "accepted" });
      target.dispatchEvent(e);
    });
    expect(screen.getByRole("button", { name: /Cài ứng dụng/ })).toBeInTheDocument();
  });

  it("đổi khóa VAPID base64url thành 65 byte", () => {
    const key = "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8";
    const bytes = vapidKeyBytes(key);
    expect(bytes).toHaveLength(65);
    expect(bytes[0]).toBe(4);
  });
});

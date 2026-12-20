import { describe, expect, it } from "vitest";
import { givenName } from "./personName";

describe("Tên gọi trong lời chào", () => {
  it("lấy chữ cuối của họ tên người", () => {
    expect(givenName("Trần Minh Khang")).toBe("Khang");
    expect(givenName("Nguyễn Tấn Sang")).toBe("Sang");
  });
  it("không gọi tên khi tên là chức danh hay để trống", () => {
    expect(givenName("Quản trị viên")).toBeNull();
    expect(givenName("Admin")).toBeNull();
    expect(givenName("Phòng Đào tạo")).toBeNull();
    expect(givenName("  ")).toBeNull();
  });
});

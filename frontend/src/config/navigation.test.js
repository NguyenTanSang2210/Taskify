import { describe, expect, it } from "vitest";
import { ROLE_SECTIONS } from "./navigation";

const paths = (role) => ROLE_SECTIONS[role].items.map((i) => i.to);

describe("menu theo vai trò (P5-A2)", () => {
  it("sinh viên có lối vào trang Tiến độ và danh sách đề tài ở /topics", () => {
    expect(paths("STUDENT")).toEqual(expect.arrayContaining(["/progress", "/topics", "/project-space"]));
    expect(paths("STUDENT")).not.toContain("/");
  });

  it("giảng viên có lối vào trang Nhận xét tiến độ", () => {
    expect(paths("LECTURER")).toContain("/lecturer-progress");
  });

  it("nhãn menu viết thường, không trùng nhau trong một vai trò", () => {
    for (const role of Object.keys(ROLE_SECTIONS)) {
      const labels = ROLE_SECTIONS[role].items.map((i) => i.label);
      expect(new Set(labels).size).toBe(labels.length);
      labels.forEach((l) => expect(l).not.toBe(l.toUpperCase()));
    }
  });
});

import { describe, expect, it } from "vitest";
import { criteriaTotal, milestoneStage, nextMilestoneIndex, rubricPayload, rubricTotal, submissionState, toLocalInput } from "./milestoneUtils";

const now = new Date("2026-10-20T12:00:00");

describe("submissionState", () => {
    it("phân biệt đúng hạn, nộp trễ, chưa nộp và quá hạn chưa nộp", () => {
        expect(submissionState({ submittedAt: "2026-10-10T09:00:00", late: false }, { deadline: "2026-10-11T00:00:00" }, now).label).toBe("Đúng hạn");
        expect(submissionState({ submittedAt: "2026-10-12T09:00:00", late: true }, { deadline: "2026-10-11T00:00:00" }, now).label).toBe("Nộp trễ");
        expect(submissionState({ submittedAt: null }, { deadline: "2026-10-25T00:00:00" }, now).label).toBe("Chưa nộp");
        expect(submissionState({ submittedAt: null }, { deadline: "2026-10-11T00:00:00" }, now).label).toBe("Quá hạn, chưa nộp");
    });
});

describe("toLocalInput", () => {
    it("cắt ISO về dạng datetime-local", () => {
        expect(toLocalInput("2026-11-02T10:30:00")).toBe("2026-11-02T10:30");
        expect(toLocalInput(null)).toBe("");
    });
});

describe("milestoneStage + nextMilestoneIndex (P5-A3)", () => {
    const ms = [
        { id: 1, deadline: "2026-10-05T00:00:00" },
        { id: 2, deadline: "2026-10-24T00:00:00" },
        { id: 3, deadline: "2026-12-01T00:00:00" },
    ];
    it("đã chấm, đã nộp, sắp tới hạn, quá hạn, còn xa", () => {
        expect(milestoneStage({ score: 8.5 }, ms[0], now)).toMatchObject({ key: "graded", label: "8,5 điểm" });
        expect(milestoneStage({ submittedAt: "2026-10-04T00:00:00" }, ms[0], now).key).toBe("submitted");
        expect(milestoneStage({}, ms[0], now)).toMatchObject({ key: "overdue", tone: "danger" });
        expect(milestoneStage({}, ms[1], now)).toMatchObject({ key: "soon", label: "Còn 4 ngày" });
        expect(milestoneStage({}, ms[2], now).key).toBe("upcoming");
    });
    it("mốc tiếp theo là mốc chưa nộp có hạn sớm nhất", () => {
        expect(nextMilestoneIndex(ms, [{ score: 8 }, {}, {}])).toBe(1);
        expect(nextMilestoneIndex(ms, [{}, {}, {}])).toBe(0);
        expect(nextMilestoneIndex(ms, [{ score: 8 }, { submittedAt: "x" }, { score: 9 }])).toBeNull();
    });
});


describe("tiêu chí chấm (P5-B3)", () => {
  const rows = [{ title: "Nội dung", maxScore: "6", description: "" }, { title: "Trình bày", maxScore: "3,5", description: " Rõ ràng " }];

  it("tổng điểm tối đa phải là 10, dòng chưa có tên bị bỏ qua", () => {
    expect(rubricTotal(rows)).toBe(9.5);
    expect(rubricPayload(rows).error).toMatch("đang là 9,5");
    const ok = [...rows.slice(0, 1), { ...rows[1], maxScore: "4" }, { title: "  ", maxScore: "5", description: "" }];
    expect(rubricPayload(ok).criteria).toEqual([
      { title: "Nội dung", maxScore: 6, description: null },
      { title: "Trình bày", maxScore: 4, description: "Rõ ràng" },
    ]);
    expect(rubricPayload([]).criteria).toEqual([]);
  });

  it("điểm mốc là tổng điểm tiêu chí, chặn điểm vượt mức", () => {
    const c = [{ title: "Nội dung", maxScore: 6 }, { title: "Trình bày", maxScore: 4 }];
    expect(criteriaTotal(c, ["5,5", "3"])).toEqual({ total: 8.5, scores: [5.5, 3] });
    expect(criteriaTotal(c, ["7", "3"]).error).toMatch('"Nội dung" phải từ 0 đến 6');
    expect(criteriaTotal(c, ["5"]).error).toMatch("Trình bày");
  });
});

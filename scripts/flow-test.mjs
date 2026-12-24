#!/usr/bin/env node
/**
 * Taskify — kiểm thử luồng nghiệp vụ đầy đủ của một đợt đồ án theo nhóm + nguyện vọng, qua API thật.
 * Bổ sung cho smoke-test.mjs (luồng cá nhân cũ): nhóm sinh viên, nguyện vọng + xếp tự động, mốc có tiêu chí chấm,
 * điểm tổng hợp theo trọng số, hội đồng bảo vệ + phản biện, biên bản, lịch bảo vệ, hồ sơ đồ án, lịch iCal, đóng đợt.
 *
 * Chạy khi stack dev đang chạy (profile dev + dữ liệu demo):
 *   node scripts/flow-test.mjs
 * Biến môi trường: API_URL (mặc định http://localhost:8081/api), DB_CONTAINER (mặc định taskify-db, để đọc OTP).
 * Mỗi lần chạy tạo dữ liệu mới (tên có hậu tố RUN), không đụng dữ liệu có sẵn. Exit code 1 nếu có bước lỗi.
 */
import { API, assert, call, createRunner, expectStatus, latestOtp, login } from "./lib/api-client.mjs";

const RUN = Date.now().toString().slice(-6);
const PASS = `Flow${RUN}Aa9!`;
const runner = createRunner();
const { step } = runner;
const ctx = {};

const inDays = (d, hour = 9) => {
  const t = new Date(Date.now() + d * 86400000);
  t.setHours(hour, 0, 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${pad(t.getHours())}:00:00`;
};

/** Admin tạo tài khoản (không đặt mật khẩu → kích hoạt bằng mã như người dùng thật) rồi đăng nhập. */
async function createAndLogin(username, fullName, role, extra = {}) {
  const roleId = ctx.roles.find((r) => r.name === role).id;
  expectStatus(await call("POST", "/users", {
    token: ctx.admin.token,
    body: { username, email: `${username}@flow.local`, fullName, roleId, departmentId: ctx.cntt.id, ...extra },
  }), 200, `Tạo ${username}`);
  expectStatus(await call("POST", "/auth/activate", {
    body: { identifier: username, code: latestOtp(username, "ACTIVATION"), newPassword: PASS },
  }), 200, `Kích hoạt ${username}`);
  return { ...(await login(username, PASS)), username };
}

/** Gửi cùng một yêu cầu hai lần cùng lúc (bấm đúp): không được lỗi 5xx/409 khó hiểu. Trả về hai phản hồi. */
async function twice(method, path, opts) {
  const rs = await Promise.all([call(method, path, opts), call(method, path, opts)]);
  for (const r of rs) assert(r.status < 500 && r.status !== 409, `Bấm đúp ${method} ${path} → HTTP ${r.status} ${r.data?.message || ""}`);
  return rs;
}

const transition = async (to) =>
  expectStatus(await call("POST", `/workspaces/${ctx.wsId}/transition`, { token: ctx.dept.token, query: { to } }), 200, `Chuyển đợt → ${to}`);

async function main() {
  console.log(`\nTaskify flow test — run #${RUN}\nAPI=${API}\n`);

  const ok0 = await step("0", "Chuẩn bị: admin tạo 3 giảng viên + 3 sinh viên", async () => {
    ctx.admin = await login("admin");
    ctx.dept = await login("deptadmin");
    ctx.lecturer = await login("lecturer");
    ctx.cntt = expectStatus(await call("GET", "/departments", { token: ctx.admin.token }), 200, "Khoa").find((d) => d.code === "CNTT");
    ctx.roles = expectStatus(await call("GET", "/users/roles", { token: ctx.admin.token }), 200, "Vai trò");
    const classes = expectStatus(await call("GET", "/classes", { token: ctx.dept.token, query: { departmentId: ctx.cntt.id } }), 200, "Lớp");
    ctx.k15 = classes.find((c) => c.code === "CNTT-K15");
    assert(ctx.cntt && ctx.k15, "Thiếu khoa CNTT hoặc lớp CNTT-K15 (seed?)");
    ctx.lecs = [];
    for (const k of ["a", "b", "c"]) {
      ctx.lecs.push(await createAndLogin(`gv${k}${RUN}`, `GV ${k.toUpperCase()} ${RUN}`, "LECTURER", { degree: "TS" }));
    }
    ctx.sv = [];
    for (const k of [1, 2, 3]) {
      const code = `F${RUN}${k}`;
      ctx.sv.push({ ...(await createAndLogin(`sv${k}x${RUN}`, `SV ${k} ${RUN}`, "STUDENT", { studentCode: code, academicClassId: ctx.k15.id })), code });
    }
    return `GV ${ctx.lecs.map((l) => l.id).join(", ")}; SV ${ctx.sv.map((s) => s.id).join(", ")}`;
  });
  if (!ok0) return;

  const ok1 = await step("1", "Khoa tạo đợt theo nhóm (tối đa 3) + xếp theo nguyện vọng, gán lớp, phân công GV", async () => {
    const w = expectStatus(await call("POST", "/workspaces", {
      token: ctx.dept.token,
      body: { name: `Flow ${RUN}`, type: "DO_AN", semester: "HK2", teamMode: "TEAM", maxTeamSize: 3, registrationMode: "PREFERENCE" },
    }), 200, "Tạo đợt");
    ctx.wsId = w.id;
    await transition("OPEN_TOPIC");
    expectStatus(await call("POST", "/workspace-classes/assign", { token: ctx.dept.token, body: { workspaceId: ctx.wsId, classId: ctx.k15.id } }), 200, "Gán lớp");
    for (const l of [ctx.lecturer, ...ctx.lecs]) {
      expectStatus(await call("POST", "/assignments/assign", { token: ctx.dept.token, body: { workspaceId: ctx.wsId, lecturerId: l.id, type: "MAIN" } }), 200, "Phân công");
    }
    const ws = expectStatus(await call("GET", `/workspaces/${ctx.wsId}`, { token: ctx.dept.token }), 200, "Đọc đợt");
    assert(String(ws.teamMode).toUpperCase() === "TEAM", `teamMode=${ws.teamMode}`);
    return `đợt #${ctx.wsId} TEAM/PREFERENCE, 4 GV`;
  });
  if (!ok1) return;

  await step("2", "Giảng viên tạo 3 đề tài (sức chứa 2, 3, 1)", async () => {
    const mk = async (lec, title, capacity) => expectStatus(await call("POST", "/topics/create", {
      token: lec.token, query: { lecturerId: lec.id }, body: { title, description: "Đề tài kiểm thử luồng", capacity, workspaceId: ctx.wsId },
    }), 200, `Tạo ${title}`).id;
    ctx.t1 = await mk(ctx.lecs[0], `Hệ thống A ${RUN}`, 2);
    ctx.t2 = await mk(ctx.lecs[0], `Hệ thống B ${RUN}`, 3);
    ctx.t3 = await mk(ctx.lecs[1], `Hệ thống C ${RUN}`, 1);
    const other = await call("PUT", `/topics/${ctx.t3}`, { token: ctx.lecs[0].token, body: { title: "đổi tên trái phép" } });
    assert([403, 404].includes(other.status), `GV khác sửa đề tài → HTTP ${other.status} (mong đợi 403)`);
    return `#${ctx.t1}, #${ctx.t2}, #${ctx.t3}; GV khác sửa đề tài bị chặn (${other.status})`;
  });

  await step("3", "Sinh viên lập nhóm, mời theo mã SV, nhận lời; sinh viên 3 lập nhóm 1 người", async () => {
    const [s1, s2, s3] = ctx.sv;
    const team = expectStatus(await call("POST", "/teams", { token: s1.token, body: { workspaceId: ctx.wsId, name: `Nhóm ${RUN}` } }), 200, "Lập nhóm");
    ctx.teamId = team.id ?? team.team?.id;
    assert(ctx.teamId, `Không đọc được id nhóm: ${JSON.stringify(team).slice(0, 200)}`);
    expectStatus(await call("POST", `/teams/${ctx.teamId}/invitations`, { token: s1.token, body: { studentCode: s2.code } }), 200, "Mời SV2");
    const bad = await call("POST", `/teams/${ctx.teamId}/invitations`, { token: s2.token, body: { studentCode: s3.code } });
    assert(bad.status >= 400, `Thành viên không phải nhóm trưởng mời được người (HTTP ${bad.status})`);
    const mine2 = expectStatus(await call("GET", "/teams/mine", { token: s2.token }), 200, "Lời mời của SV2");
    const inv = mine2.find((w) => w.workspaceId === ctx.wsId)?.invitations?.[0];
    assert(inv, "SV2 không thấy lời mời");
    expectStatus(await call("POST", `/teams/invitations/${inv.id}/accept`, { token: s2.token }), 200, "Nhận lời");
    const mine1 = expectStatus(await call("GET", "/teams/mine", { token: s1.token }), 200, "Nhóm của SV1");
    const members = mine1.find((w) => w.workspaceId === ctx.wsId)?.team?.members?.length;
    assert(members === 2, `Nhóm có ${members} thành viên (mong đợi 2)`);
    const solo = await twice("POST", "/teams", { token: s3.token, body: { workspaceId: ctx.wsId, name: `Một mình ${RUN}` } });
    assert(solo.filter((r) => r.status === 200).length === 1, `SV3 bấm đúp lập nhóm: ${solo.map((r) => r.status)}`);
    return `nhóm #${ctx.teamId}: 2 thành viên; thành viên thường không mời được (${bad.status})`;
  });

  await step("4", "Mở đăng ký: nhóm trưởng nộp nguyện vọng, thành viên bị chặn, tự đăng ký bị chặn", async () => {
    await transition("OPEN_REGISTRATION");
    const [s1, s2, s3] = ctx.sv;
    const direct = await call("POST", "/registration/register", { token: s3.token, query: { studentId: s3.id, topicId: ctx.t3 } });
    assert(direct.status >= 400, `Đợt xếp theo nguyện vọng nhưng tự đăng ký được (HTTP ${direct.status})`);
    const member = await call("PUT", "/preferences", { token: s2.token, body: { workspaceId: ctx.wsId, topicIds: [ctx.t1] } });
    assert(member.status >= 400, `Thành viên nộp nguyện vọng thay nhóm trưởng được (HTTP ${member.status})`);
    const tooBig = await call("PUT", "/preferences", { token: s1.token, body: { workspaceId: ctx.wsId, topicIds: [ctx.t3] } });
    assert(tooBig.status === 400, `Nhóm 2 người chọn đề tài 1 chỗ → HTTP ${tooBig.status} (mong đợi 400)`);
    await twice("PUT", "/preferences", { token: s1.token, body: { workspaceId: ctx.wsId, topicIds: [ctx.t1, ctx.t2] } });
    const mineNv = expectStatus(await call("GET", "/preferences/mine", { token: s1.token }), 200, "NV của nhóm");
    assert(mineNv.find((m) => m.workspaceId === ctx.wsId)?.preferences?.length === 2, "Bấm đúp nộp nguyện vọng làm sai danh sách");
    expectStatus(await call("PUT", "/preferences", { token: s3.token, body: { workspaceId: ctx.wsId, topicIds: [ctx.t1, ctx.t3] } }), 200, "SV3 nộp NV");
    const sum = expectStatus(await call("GET", "/preferences/summary", { token: ctx.dept.token, query: { workspaceId: ctx.wsId } }), 200, "Tổng hợp NV");
    assert(sum.applicants === 2 && sum.waiting === 2, `applicants=${sum.applicants}, waiting=${sum.waiting}`);
    return `2 bên nộp; tự đăng ký ${direct.status}, thành viên ${member.status}, quá sức chứa ${tooBig.status}`;
  });

  await step("5", "Khoa chạy xếp đề tài: nhóm vào NV1, SV3 trượt NV1 nên vào NV2", async () => {
    // bấm "Xếp" hai lần cùng lúc (hai quản trị khoa / bấm đúp) không được xếp trùng
    const both = await Promise.all([1, 2].map(() => call("POST", "/preferences/allocate", { token: ctx.dept.token, query: { workspaceId: ctx.wsId } })));
    both.forEach((x) => expectStatus(x, 200, "Xếp"));
    const assigned = both.reduce((n, x) => n + x.data.assignedStudents, 0);
    assert(assigned === 3 && both.every((x) => x.data.unassigned.length === 0), `Hai lượt xếp đồng thời xếp ${assigned} lượt SV (mong đợi 3): ${JSON.stringify(both.map((x) => x.data))}`);
    const c = expectStatus(await call("GET", `/registration/topic/${ctx.t3}`, { token: ctx.lecs[1].token }), 200, "Đăng ký đề tài C");
    assert(c.length === 1 && c[0].studentId === ctx.sv[2].id && c[0].approved, `Đề tài C: ${JSON.stringify(c).slice(0, 200)}`);
    const regs = expectStatus(await call("GET", `/registration/topic/${ctx.t1}`, { token: ctx.lecs[0].token }), 200, "Đăng ký đề tài A");
    assert(regs.length === 2 && regs.every((x) => x.approved), `Đề tài A: ${regs.length} đăng ký`);
    const again = expectStatus(await call("POST", "/preferences/allocate", { token: ctx.dept.token, query: { workspaceId: ctx.wsId } }), 200, "Xếp lại");
    assert(again.assignedApplicants === 0, `Xếp lại tạo thêm ${again.assignedApplicants} đăng ký`);
    return `nhóm → A, SV3 → C; hai lượt xếp cùng lúc và xếp lại không nhân đôi`;
  });

  await step("6", "Khóa đăng ký → thực hiện; GV tạo mốc có 2 tiêu chí (trọng số 100)", async () => {
    await transition("LOCK_REGISTRATION");
    await transition("IN_PROGRESS");
    const m = expectStatus(await call("POST", "/milestones", {
      token: ctx.lecs[0].token,
      body: {
        topicId: ctx.t1, title: "Báo cáo giữa kỳ", deadline: inDays(7, 23), weight: 100,
        criteria: [{ title: "Phân tích", maxScore: 4 }, { title: "Cài đặt", maxScore: 6 }],
      },
    }), 200, "Tạo mốc");
    ctx.milestoneId = m.id;
    const wrong = await call("POST", "/milestones", { token: ctx.lecs[1].token, body: { topicId: ctx.t1, title: "x", deadline: inDays(3) } });
    assert(wrong.status === 403, `GV không hướng dẫn tạo mốc → HTTP ${wrong.status}`);
    return `mốc #${m.id}; GV khác bị chặn (${wrong.status})`;
  });

  await step("7", "Sinh viên nộp báo cáo cho mốc kèm file", async () => {
    const form = new FormData();
    form.append("file", new Blob([Buffer.from(`Báo cáo ${RUN}`)], { type: "text/plain" }), `bao-cao-${RUN}.txt`);
    const up = expectStatus(await call("POST", "/upload", { token: ctx.sv[0].token, form }), 200, "Tải file");
    const pr = expectStatus(await call("POST", "/progress/create", {
      token: ctx.sv[0].token, query: { studentId: ctx.sv[0].id, topicId: ctx.t1 },
      body: { title: "Giữa kỳ", content: "Đã xong phân tích và một phần cài đặt", fileUrl: up.fileUrl, milestoneId: ctx.milestoneId },
    }), 200, "Nộp báo cáo");
    const outsider = await call("GET", `/progress/topic/${ctx.t1}`, { token: ctx.sv[2].token });
    assert([403, 404].includes(outsider.status), `SV đề tài khác xem báo cáo → HTTP ${outsider.status}`);
    return `báo cáo #${pr.id}; SV ngoài đề tài bị chặn (${outsider.status})`;
  });

  await step("8", "GV chấm theo tiêu chí cho từng thành viên; bảng điểm tính điểm tổng hợp", async () => {
    const over = await call("PUT", `/milestones/${ctx.milestoneId}/grades/${ctx.sv[0].id}`, {
      token: ctx.lecs[0].token, body: { score: 9, criteriaScores: [5, 4] },
    });
    assert(over.status === 400, `Điểm tiêu chí vượt tối đa → HTTP ${over.status}`);
    for (const [s, c] of [[ctx.sv[0], [3.5, 5]], [ctx.sv[1], [3, 4.5]]]) {
      const rs = await twice("PUT", `/milestones/${ctx.milestoneId}/grades/${s.id}`, {
        token: ctx.lecs[0].token, body: { score: c[0] + c[1], criteriaScores: c, feedback: "Ổn" },
      });
      rs.forEach((r) => expectStatus(r, 200, `Chấm ${s.username}`));
    }
    const board = expectStatus(await call("GET", "/milestones/board", { token: ctx.lecs[0].token, query: { topicId: ctx.t1 } }), 200, "Bảng điểm");
    const row = board.students.find((r) => r.studentId === ctx.sv[0].id);
    assert(row && Math.abs(row.weightedScore - 8.5) < 0.01, `Điểm tổng hợp SV1 = ${row?.weightedScore} (mong đợi 8,5)`);
    const peek = await call("GET", "/milestones/board", { token: ctx.sv[2].token, query: { topicId: ctx.t1 } });
    assert([403, 404].includes(peek.status), `SV đề tài khác xem bảng điểm → HTTP ${peek.status}`);
    return `SV1 ${row.weightedScore}; vượt tối đa ${over.status}; SV ngoài ${peek.status}`;
  });

  await step("9", "Khoa lập hội đồng 3 GV, xếp đề tài A, phân công phản biện", async () => {
    const c = expectStatus(await call("POST", "/defense/committees", {
      token: ctx.dept.token, body: { workspaceId: ctx.wsId, name: `Hội đồng ${RUN}`, location: "P.301", defenseAt: inDays(14, 8) },
    }), 200, "Tạo hội đồng");
    ctx.committeeId = c.id;
    const bad = await call("PUT", `/defense/committees/${c.id}/members`, {
      token: ctx.dept.token,
      body: { members: [{ lecturerId: ctx.lecs[1].id, role: "CHAIR" }, { lecturerId: ctx.lecs[2].id, role: "CHAIR" }, { lecturerId: ctx.lecturer.id, role: "MEMBER" }] },
    });
    assert(bad.status === 400, `Hai chủ tịch → HTTP ${bad.status}`);
    expectStatus(await call("PUT", `/defense/committees/${c.id}/members`, {
      token: ctx.dept.token,
      body: { members: [{ lecturerId: ctx.lecs[1].id, role: "CHAIR" }, { lecturerId: ctx.lecs[2].id, role: "SECRETARY" }, { lecturerId: ctx.lecturer.id, role: "MEMBER" }] },
    }), 200, "Thành viên");
    const selfReview = await call("POST", `/defense/committees/${c.id}/topics`, {
      token: ctx.dept.token, body: { topicId: ctx.t1, reviewerId: ctx.lecs[0].id, slotAt: inDays(14, 9) },
    });
    assert(selfReview.status === 400, `Người hướng dẫn làm phản biện → HTTP ${selfReview.status}`);
    const dt = expectStatus(await call("POST", `/defense/committees/${c.id}/topics`, {
      token: ctx.dept.token, body: { topicId: ctx.t1, reviewerId: ctx.lecs[2].id, slotAt: inDays(14, 9) },
    }), 200, "Xếp đề tài");
    ctx.defenseTopicId = (dt.topics || []).find((t) => t.topicId === ctx.t1)?.defenseTopicId ?? dt.defenseTopicId;
    assert(ctx.defenseTopicId, `Không đọc được defenseTopicId: ${JSON.stringify(dt).slice(0, 200)}`);
    return `hội đồng #${c.id}; 2 chủ tịch ${bad.status}; tự phản biện ${selfReview.status}`;
  });

  await step("10", "Sinh viên xem lịch bảo vệ; hội đồng + phản biện chấm; HD không chấm hội đồng", async () => {
    const sched = expectStatus(await call("GET", "/defense/schedule", { token: ctx.sv[0].token }), 200, "Lịch bảo vệ");
    assert(sched.some((s) => s.topicId === ctx.t1), "SV không thấy lịch bảo vệ");
    const supervisor = await call("PUT", `/defense/topics/${ctx.defenseTopicId}/scores/${ctx.sv[0].id}`, {
      token: ctx.lecs[0].token, body: { kind: "COUNCIL", score: 10 },
    });
    assert(supervisor.status === 403, `Người hướng dẫn chấm hội đồng → HTTP ${supervisor.status}`);
    for (const s of [ctx.sv[0], ctx.sv[1]]) {
      for (const [lec, score] of [[ctx.lecs[1], 8], [ctx.lecs[2], 9], [ctx.lecturer, 7]]) {
        const rs = await twice("PUT", `/defense/topics/${ctx.defenseTopicId}/scores/${s.id}`, {
          token: lec.token, body: { kind: "COUNCIL", score },
        });
        rs.forEach((r) => expectStatus(r, 200, `Hội đồng chấm ${s.username}`));
      }
      expectStatus(await call("PUT", `/defense/topics/${ctx.defenseTopicId}/scores/${s.id}`, {
        token: ctx.lecs[2].token, body: { kind: "REVIEWER", score: 8, comment: "Đạt" },
      }), 200, `Phản biện ${s.username}`);
    }
    const mine = expectStatus(await call("GET", "/defense/mine", { token: ctx.lecs[2].token }), 200, "Việc của GV phản biện");
    assert(mine.some((a) => a.defenseTopicId === ctx.defenseTopicId && a.reviewer && a.council), "GV C không thấy vai trò kép");
    return `HD chấm hội đồng ${supervisor.status}; 6 điểm hội đồng + 2 điểm phản biện`;
  });

  await step("11", "Biên bản hội đồng: điểm TB hội đồng 8 và điểm tổng hợp", async () => {
    const min = expectStatus(await call("GET", `/defense/committees/${ctx.committeeId}/minutes`, { token: ctx.lecs[1].token }), 200, "Biên bản");
    const sheet = min.topics.flatMap((t) => t.students).find((s) => s.studentId === ctx.sv[0].id);
    assert(sheet && Math.abs(sheet.councilAverage - 8) < 0.01, `TB hội đồng = ${sheet?.councilAverage}`);
    assert(sheet.finalScore != null, "Chưa có điểm tổng hợp");
    const outsider = await call("GET", `/defense/committees/${ctx.committeeId}/minutes`, { token: ctx.lecs[0].token });
    assert(outsider.status === 403, `GV ngoài hội đồng xem biên bản → HTTP ${outsider.status}`);
    return `TB hội đồng ${sheet.councilAverage}, tổng hợp ${sheet.finalScore} (${min.formula}); GV ngoài ${outsider.status}`;
  });

  await step("12", "Hồ sơ đồ án: SV chỉ thấy phần mình, chưa thấy điểm bảo vệ khi đợt chưa đóng", async () => {
    const d = expectStatus(await call("GET", `/dossier/${ctx.t1}`, { token: ctx.sv[0].token }), 200, "Hồ sơ SV1");
    assert(d.students.length === 1 && d.students[0].id === ctx.sv[0].id, `SV thấy ${d.students.length} sinh viên`);
    const lec = expectStatus(await call("GET", `/dossier/${ctx.t1}`, { token: ctx.lecs[0].token }), 200, "Hồ sơ GVHD");
    assert(lec.students.length === 2, `GVHD thấy ${lec.students.length} sinh viên`);
    const other = await call("GET", `/dossier/${ctx.t1}`, { token: ctx.sv[2].token });
    assert([403, 404].includes(other.status), `SV đề tài khác mở hồ sơ → HTTP ${other.status}`);
    ctx.dossierBeforeClose = JSON.stringify(d);
    return `SV thấy 1, GVHD thấy 2, SV ngoài ${other.status}`;
  });

  await step("13", "Lịch iCal: tạo liên kết, tải lịch không cần đăng nhập, thu hồi", async () => {
    const link = expectStatus(await call("POST", "/calendar/feed-link", { token: ctx.sv[0].token }), 200, "Tạo liên kết");
    assert(link.enabled && link.path?.includes("/feed/"), `Không có đường dẫn lịch: ${JSON.stringify(link)}`);
    const feedPath = link.path.replace(/^\/api/, "");
    const ics = await call("GET", feedPath);
    assert(ics.status === 200 && String(ics.data).includes("BEGIN:VCALENDAR"), `Lịch → HTTP ${ics.status}`);
    assert(String(ics.data).includes("Báo cáo giữa kỳ") || String(ics.data).includes("VEVENT"), "Lịch không có sự kiện nào");
    expectStatus(await call("DELETE", "/calendar/feed-link", { token: ctx.sv[0].token }), [200, 204], "Thu hồi");
    const gone = await call("GET", feedPath);
    assert(gone.status === 404, `Liên kết đã thu hồi → HTTP ${gone.status}`);
    return `lịch ${String(ics.data).split("BEGIN:VEVENT").length - 1} sự kiện; thu hồi → ${gone.status}`;
  });

  await step("14", "Thông báo: SV được báo khi được xếp đề tài", async () => {
    const list = expectStatus(await call("GET", "/notifications/mine", { token: ctx.sv[1].token, query: { userId: ctx.sv[1].id } }), 200, "Thông báo");
    const items = list.content || list.items || list;
    assert(items.some((n) => /xếp đề tài/i.test(n.title)), "Không có thông báo được xếp đề tài");
    const spy = await call("GET", "/notifications/mine", { token: ctx.sv[2].token, query: { userId: ctx.sv[1].id } });
    const spyItems = spy.data?.content || spy.data?.items || [];
    assert(!spyItems.some((n) => /Hệ thống A/.test(n.content || "")), "SV3 đọc được thông báo của SV2");
    return `${items.length} thông báo; không đọc được của người khác`;
  });

  await step("15", "Đóng đợt: SV thấy điểm bảo vệ trong hồ sơ, không chấm thêm được", async () => {
    await transition("CLOSED");
    const d = expectStatus(await call("GET", `/dossier/${ctx.t1}`, { token: ctx.sv[0].token }), 200, "Hồ sơ sau khi đóng");
    assert(JSON.stringify(d) !== ctx.dossierBeforeClose, "Hồ sơ không đổi sau khi đóng đợt");
    const late = await call("PUT", `/defense/topics/${ctx.defenseTopicId}/scores/${ctx.sv[0].id}`, {
      token: ctx.lecs[1].token, body: { kind: "COUNCIL", score: 2 },
    });
    assert(late.status === 400, `Chấm sau khi đóng → HTTP ${late.status}`);
    return `chấm sau khi đóng ${late.status}`;
  });

  await step("16", "Đợt cá nhân: sinh viên bấm đúp \"Đăng ký\" chỉ tạo một đăng ký, lần sau nhận thông báo rõ ràng", async () => {
    const w = expectStatus(await call("POST", "/workspaces", { token: ctx.dept.token, body: { name: `Cá nhân ${RUN}`, type: "DO_AN", semester: "HK2" } }), 200, "Tạo đợt");
    const go = async (to) => expectStatus(await call("POST", `/workspaces/${w.id}/transition`, { token: ctx.dept.token, query: { to } }), 200, to);
    await go("OPEN_TOPIC");
    expectStatus(await call("POST", "/workspace-classes/assign", { token: ctx.dept.token, body: { workspaceId: w.id, classId: ctx.k15.id } }), 200, "Gán lớp");
    expectStatus(await call("POST", "/assignments/assign", { token: ctx.dept.token, body: { workspaceId: w.id, lecturerId: ctx.lecs[1].id, type: "MAIN" } }), 200, "Phân công");
    const t = expectStatus(await call("POST", "/topics/create", {
      token: ctx.lecs[1].token, query: { lecturerId: ctx.lecs[1].id }, body: { title: `Cá nhân ${RUN}`, capacity: 2, workspaceId: w.id },
    }), 200, "Tạo đề tài");
    await go("OPEN_REGISTRATION");
    const s = ctx.sv[0];
    const rs = await Promise.all([1, 2, 3].map(() => call("POST", "/registration/register", { token: s.token, query: { studentId: s.id, topicId: t.id } })));
    const codes = rs.map((r) => r.status);
    assert(codes.filter((c) => c === 200).length === 1 && codes.every((c) => c === 200 || c === 400), `Ba lần đăng ký cùng lúc → ${codes.join(", ")}`);
    const regs = expectStatus(await call("GET", `/registration/topic/${t.id}`, { token: ctx.lecs[1].token }), 200, "Đăng ký");
    assert(regs.length === 1, `Có ${regs.length} đăng ký (mong đợi 1)`);
    await go("CLOSED");
    return `HTTP ${codes.join(", ")}; 1 đăng ký`;
  });
}

main()
  .catch((e) => runner.record("X", "Lỗi không lường trước", "FAIL", e.stack || e.message))
  .finally(() => process.exit(runner.summary()));

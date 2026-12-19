import React, { useCallback, useState } from "react";
import { teamApi } from "../api/teamApi";
import { useAuth } from "../context/AuthContext";
import useLoadEffect from "../hooks/useLoadEffect";
import Button from "../components/ui/Button";
import StatusChip from "../components/ui/StatusChip";
import InlineNotice from "../components/InlineNotice";
import { EmptyState, ErrorState, LoadingState } from "../components/PageState";
import { confirmAction } from "../confirm";

const inputClass =
  "min-h-11 w-full rounded-xl border border-outline-variant bg-card px-4 text-[15px] text-on-surface outline-none focus:border-primary";

/** P5-B1 — nhóm đồ án của sinh viên trong các đợt đăng ký theo nhóm. */
export default function MyTeamPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      setItems((await teamApi.mine()) || []);
    } catch (e) {
      setError(e.message || "Không tải được nhóm của bạn");
    } finally {
      setLoading(false);
    }
  }, []);

  useLoadEffect(load);

  const run = async (key, action, success) => {
    setBusy(key);
    setNotice(null);
    try {
      await action();
      await load();
      if (success) setNotice({ type: "success", message: success });
    } catch (e) {
      setNotice({ type: "danger", message: e.message || "Có lỗi, bạn thử lại nhé." });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface">Nhóm đồ án</h1>
        <p className="mt-1 text-[15px] text-on-surface-variant">
          Lập nhóm, mời bạn cùng lớp bằng mã sinh viên. Nhóm trưởng đăng ký đề tài cho cả nhóm, điểm vẫn chấm riêng từng người.
        </p>
      </header>

      {notice && <InlineNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} autoHideMs={4000} />}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState icon="group" title="Đợt của bạn không đăng ký theo nhóm">
          Khi khoa mở một đợt đăng ký theo nhóm cho lớp của bạn, bạn sẽ lập nhóm ở đây.
        </EmptyState>
      ) : (
        items.map((w) => (
          <WorkspaceTeam key={w.workspaceId} w={w} meId={user?.id} busy={busy} run={run} />
        ))
      )}
    </div>
  );
}

function WorkspaceTeam({ w, meId, busy, run }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const team = w.team;
  const isLeader = team && team.leaderId === meId;
  const canChange = w.editable && team && !team.locked;
  const seats = team ? team.members.length + team.invitations.length : 0;

  const leave = async () => {
    const last = team.members.length === 1;
    const ok = await confirmAction({
      title: last ? "Giải tán nhóm?" : "Rời nhóm?",
      message: last
        ? "Bạn là người cuối cùng nên nhóm sẽ bị xóa cùng các lời mời đang chờ."
        : isLeader
          ? "Người vào nhóm sớm nhất sau bạn sẽ làm nhóm trưởng."
          : "Bạn có thể vào lại nếu nhóm trưởng mời lần nữa.",
      confirmLabel: last ? "Giải tán" : "Rời nhóm",
      cancelLabel: "Ở lại",
      danger: true,
    });
    if (ok) run(`leave-${team.id}`, () => teamApi.removeMember(team.id, meId), last ? "Đã giải tán nhóm." : "Bạn đã rời nhóm.");
  };

  const removeMember = async (m) => {
    const ok = await confirmAction({
      title: `Mời ${m.fullName} ra khỏi nhóm?`,
      message: "Bạn ấy sẽ nhận được thông báo.",
      confirmLabel: "Mời ra",
      cancelLabel: "Giữ lại",
      danger: true,
    });
    if (ok) run(`remove-${m.studentId}`, () => teamApi.removeMember(team.id, m.studentId), `Đã mời ${m.fullName} ra khỏi nhóm.`);
  };

  return (
    <section className="rounded-2xl border border-outline-variant bg-card p-5 sm:p-6" aria-labelledby={`ws-${w.workspaceId}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={`ws-${w.workspaceId}`} className="text-lg font-semibold text-on-surface">{w.workspaceName}</h2>
          <p className="text-[13px] text-on-surface-variant">Nhóm tối đa {w.maxTeamSize} người, tính cả nhóm trưởng</p>
        </div>
        {!w.editable && <StatusChip tone="neutral" icon="lock">Đã hết thời gian lập nhóm</StatusChip>}
      </div>

      {!team ? (
        <div className="mt-5 space-y-5">
          {w.invitations.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[15px] font-semibold text-on-surface">Lời mời bạn nhận được</h3>
              <ul className="space-y-2">
                {w.invitations.map((inv) => (
                  <li key={inv.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-3">
                    <p className="text-[15px] text-on-surface">
                      <span className="font-semibold">{inv.teamName}</span>
                      <span className="text-on-surface-variant"> · nhóm trưởng {inv.leaderName} · {inv.memberCount} người</span>
                    </p>
                    {w.editable && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="primary" loading={busy === `accept-${inv.id}`}
                          onClick={() => run(`accept-${inv.id}`, () => teamApi.accept(inv.id), `Bạn đã vào nhóm ${inv.teamName}.`)}>
                          Vào nhóm
                        </Button>
                        <Button size="sm" variant="ghost" loading={busy === `decline-${inv.id}`}
                          onClick={() => run(`decline-${inv.id}`, () => teamApi.decline(inv.id), "Đã từ chối lời mời.")}>
                          Từ chối
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {w.editable ? (
            <form
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim()) return;
                run(`create-${w.workspaceId}`, () => teamApi.create(w.workspaceId, name.trim()), "Đã lập nhóm. Bạn là nhóm trưởng.");
              }}
            >
              <div className="flex-1 space-y-1">
                <label htmlFor={`team-name-${w.workspaceId}`} className="text-[13px] font-semibold text-on-surface-variant">Tên nhóm</label>
                <input id={`team-name-${w.workspaceId}`} className={inputClass} value={name} maxLength={120}
                  onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Nhóm Mây" />
              </div>
              <Button type="submit" variant={w.invitations.length ? "secondary" : "primary"} icon="group_add"
                disabled={!name.trim()} loading={busy === `create-${w.workspaceId}`}>
                Lập nhóm
              </Button>
            </form>
          ) : (
            <p className="text-[15px] text-on-surface-variant">Bạn chưa có nhóm trong đợt này.</p>
          )}
          {w.editable && (
            <p className="text-[13px] text-on-surface-variant">Muốn làm một mình? Vẫn lập nhóm một người rồi đăng ký đề tài như bình thường.</p>
          )}
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[17px] font-semibold text-on-surface">{team.name}</h3>
            <StatusChip tone="info">{team.members.length}/{w.maxTeamSize} người</StatusChip>
            {team.locked && <StatusChip tone="warning" icon="lock">Đã đăng ký đề tài</StatusChip>}
          </div>
          {team.locked && (
            <p className="text-[13px] text-on-surface-variant">Nhóm đang có đăng ký chờ duyệt hoặc đã được duyệt nên không đổi thành viên được.</p>
          )}

          <ul className="divide-y divide-outline-variant/60 rounded-xl border border-outline-variant/60">
            {team.members.map((m) => (
              <li key={m.studentId} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <p className="text-[15px] text-on-surface">
                  <span className="font-semibold">{m.fullName}</span>
                  <span className="text-on-surface-variant"> · {m.studentCode}</span>
                  {m.studentId === meId && <span className="text-on-surface-variant"> (bạn)</span>}
                </p>
                <div className="flex items-center gap-2">
                  {m.leader && <StatusChip tone="success" icon="star">Nhóm trưởng</StatusChip>}
                  {isLeader && canChange && !m.leader && (
                    <Button size="sm" variant="ghost" loading={busy === `remove-${m.studentId}`} onClick={() => removeMember(m)}>
                      Mời ra
                    </Button>
                  )}
                </div>
              </li>
            ))}
            {team.invitations.map((inv) => (
              <li key={`inv-${inv.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <p className="text-[15px] text-on-surface-variant">
                  {inv.fullName} · {inv.studentCode}
                </p>
                <div className="flex items-center gap-2">
                  <StatusChip tone="warning">Chờ trả lời</StatusChip>
                  {isLeader && canChange && (
                    <Button size="sm" variant="ghost" loading={busy === `cancel-${inv.id}`}
                      onClick={() => run(`cancel-${inv.id}`, () => teamApi.decline(inv.id), "Đã rút lời mời.")}>
                      Rút lời mời
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {isLeader && canChange && seats < w.maxTeamSize && (
            <form
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                if (!code.trim()) return;
                run(`invite-${team.id}`, async () => {
                  await teamApi.invite(team.id, code.trim());
                  setCode("");
                }, "Đã gửi lời mời.");
              }}
            >
              <div className="flex-1 space-y-1">
                <label htmlFor={`invite-${team.id}`} className="text-[13px] font-semibold text-on-surface-variant">Mời bằng mã sinh viên</label>
                <input id={`invite-${team.id}`} className={inputClass} value={code} maxLength={50}
                  onChange={(e) => setCode(e.target.value)} placeholder="Mã sinh viên của bạn cùng lớp" />
              </div>
              <Button type="submit" variant="primary" icon="person_add" disabled={!code.trim()} loading={busy === `invite-${team.id}`}>
                Gửi lời mời
              </Button>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-on-surface-variant">
              {isLeader ? "Bạn là nhóm trưởng: vào Tìm đề tài để đăng ký cho cả nhóm." : "Nhóm trưởng sẽ đăng ký đề tài cho cả nhóm."}
            </p>
            {canChange && (
              <Button size="sm" variant="danger" loading={busy === `leave-${team.id}`} onClick={leave}>
                {team.members.length === 1 ? "Giải tán nhóm" : "Rời nhóm"}
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

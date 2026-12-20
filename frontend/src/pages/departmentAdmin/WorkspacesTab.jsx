import { REGISTRATION_MODE_OPTIONS, TEAM_OPTIONS, canChangeTeamMode, getWorkspaceStatusLabel, teamOptionOf } from './helpers';

/** Tab "workspaces" của DepartmentAdminPage (tách ở P3-11; dữ liệu + xử lý ở useDepartmentAdmin). */
export default function WorkspacesTab({ workspaces, wsCreate, setWsCreate, createWorkspace, updateWorkspaceTeam, updateWorkspaceRegistrationMode, transitionWorkspace, nextWorkspaceStatus }) {
    return (
                    <div className="p-4 md:p-10 space-y-12 animate-in slide-in-from-bottom-4 duration-500">
                        <section className="bg-surface-container-low/30 p-4 md:p-8 rounded-2xl border border-outline-variant/5">
                            <div className="flex items-center gap-4 mb-8">
                               <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                                  <span className="material-symbols-outlined text-2xl">add_circle</span>
                               </div>
                               <div>
                                  <h3 className="text-lg font-semibold text-on-surface tracking-tight">Tạo chu kỳ Workspace mới</h3>
                                  <p className="text-[13px] text-outline font-bold mt-0.5">Khởi tạo không gian cho một kỳ làm đề án/nghiên cứu</p>
                               </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-end">
                                <div className="lg:col-span-4 space-y-1.5">
                                    <label htmlFor="workspacestab-input-21" className="text-[13px] font-semibold text-outline ml-1">Tên chu kỳ Workspace</label>
                                    <input id="workspacestab-input-21" className="w-full px-5 py-3.5 bg-card border border-outline-variant/10 focus:border-primary focus:ring-0 rounded-xl text-sm font-semibold transition-all outline-none" value={wsCreate.name} onChange={(e) => setWsCreate(s => ({ ...s, name: e.target.value }))} placeholder="VD: Khóa luận tốt nghiệp 2024" />
                                </div>
                                <div className="lg:col-span-2 space-y-1.5">
                                    <label htmlFor="workspacestab-input-25" className="text-[13px] font-semibold text-outline ml-1">Loại hình</label>
                                    <input id="workspacestab-input-25" className="w-full px-5 py-3.5 bg-card border border-outline-variant/10 focus:border-primary focus:ring-0 rounded-xl text-sm font-semibold transition-all outline-none" value={wsCreate.type} onChange={(e) => setWsCreate(s => ({ ...s, type: e.target.value }))} placeholder="KLTN/DA2" />
                                </div>
                                <div className="lg:col-span-2 space-y-1.5">
                                    <label htmlFor="workspacestab-input-29" className="text-[13px] font-semibold text-outline ml-1">Học kỳ</label>
                                    <input id="workspacestab-input-29" className="w-full px-5 py-3.5 bg-card border border-outline-variant/10 focus:border-primary focus:ring-0 rounded-xl text-sm font-semibold transition-all outline-none" value={wsCreate.semester} onChange={(e) => setWsCreate(s => ({ ...s, semester: e.target.value }))} placeholder="HK1-2024" />
                                </div>
                                <div className="lg:col-span-2 space-y-1.5">
                                    <label htmlFor="workspacestab-input-33" className="text-[13px] font-semibold text-outline ml-1">Ngày bắt đầu</label>
                                    <input id="workspacestab-input-33" type="datetime-local" className="w-full px-5 py-3.5 bg-card border border-outline-variant/10 focus:border-primary focus:ring-0 rounded-xl text-[13px] font-bold outline-none" value={wsCreate.startAt} onChange={(e) => setWsCreate(s => ({ ...s, startAt: e.target.value }))} />
                                </div>
                                <div className="lg:col-span-3 space-y-1.5">
                                    <label htmlFor="workspacestab-team" className="text-[13px] font-semibold text-outline ml-1">Cách đăng ký đề tài</label>
                                    <select id="workspacestab-team" className="w-full px-4 py-3.5 bg-card border border-outline-variant/10 focus:border-primary focus:ring-0 rounded-xl text-sm font-semibold outline-none" value={wsCreate.teamOption} onChange={(e) => setWsCreate(s => ({ ...s, teamOption: e.target.value }))}>
                                        {TEAM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                    </select>
                                </div>
                                <div className="lg:col-span-4 space-y-1.5">
                                    <label htmlFor="workspacestab-regmode" className="text-[13px] font-semibold text-outline ml-1">Cách xếp đề tài</label>
                                    <select id="workspacestab-regmode" className="w-full px-4 py-3.5 bg-card border border-outline-variant/10 focus:border-primary focus:ring-0 rounded-xl text-sm font-semibold outline-none" value={wsCreate.registrationMode} onChange={(e) => setWsCreate(s => ({ ...s, registrationMode: e.target.value }))}>
                                        {REGISTRATION_MODE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                    </select>
                                </div>
                                <div className="lg:col-span-2">
                                   <button onClick={createWorkspace} className="w-full py-3.5 bg-primary text-on-primary rounded-xl font-semibold text-[13px] shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">Tạo Workspace</button>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-6">
                            <h3 className="text-sm font-semibold text-outline px-4">Lịch sử và Trạng thái Workspace</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-surface-container-low/50">
                                            <th className="px-8 py-5 text-[13px] font-semibold text-outline">Workspace</th>
                                            <th className="px-8 py-5 text-[13px] font-semibold text-outline">Học kỳ</th>
                                            <th className="px-8 py-5 text-[13px] font-semibold text-outline">Giai đoạn</th>
                                            <th className="px-8 py-5 text-[13px] font-semibold text-outline">Cách đăng ký</th>
                                            <th className="px-8 py-5 text-[13px] font-semibold text-outline text-right">Lộ trình & Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-outline-variant/5">
                                        {workspaces.map(w => {
                                            const next = nextWorkspaceStatus(w.status);
                                            return (
                                                <tr key={w.id} className="group hover:bg-primary/[0.01] transition-colors">
                                                    <td className="px-8 py-6">
                                                       <p className="text-xs font-semibold text-outline mb-1">#{w.id}</p>
                                                       <p className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors">{w.name}</p>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                       <span className="text-[13px] font-semibold text-secondary ">{w.semester || 'Hệ thống'}</span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                       <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant border border-outline-variant/5">
                                                          <span className="w-2 h-2 rounded-full bg-primary/40"></span>
                                                          <span className="text-[13px] font-semibold ">{getWorkspaceStatusLabel(w.status)}</span>
                                                       </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                       <label htmlFor={`ws-team-${w.id}`} className="sr-only">Cách đăng ký của {w.name}</label>
                                                       <select id={`ws-team-${w.id}`} value={teamOptionOf(w)} disabled={!canChangeTeamMode(w.status)}
                                                          title={canChangeTeamMode(w.status) ? undefined : 'Chỉ đổi được khi đợt là bản nháp hoặc đang mở đề tài'}
                                                          onChange={(e) => updateWorkspaceTeam(w.id, e.target.value)}
                                                          className="min-h-9 rounded-lg border border-outline-variant bg-card px-2 text-[13px] font-semibold text-on-surface disabled:opacity-60">
                                                          {TEAM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                                       </select>
                                                       <label htmlFor={`ws-reg-${w.id}`} className="sr-only">Cách xếp đề tài của {w.name}</label>
                                                       <select id={`ws-reg-${w.id}`} value={w.registrationMode || 'DIRECT'} disabled={!canChangeTeamMode(w.status)}
                                                          onChange={(e) => updateWorkspaceRegistrationMode(w.id, e.target.value)}
                                                          className="mt-2 block min-h-9 rounded-lg border border-outline-variant bg-card px-2 text-[13px] font-semibold text-on-surface disabled:opacity-60">
                                                          {REGISTRATION_MODE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                                       </select>
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                       <div className="inline-flex gap-2">
                                                          {next && (
                                                             <button 
                                                                onClick={() => transitionWorkspace(w.id, next)}
                                                                className="px-4 py-2 bg-primary text-on-primary rounded-lg text-[13px] font-semibold shadow-md shadow-primary/10 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                                                             >
                                                                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                                                Tiến tới: {getWorkspaceStatusLabel(next)}
                                                             </button>
                                                          )}
                                                          {w.status !== 'CLOSED' && (
                                                             <button 
                                                                onClick={() => transitionWorkspace(w.id, 'CLOSED')}
                                                                className="px-4 py-2 bg-error/5 text-error border border-error/10 rounded-lg text-[13px] font-semibold hover:bg-error hover:text-on-error transition-all"
                                                             >
                                                                Đóng ngay
                                                             </button>
                                                          )}
                                                       </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                
    );
}

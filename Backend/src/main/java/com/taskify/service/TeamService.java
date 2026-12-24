package com.taskify.service;

import com.taskify.dto.request.TeamCreateRequest;
import com.taskify.dto.response.TeamDTO;
import com.taskify.entity.Student;
import com.taskify.entity.Team;
import com.taskify.entity.TeamInvitation;
import com.taskify.entity.TeamMember;
import com.taskify.entity.Workspace;
import com.taskify.entity.enums.TeamInvitationStatus;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.exception.ApiException;
import com.taskify.exception.ErrorCodes;
import com.taskify.repository.StudentRepository;
import com.taskify.repository.TeamInvitationRepository;
import com.taskify.repository.TeamMemberRepository;
import com.taskify.repository.TeamRepository;
import com.taskify.repository.TopicRegistrationRepository;
import com.taskify.repository.WorkspaceClassRepository;
import com.taskify.repository.WorkspaceRepository;
import com.taskify.util.Inputs;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * P5-B1 — nhóm sinh viên trong đợt đăng ký theo nhóm: lập nhóm, mời theo mã sinh viên, nhận / từ chối lời mời,
 * rời nhóm. Thành viên chỉ đổi được khi đợt ở giai đoạn mở đề tài / mở đăng ký và nhóm chưa có đăng ký đang chờ
 * hoặc đã được duyệt. Việc đăng ký đề tài cho cả nhóm nằm ở {@link TopicRegistrationService}.
 */
@Service
@SuppressWarnings("null")
public class TeamService {

    /** Giai đoạn cho phép lập nhóm và đổi thành viên. */
    static final Set<WorkspaceStatus> EDITABLE = EnumSet.of(WorkspaceStatus.OPEN_TOPIC, WorkspaceStatus.OPEN_REGISTRATION);
    /** Giai đoạn sinh viên còn thấy nhóm của mình. */
    private static final Set<WorkspaceStatus> VISIBLE = EnumSet.of(WorkspaceStatus.OPEN_TOPIC, WorkspaceStatus.OPEN_REGISTRATION,
            WorkspaceStatus.LOCK_REGISTRATION, WorkspaceStatus.IN_PROGRESS);

    private final TeamRepository teamRepo;
    private final TeamMemberRepository memberRepo;
    private final TeamInvitationRepository invitationRepo;
    private final StudentRepository studentRepo;
    private final WorkspaceRepository workspaceRepo;
    private final WorkspaceClassRepository workspaceClassRepo;
    private final TopicRegistrationRepository regRepo;
    private final SecurityScopeService scope;
    private final NotificationService notifications;
    private final AuditLogService auditLogService;

    public TeamService(TeamRepository teamRepo, TeamMemberRepository memberRepo, TeamInvitationRepository invitationRepo,
                       StudentRepository studentRepo, WorkspaceRepository workspaceRepo,
                       WorkspaceClassRepository workspaceClassRepo, TopicRegistrationRepository regRepo,
                       SecurityScopeService scope, NotificationService notifications, AuditLogService auditLogService) {
        this.teamRepo = teamRepo;
        this.memberRepo = memberRepo;
        this.invitationRepo = invitationRepo;
        this.studentRepo = studentRepo;
        this.workspaceRepo = workspaceRepo;
        this.workspaceClassRepo = workspaceClassRepo;
        this.regRepo = regRepo;
        this.scope = scope;
        this.notifications = notifications;
        this.auditLogService = auditLogService;
    }

    /** Các đợt đăng ký theo nhóm của lớp sinh viên hiện tại, kèm nhóm của mình và lời mời đang chờ. */
    @Transactional(readOnly = true)
    public List<TeamDTO.WorkspaceTeams> mine() {
        Student me = currentStudent();
        if (me.getAcademicClass() == null) return List.of();
        List<Workspace> workspaces = workspaceRepo.findTeamWorkspacesOfClass(me.getAcademicClass().getId(), VISIBLE);
        if (workspaces.isEmpty()) return List.of();

        Map<Long, Team> myTeamByWorkspace = memberRepo.findOfStudent(me.getId()).stream()
                .map(TeamMember::getTeam)
                .collect(Collectors.toMap(t -> t.getWorkspace().getId(), Function.identity(), (a, b) -> a));
        List<TeamInvitation> received = invitationRepo.findPendingOfStudent(me.getId());

        Set<Long> teamIds = new LinkedHashSet<>();
        myTeamByWorkspace.values().forEach(t -> teamIds.add(t.getId()));
        received.forEach(i -> teamIds.add(i.getTeam().getId()));
        Map<Long, List<TeamMember>> membersByTeam = teamIds.isEmpty() ? Map.of()
                : memberRepo.findWithStudentsByTeamIds(teamIds).stream().collect(Collectors.groupingBy(m -> m.getTeam().getId()));
        List<Long> myTeamIds = myTeamByWorkspace.values().stream().map(Team::getId).toList();
        Map<Long, List<TeamInvitation>> sentByTeam = myTeamIds.isEmpty() ? Map.of()
                : invitationRepo.findPendingByTeamIds(myTeamIds).stream().collect(Collectors.groupingBy(i -> i.getTeam().getId()));

        List<TeamDTO.WorkspaceTeams> out = new ArrayList<>();
        for (Workspace w : workspaces) {
            Team team = myTeamByWorkspace.get(w.getId());
            TeamDTO teamDto = team == null ? null
                    : toDto(team, membersByTeam.getOrDefault(team.getId(), List.of()), sentByTeam.getOrDefault(team.getId(), List.of()));
            List<TeamDTO.Received> invites = received.stream()
                    .filter(i -> i.getTeam().getWorkspace().getId().equals(w.getId()))
                    .map(i -> new TeamDTO.Received(i.getId(), i.getTeam().getId(), i.getTeam().getName(),
                            i.getTeam().getLeader().getUser().getFullName(),
                            membersByTeam.getOrDefault(i.getTeam().getId(), List.of()).size(), i.getCreatedAt()))
                    .toList();
            out.add(new TeamDTO.WorkspaceTeams(w.getId(), w.getName(), w.getStatus(), w.getMaxTeamSize(),
                    EDITABLE.contains(w.getStatus()), teamDto, invites));
        }
        return out;
    }

    @Transactional
    public TeamDTO create(TeamCreateRequest body) {
        Student me = lockedCurrentStudent();
        Workspace w = workspaceRepo.findById(body.workspaceId()).orElseThrow(() -> ApiException.notFound("Không tìm thấy đợt."));
        requireTeamWorkspace(w);
        requireEligible(me, w, "Lớp của bạn không thuộc đợt này.");
        if (memberRepo.existsByWorkspace_IdAndStudent_Id(w.getId(), me.getId())) {
            throw ApiException.badRequest(ErrorCodes.DUPLICATE_REGISTRATION, "Bạn đã ở trong một nhóm của đợt này.");
        }
        if (regRepo.existsByStudent_IdAndTopic_Workspace_IdAndApprovedTrue(me.getId(), w.getId())
                || regRepo.existsByStudent_IdAndTopic_Workspace_IdAndApprovedIsNull(me.getId(), w.getId())) {
            throw ApiException.badRequest(ErrorCodes.DUPLICATE_REGISTRATION, "Bạn đã có đăng ký đề tài trong đợt này.");
        }

        Team team = new Team();
        team.setWorkspace(w);
        team.setName(body.name());
        team.setLeader(me);
        team.setCreatedAt(LocalDateTime.now());
        team = teamRepo.save(team);
        addMember(team, me);
        cancelOtherInvitations(me, w, -1L);
        auditLogService.log("CREATE_TEAM", "Team", team.getId().toString(), "workspace=" + w.getId());
        return load(team.getId());
    }

    @Transactional
    public TeamDTO invite(Long teamId, String studentCode) {
        Student me = lockedCurrentStudent();
        Team team = lockTeam(teamId);
        requireLeader(team, me);
        requireMembershipChangeable(team);

        List<Student> found = studentRepo.findByCode(studentCode.trim()).stream()
                .filter(s -> isEligible(s, team.getWorkspace()))
                .toList();
        if (found.isEmpty()) {
            throw Inputs.badRequest("Không tìm thấy sinh viên mã " + studentCode + " trong các lớp của đợt này.");
        }
        if (found.size() > 1) {
            throw Inputs.badRequest("Có nhiều sinh viên trùng mã " + studentCode + " trong đợt. Hãy báo quản trị khoa.");
        }
        Student invitee = found.get(0);
        if (invitee.getId().equals(me.getId())) throw Inputs.badRequest("Bạn đã ở trong nhóm này.");
        if (memberRepo.existsByWorkspace_IdAndStudent_Id(team.getWorkspace().getId(), invitee.getId())) {
            throw Inputs.badRequest(invitee.getUser().getFullName() + " đã ở trong một nhóm của đợt này.");
        }
        if (invitationRepo.existsByTeam_IdAndStudent_IdAndStatus(team.getId(), invitee.getId(), TeamInvitationStatus.PENDING)) {
            throw Inputs.badRequest("Bạn đã mời " + invitee.getUser().getFullName() + ", đang chờ trả lời.");
        }
        long seats = memberRepo.countByTeam_Id(team.getId()) + invitationRepo.countByTeam_IdAndStatus(team.getId(), TeamInvitationStatus.PENDING);
        if (seats >= team.getWorkspace().getMaxTeamSize()) {
            throw Inputs.badRequest("Nhóm tối đa " + team.getWorkspace().getMaxTeamSize() + " người, tính cả lời mời đang chờ.");
        }

        TeamInvitation inv = new TeamInvitation();
        inv.setTeam(team);
        inv.setStudent(invitee);
        inv.setCreatedAt(LocalDateTime.now());
        inv = invitationRepo.save(inv);
        notifications.notify(invitee.getUser(), "Lời mời vào nhóm",
                me.getUser().getFullName() + " mời bạn vào nhóm \"" + team.getName() + "\".", "TEAM_INVITATION", inv.getId(), "/my-team");
        auditLogService.log("INVITE_TEAM", "Team", team.getId().toString(), "student=" + invitee.getId());
        return load(team.getId());
    }

    @Transactional
    public TeamDTO accept(Long invitationId) {
        Student me = lockedCurrentStudent();
        TeamInvitation inv = pendingInvitation(invitationId);
        if (!inv.getStudent().getId().equals(me.getId())) throw ApiException.forbidden("Lời mời này không dành cho bạn.");
        Team team = lockTeam(inv.getTeam().getId());
        requireMembershipChangeable(team);
        if (memberRepo.existsByWorkspace_IdAndStudent_Id(team.getWorkspace().getId(), me.getId())) {
            throw Inputs.badRequest("Bạn đã ở trong một nhóm của đợt này. Hãy rời nhóm đó trước.");
        }
        if (memberRepo.countByTeam_Id(team.getId()) >= team.getWorkspace().getMaxTeamSize()) {
            throw Inputs.badRequest("Nhóm đã đủ " + team.getWorkspace().getMaxTeamSize() + " người.");
        }
        inv.setStatus(TeamInvitationStatus.ACCEPTED);
        inv.setRespondedAt(LocalDateTime.now());
        addMember(team, me);
        cancelOtherInvitations(me, team.getWorkspace(), inv.getId());
        notifications.notify(team.getLeader().getUser(), "Có thành viên mới",
                me.getUser().getFullName() + " đã vào nhóm \"" + team.getName() + "\".", "TEAM", team.getId(), "/my-team");
        auditLogService.log("JOIN_TEAM", "Team", team.getId().toString(), "student=" + me.getId());
        return load(team.getId());
    }

    /** Người được mời từ chối, hoặc nhóm trưởng rút lại lời mời. */
    @Transactional
    public void decline(Long invitationId) {
        Student me = lockedCurrentStudent();
        TeamInvitation inv = pendingInvitation(invitationId);
        boolean invitee = inv.getStudent().getId().equals(me.getId());
        boolean leader = inv.getTeam().getLeader().getId().equals(me.getId());
        if (!invitee && !leader) throw ApiException.forbidden("Bạn không có quyền với lời mời này.");
        inv.setStatus(invitee ? TeamInvitationStatus.DECLINED : TeamInvitationStatus.CANCELLED);
        inv.setRespondedAt(LocalDateTime.now());
        invitationRepo.save(inv);
    }

    /**
     * Thành viên tự rời nhóm, hoặc nhóm trưởng mời một thành viên ra. Nhóm trưởng rời thì người vào sớm nhất còn lại
     * làm nhóm trưởng; nhóm không còn ai thì giải tán.
     */
    @Transactional
    public TeamDTO removeMember(Long teamId, Long studentId) {
        Student me = lockedCurrentStudent();
        Team team = lockTeam(teamId);
        boolean self = me.getId().equals(studentId);
        if (!self) requireLeader(team, me);
        requireMembershipChangeable(team);
        TeamMember member = memberRepo.findByTeam_IdAndStudent_Id(team.getId(), studentId)
                .orElseThrow(() -> ApiException.notFound("Sinh viên này không ở trong nhóm."));
        memberRepo.delete(member);
        memberRepo.flush();

        List<TeamMember> rest = memberRepo.findWithStudentsByTeamIds(List.of(team.getId()));
        auditLogService.log(self ? "LEAVE_TEAM" : "REMOVE_TEAM_MEMBER", "Team", team.getId().toString(), "student=" + studentId);
        if (rest.isEmpty()) {
            invitationRepo.deleteByTeam_Id(team.getId());
            teamRepo.delete(team);
            return null;
        }
        if (team.getLeader().getId().equals(studentId)) {
            team.setLeader(rest.get(0).getStudent());
            teamRepo.save(team);
        }
        if (!self) {
            notifications.notify(member.getStudent().getUser(), "Bạn đã được mời ra khỏi nhóm",
                    "Nhóm trưởng đã mời bạn ra khỏi nhóm \"" + team.getName() + "\".", "TEAM", team.getId(), "/my-team");
        }
        return load(team.getId());
    }

    /** Nhóm của sinh viên trong đợt (null nếu chưa có), dùng khi đăng ký đề tài. */
    @Transactional(readOnly = true)
    public Team teamOf(Long studentId, Long workspaceId) {
        return memberRepo.findByWorkspace_IdAndStudent_Id(workspaceId, studentId).map(TeamMember::getTeam).orElse(null);
    }

    /** Thành viên của nhóm (kèm sinh viên, tài khoản), người vào trước đứng trước. */
    @Transactional(readOnly = true)
    public List<Student> membersOf(Long teamId) {
        return memberRepo.findWithStudentsByTeamIds(List.of(teamId)).stream().map(TeamMember::getStudent).toList();
    }

    private TeamDTO load(Long teamId) {
        Team team = teamRepo.findById(teamId).orElseThrow(() -> ApiException.notFound("Không tìm thấy nhóm."));
        return toDto(team, memberRepo.findWithStudentsByTeamIds(List.of(teamId)), invitationRepo.findPendingByTeamIds(List.of(teamId)));
    }

    private TeamDTO toDto(Team team, List<TeamMember> members, List<TeamInvitation> sent) {
        Long leaderId = team.getLeader().getId();
        List<TeamDTO.Member> memberDtos = members.stream()
                .map(m -> new TeamDTO.Member(m.getStudent().getId(), m.getStudent().getStudentCode(),
                        m.getStudent().getUser().getFullName(), m.getStudent().getId().equals(leaderId), m.getJoinedAt()))
                .toList();
        List<TeamDTO.Invitation> inviteDtos = sent.stream()
                .map(i -> new TeamDTO.Invitation(i.getId(), i.getStudent().getId(), i.getStudent().getStudentCode(),
                        i.getStudent().getUser().getFullName(), i.getCreatedAt()))
                .toList();
        return new TeamDTO(team.getId(), team.getName(), leaderId, regRepo.teamHasActiveRegistration(team.getId()), memberDtos, inviteDtos);
    }

    private void addMember(Team team, Student student) {
        TeamMember m = new TeamMember();
        m.setTeam(team);
        m.setWorkspace(team.getWorkspace());
        m.setStudent(student);
        m.setJoinedAt(LocalDateTime.now());
        memberRepo.save(m);
    }

    /** Đã vào một nhóm thì các lời mời khác trong cùng đợt không còn ý nghĩa. */
    private void cancelOtherInvitations(Student student, Workspace w, Long exceptId) {
        for (TeamInvitation other : invitationRepo.findOtherPendingInWorkspace(student.getId(), w.getId(), exceptId)) {
            other.setStatus(TeamInvitationStatus.CANCELLED);
            other.setRespondedAt(LocalDateTime.now());
        }
    }

    private Student currentStudent() {
        Long id = scope.requireCurrentUser().getId();
        return studentRepo.findById(id).orElseThrow(() -> ApiException.forbidden("Chỉ sinh viên mới dùng được nhóm."));
    }

    /** Như {@link #currentStudent()} nhưng khóa dòng sinh viên: dùng cho thao tác thay đổi nhóm (chống bấm đúp). */
    private Student lockedCurrentStudent() {
        Long id = scope.requireCurrentUser().getId();
        return studentRepo.findByIdForUpdate(id).orElseThrow(() -> ApiException.forbidden("Chỉ sinh viên mới dùng được nhóm."));
    }

    private Team lockTeam(Long teamId) {
        return teamRepo.findByIdForUpdate(teamId).orElseThrow(() -> ApiException.notFound("Không tìm thấy nhóm."));
    }

    private TeamInvitation pendingInvitation(Long invitationId) {
        TeamInvitation inv = invitationRepo.findById(invitationId).orElseThrow(() -> ApiException.notFound("Không tìm thấy lời mời."));
        if (inv.getStatus() != TeamInvitationStatus.PENDING) throw Inputs.badRequest("Lời mời này đã được xử lý.");
        return inv;
    }

    private static void requireLeader(Team team, Student me) {
        if (!team.getLeader().getId().equals(me.getId())) throw ApiException.forbidden("Chỉ nhóm trưởng làm được việc này.");
    }

    private static void requireTeamWorkspace(Workspace w) {
        if (!w.isTeamMode()) throw Inputs.badRequest("Đợt này đăng ký từng người, không lập nhóm.");
        if (!EDITABLE.contains(w.getStatus())) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Chỉ lập và đổi nhóm khi đợt đang mở đề tài hoặc mở đăng ký.");
        }
    }

    private void requireMembershipChangeable(Team team) {
        requireTeamWorkspace(team.getWorkspace());
        if (regRepo.teamHasActiveRegistration(team.getId())) {
            throw Inputs.badRequest("Nhóm đang có đăng ký chờ duyệt hoặc đã được duyệt nên không đổi thành viên được.");
        }
    }

    private void requireEligible(Student s, Workspace w, String message) {
        if (!isEligible(s, w)) throw ApiException.forbidden(message);
    }

    private boolean isEligible(Student s, Workspace w) {
        return s.getAcademicClass() != null
                && workspaceClassRepo.existsByWorkspace_IdAndAcademicClass_IdAndActiveTrue(w.getId(), s.getAcademicClass().getId());
    }
}

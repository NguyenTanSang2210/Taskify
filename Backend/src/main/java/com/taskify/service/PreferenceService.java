package com.taskify.service;

import com.taskify.dto.request.PreferenceRequest;
import com.taskify.dto.response.PreferenceDTO;
import com.taskify.entity.Student;
import com.taskify.entity.Team;
import com.taskify.entity.Topic;
import com.taskify.entity.TopicPreference;
import com.taskify.entity.TopicRegistration;
import com.taskify.entity.Workspace;
import com.taskify.entity.enums.TopicStatus;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.exception.ApiException;
import com.taskify.exception.ErrorCodes;
import com.taskify.repository.StudentRepository;
import com.taskify.repository.TopicPreferenceRepository;
import com.taskify.repository.TopicRegistrationRepository;
import com.taskify.repository.TopicRepository;
import com.taskify.repository.WorkspaceClassRepository;
import com.taskify.repository.WorkspaceRepository;
import com.taskify.util.Inputs;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * P5-B5 — đăng ký theo nguyện vọng. Trong đợt xếp theo nguyện vọng, sinh viên (đợt theo nhóm: nhóm trưởng, cho cả
 * nhóm) nộp tối đa 3 đề tài theo thứ tự khi đợt đang mở đăng ký. Quản trị khoa chạy xếp tự động: xét lần lượt nguyện
 * vọng 1, rồi 2, rồi 3; trong mỗi vòng, ai nộp trước được xét trước, đề tài phải còn đủ chỗ cho cả nhóm. Người được xếp
 * có đăng ký đã duyệt ngay; ai không được xếp hiện trong kết quả để khoa xử lý tay. Chạy lại chỉ xét người chưa có đề tài.
 */
@Service
@SuppressWarnings("null")
public class PreferenceService {

    private static final Set<WorkspaceStatus> VISIBLE = EnumSet.of(WorkspaceStatus.OPEN_TOPIC, WorkspaceStatus.OPEN_REGISTRATION,
            WorkspaceStatus.LOCK_REGISTRATION, WorkspaceStatus.IN_PROGRESS);

    private final TopicPreferenceRepository prefRepo;
    private final WorkspaceRepository workspaceRepo;
    private final WorkspaceClassRepository workspaceClassRepo;
    private final TopicRepository topicRepo;
    private final TopicRegistrationRepository regRepo;
    private final StudentRepository studentRepo;
    private final TeamService teamService;
    private final SecurityScopeService scope;
    private final NotificationService notifications;
    private final AuditLogService auditLog;
    private final EventPublisher eventPublisher;

    public PreferenceService(TopicPreferenceRepository prefRepo, WorkspaceRepository workspaceRepo, WorkspaceClassRepository workspaceClassRepo,
                             TopicRepository topicRepo, TopicRegistrationRepository regRepo, StudentRepository studentRepo,
                             TeamService teamService, SecurityScopeService scope, NotificationService notifications,
                             AuditLogService auditLog, EventPublisher eventPublisher) {
        this.prefRepo = prefRepo;
        this.workspaceRepo = workspaceRepo;
        this.workspaceClassRepo = workspaceClassRepo;
        this.topicRepo = topicRepo;
        this.regRepo = regRepo;
        this.studentRepo = studentRepo;
        this.teamService = teamService;
        this.scope = scope;
        this.notifications = notifications;
        this.auditLog = auditLog;
        this.eventPublisher = eventPublisher;
    }

    /** Sinh viên: các đợt xếp theo nguyện vọng của lớp mình, nguyện vọng đã nộp và danh sách đề tài để chọn. */
    @Transactional(readOnly = true)
    public List<PreferenceDTO.Mine> mine() {
        Student me = currentStudent();
        if (me.getAcademicClass() == null) return List.of();
        List<PreferenceDTO.Mine> out = new ArrayList<>();
        for (Workspace w : workspaceRepo.findPreferenceWorkspacesOfClass(me.getAcademicClass().getId(), VISIBLE)) {
            Applicant a = applicantOf(me, w);
            List<TopicRegistration> active = regRepo.findActiveOfStudentInWorkspace(me.getId(), w.getId());
            String assigned = active.stream().filter(r -> Boolean.TRUE.equals(r.getApproved())).map(r -> r.getTopic().getTitle()).findFirst().orElse(null);
            String blocked = blockedReason(w, a, active);
            List<TopicPreference> prefs = a.submitter() == null ? List.of() : prefRepo.findOf(w.getId(), a.submitter().getId());
            out.add(new PreferenceDTO.Mine(w.getId(), w.getName(), w.getStatus().name(), w.isTeamMode(),
                    a.team() == null ? null : a.team().getName(), a.size(), blocked == null, blocked,
                    prefs.stream().map(p -> new PreferenceDTO.Choice(p.getRank(), p.getTopic().getId(), p.getTopic().getTitle(),
                            lecturerName(p.getTopic()))).toList(),
                    prefs.isEmpty() ? null : prefs.get(0).getSubmittedAt(), assigned,
                    blocked == null ? options(w) : List.of()));
        }
        return out;
    }

    @Transactional
    public PreferenceDTO.Mine submit(PreferenceRequest body) {
        Student me = lockedCurrentStudent();
        Workspace w = workspaceRepo.findById(body.workspaceId()).orElseThrow(() -> ApiException.notFound("Không tìm thấy đợt."));
        if (!w.isPreferenceMode()) throw Inputs.badRequest("Đợt này sinh viên tự đăng ký đề tài, không nộp nguyện vọng.");
        if (me.getAcademicClass() == null
                || !workspaceClassRepo.existsByWorkspace_IdAndAcademicClass_IdAndActiveTrue(w.getId(), me.getAcademicClass().getId())) {
            throw ApiException.forbidden("Lớp của bạn không thuộc đợt này.");
        }
        Applicant a = applicantOf(me, w);
        String blocked = blockedReason(w, a, regRepo.findActiveOfStudentInWorkspace(me.getId(), w.getId()));
        if (blocked != null) throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, blocked);
        if (new HashSet<>(body.topicIds()).size() != body.topicIds().size()) throw Inputs.badRequest("Mỗi đề tài chỉ chọn một lần.");

        Map<Long, Topic> topics = topicRepo.findAllById(body.topicIds()).stream().collect(Collectors.toMap(Topic::getId, Function.identity()));
        for (Long id : body.topicIds()) {
            Topic t = topics.get(id);
            if (t == null || t.getWorkspace() == null || !t.getWorkspace().getId().equals(w.getId())) {
                throw Inputs.badRequest("Có đề tài không thuộc đợt này.");
            }
            if (t.getStatus() == TopicStatus.CLOSED || t.getStatus() == TopicStatus.COMPLETED) {
                throw Inputs.badRequest("Đề tài \"" + t.getTitle() + "\" đã đóng.");
            }
            if (t.effectiveCapacity() < a.size()) {
                throw Inputs.badRequest("Đề tài \"" + t.getTitle() + "\" chỉ nhận " + t.effectiveCapacity() + " sinh viên, nhóm có " + a.size() + " người.");
            }
        }
        List<TopicPreference> old = prefRepo.findOf(w.getId(), me.getId());
        // giữ thời điểm nộp lần đầu: sửa nguyện vọng không làm mất lượt xét trước
        LocalDateTime submittedAt = old.isEmpty() ? LocalDateTime.now() : old.get(0).getSubmittedAt();
        prefRepo.deleteOf(w.getId(), me.getId());
        for (int i = 0; i < body.topicIds().size(); i++) {
            TopicPreference p = new TopicPreference();
            p.setWorkspace(w);
            p.setStudent(me);
            p.setTeam(a.team());
            p.setTopic(topics.get(body.topicIds().get(i)));
            p.setRank(i + 1);
            p.setSubmittedAt(submittedAt);
            prefRepo.save(p);
        }
        auditLog.log("SUBMIT_PREFERENCES", "Workspace", w.getId().toString(), "student=" + me.getId() + " topics=" + body.topicIds());
        return mine().stream().filter(m -> m.workspaceId().equals(w.getId())).findFirst().orElseThrow();
    }

    /** Quản trị khoa: số nguyện vọng 1, 2, 3 của từng đề tài và số người đang chờ xếp. */
    @Transactional(readOnly = true)
    public PreferenceDTO.Summary summary(Long workspaceId) {
        Workspace w = requireAdminWorkspace(workspaceId);
        List<TopicPreference> prefs = prefRepo.findAllOfWorkspace(workspaceId);
        Set<Long> active = new HashSet<>(regRepo.findActiveStudentIdsOfWorkspace(workspaceId));
        Map<Long, List<TopicPreference>> byApplicant = prefs.stream().collect(Collectors.groupingBy(p -> p.getStudent().getId()));
        long waiting = byApplicant.keySet().stream().filter(id -> !active.contains(id)).count();
        Map<Long, long[]> demand = new HashMap<>();
        for (TopicPreference p : prefs) demand.computeIfAbsent(p.getTopic().getId(), k -> new long[3])[p.getRank() - 1]++;
        List<Topic> topics = topicRepo.findByWorkspaceWithLecturer(workspaceId);
        Map<Long, Long> approved = approvedCounts(topics);
        List<PreferenceDTO.TopicDemand> rows = topics.stream().map(t -> {
            long[] d = demand.getOrDefault(t.getId(), new long[3]);
            return new PreferenceDTO.TopicDemand(t.getId(), t.getTitle(), lecturerName(t), t.effectiveCapacity(),
                    approved.getOrDefault(t.getId(), 0L), d[0], d[1], d[2]);
        }).toList();
        return new PreferenceDTO.Summary(workspaceId, w.getStatus().name(), w.isPreferenceMode(), byApplicant.size(), waiting, rows);
    }

    @Transactional
    public PreferenceDTO.AllocationResult allocate(Long workspaceId) {
        // khóa đợt trước khi đọc ai đã có đề tài: lượt xếp thứ hai (bấm đúp, hai người cùng bấm) chờ lượt đầu xong
        Workspace w = workspaceRepo.findByIdForUpdate(workspaceId).orElseThrow(() -> ApiException.notFound("Không tìm thấy đợt."));
        scope.requireDepartmentAccess(w.getDepartment().getId());
        if (!w.isPreferenceMode()) throw Inputs.badRequest("Đợt này không xếp theo nguyện vọng.");
        if (w.getStatus() != WorkspaceStatus.OPEN_REGISTRATION && w.getStatus() != WorkspaceStatus.LOCK_REGISTRATION) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Chỉ xếp đề tài khi đợt đang mở hoặc đã khóa đăng ký.");
        }
        Set<Long> active = new HashSet<>(regRepo.findActiveStudentIdsOfWorkspace(workspaceId));
        // người nộp → nguyện vọng theo thứ tự; LinkedHashMap giữ thứ tự nộp (ai nộp trước đứng trước)
        Map<Long, List<TopicPreference>> byApplicant = new LinkedHashMap<>();
        for (TopicPreference p : prefRepo.findAllOfWorkspace(workspaceId)) {
            byApplicant.computeIfAbsent(p.getStudent().getId(), k -> new ArrayList<>()).add(p);
        }
        List<Topic> topics = topicRepo.findByWorkspaceWithLecturer(workspaceId);
        Map<Long, Topic> topicById = topics.stream().collect(Collectors.toMap(Topic::getId, Function.identity()));
        Map<Long, Long> approved = approvedCounts(topics);
        Map<Long, Integer> free = new HashMap<>();
        for (Topic t : topics) free.put(t.getId(), (int) Math.max(0, t.effectiveCapacity() - approved.getOrDefault(t.getId(), 0L)));

        Map<Long, List<Student>> members = new HashMap<>();
        Set<Long> done = new HashSet<>();
        int assignedApplicants = 0;
        int assignedStudents = 0;
        Set<Long> touchedTopics = new HashSet<>();
        for (int rank = 1; rank <= 3; rank++) {
            for (Map.Entry<Long, List<TopicPreference>> e : byApplicant.entrySet()) {
                Long applicantId = e.getKey();
                if (done.contains(applicantId)) continue;
                List<Student> group = members.computeIfAbsent(applicantId, k -> groupOf(e.getValue().get(0)));
                if (group.stream().anyMatch(s -> active.contains(s.getId()))) {
                    done.add(applicantId); // đã có đề tài (tự đăng ký, được xếp tay hoặc lần xếp trước)
                    continue;
                }
                final int r = rank;
                TopicPreference choice = e.getValue().stream().filter(p -> p.getRank() == r).findFirst().orElse(null);
                if (choice == null) continue;
                Topic t = topicById.get(choice.getTopic().getId());
                if (t == null || t.getStatus() == TopicStatus.CLOSED || t.getStatus() == TopicStatus.COMPLETED) continue;
                if (free.getOrDefault(t.getId(), 0) < group.size()) continue;
                // đã từng đăng ký đề tài này (vd. bị giảng viên từ chối) thì không xếp lại vào đó
                if (group.stream().anyMatch(s -> regRepo.findTopByStudent_IdAndTopic_IdOrderByRegisteredAtDesc(s.getId(), t.getId()).isPresent())) continue;

                for (Student s : group) assign(s, t, choice.getTeam(), rank);
                free.merge(t.getId(), -group.size(), Integer::sum);
                touchedTopics.add(t.getId());
                done.add(applicantId);
                assignedApplicants++;
                assignedStudents += group.size();
            }
        }
        for (Long id : touchedTopics) {
            Topic t = topicById.get(id);
            t.refreshCapacityStatus(regRepo.countByTopic_IdAndApprovedTrue(id));
            topicRepo.save(t);
        }
        List<PreferenceDTO.Unassigned> left = byApplicant.entrySet().stream()
                .filter(e -> !done.contains(e.getKey()))
                .map(e -> {
                    TopicPreference first = e.getValue().get(0);
                    return new PreferenceDTO.Unassigned(first.getStudent().getUser().getFullName(),
                            first.getTeam() == null ? null : first.getTeam().getName(), members.getOrDefault(e.getKey(), List.of()).size(),
                            e.getValue().stream().map(p -> p.getTopic().getTitle()).toList());
                }).toList();
        auditLog.log("ALLOCATE_PREFERENCES", "Workspace", workspaceId.toString(),
                "assigned=" + assignedApplicants + " students=" + assignedStudents + " left=" + left.size());
        return new PreferenceDTO.AllocationResult(assignedApplicants, assignedStudents, left);
    }

    private void assign(Student s, Topic t, Team team, int rank) {
        TopicRegistration reg = new TopicRegistration();
        reg.setTopic(t);
        reg.setStudent(s);
        reg.setTeam(team);
        reg.setApproved(true);
        reg.setRegisteredAt(LocalDateTime.now());
        reg.setReviewedAt(LocalDateTime.now());
        TopicRegistration saved = regRepo.save(reg);
        eventPublisher.registrationChanged(saved, "REGISTRATION_CREATED");
        notifications.notify(s.getUser(), "Bạn đã được xếp đề tài",
                "Khoa đã xếp bạn vào đề tài \"" + t.getTitle() + "\" (nguyện vọng " + rank + ").", "TOPIC_REGISTRATION", saved.getId(), "/my-registrations");
    }

    /** Người được xếp cùng nhau: cả nhóm (theo thành viên hiện tại) hoặc chỉ người nộp. */
    private List<Student> groupOf(TopicPreference p) {
        return p.getTeam() == null ? List.of(p.getStudent()) : teamService.membersOf(p.getTeam().getId());
    }

    private record Applicant(Student submitter, Team team, int size) {
    }

    /** Ai nộp nguyện vọng cho sinh viên này: chính họ, hoặc nhóm trưởng khi đợt theo nhóm (null nếu chưa có nhóm). */
    private Applicant applicantOf(Student me, Workspace w) {
        if (!w.isTeamMode()) return new Applicant(me, null, 1);
        Team team = teamService.teamOf(me.getId(), w.getId());
        if (team == null) return new Applicant(null, null, 0);
        return new Applicant(team.getLeader(), team, teamService.membersOf(team.getId()).size());
    }

    private String blockedReason(Workspace w, Applicant a, List<TopicRegistration> active) {
        if (!active.isEmpty()) return "Bạn đã có đề tài trong đợt này.";
        if (w.getStatus() != WorkspaceStatus.OPEN_REGISTRATION) {
            return w.getStatus() == WorkspaceStatus.OPEN_TOPIC ? "Đợt chưa mở đăng ký. Bạn nộp nguyện vọng khi đợt mở đăng ký."
                    : "Đã hết thời gian nộp nguyện vọng.";
        }
        if (w.isTeamMode() && a.team() == null) return "Đợt này đăng ký theo nhóm. Hãy lập nhóm trước khi nộp nguyện vọng.";
        if (w.isTeamMode() && !a.submitter().getId().equals(scope.requireCurrentUser().getId())) {
            return "Nhóm trưởng nộp nguyện vọng cho cả nhóm.";
        }
        return null;
    }

    private List<PreferenceDTO.Option> options(Workspace w) {
        List<Topic> topics = topicRepo.findByWorkspaceWithLecturer(w.getId()).stream()
                .filter(t -> t.getStatus() != TopicStatus.CLOSED && t.getStatus() != TopicStatus.COMPLETED).toList();
        Map<Long, Long> approved = approvedCounts(topics);
        return topics.stream().map(t -> new PreferenceDTO.Option(t.getId(), t.getTitle(), lecturerName(t), t.effectiveCapacity(),
                approved.getOrDefault(t.getId(), 0L))).toList();
    }

    private Map<Long, Long> approvedCounts(List<Topic> topics) {
        if (topics.isEmpty()) return Map.of();
        return regRepo.countByTopicIds(topics.stream().map(Topic::getId).toList()).stream()
                .collect(Collectors.toMap(TopicRegistrationRepositoryCounts::topicId, TopicRegistrationRepositoryCounts::approved));
    }

    private Workspace requireAdminWorkspace(Long workspaceId) {
        Workspace w = workspaceRepo.findById(workspaceId).orElseThrow(() -> ApiException.notFound("Không tìm thấy đợt."));
        scope.requireDepartmentAccess(w.getDepartment().getId());
        return w;
    }

    private Student currentStudent() {
        Long id = scope.requireCurrentUser().getId();
        return studentRepo.findById(id).orElseThrow(() -> ApiException.forbidden("Chỉ sinh viên mới nộp nguyện vọng."));
    }

    /** Khóa dòng sinh viên: nộp nguyện vọng hai lần cùng lúc chạy lần lượt (xóa rồi ghi lại không đè nhau). */
    private Student lockedCurrentStudent() {
        Long id = scope.requireCurrentUser().getId();
        return studentRepo.findByIdForUpdate(id).orElseThrow(() -> ApiException.forbidden("Chỉ sinh viên mới nộp nguyện vọng."));
    }

    private static String lecturerName(Topic t) {
        return t.getLecturer() == null || t.getLecturer().getUser() == null ? null : t.getLecturer().getUser().getFullName();
    }

    /** Đọc projection đếm đăng ký (tên ngắn cho method reference). */
    private static final class TopicRegistrationRepositoryCounts {
        static Long topicId(TopicRegistrationRepository.TopicRegistrationCounts c) {
            return c.getTopicId();
        }

        static Long approved(TopicRegistrationRepository.TopicRegistrationCounts c) {
            return c.getApproved() == null ? 0L : c.getApproved();
        }
    }
}

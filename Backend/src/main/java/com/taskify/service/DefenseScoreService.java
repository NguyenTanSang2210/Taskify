package com.taskify.service;

import com.taskify.dto.request.DefenseScoreRequest;
import com.taskify.dto.response.DefenseDTO;
import com.taskify.entity.DefenseCommittee;
import com.taskify.entity.DefenseCommitteeMember;
import com.taskify.entity.DefenseScore;
import com.taskify.entity.DefenseTopic;
import com.taskify.entity.Lecturer;
import com.taskify.entity.TopicRegistration;
import com.taskify.entity.User;
import com.taskify.entity.enums.DefenseScoreKind;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.exception.ApiException;
import com.taskify.exception.ErrorCodes;
import com.taskify.repository.DefenseCommitteeMemberRepository;
import com.taskify.repository.DefenseCommitteeRepository;
import com.taskify.repository.DefenseScoreRepository;
import com.taskify.repository.DefenseTopicRepository;
import com.taskify.repository.LecturerRepository;
import com.taskify.repository.TopicRegistrationRepository;
import com.taskify.util.Inputs;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * P5-B4 — chấm điểm bảo vệ và biên bản. Thành viên hội đồng chấm từng sinh viên của các đề tài trong hội đồng
 * (người hướng dẫn không chấm hội đồng cho đề tài của mình); giảng viên phản biện chấm riêng. Chỉ chấm khi đợt đang
 * thực hiện. Điểm tổng hợp trên biên bản = trung bình các phần đã có trong ba phần: điểm hướng dẫn, điểm phản biện,
 * trung bình điểm hội đồng.
 */
@Service
@SuppressWarnings("null")
public class DefenseScoreService {

    static final String FORMULA = "Điểm tổng hợp = trung bình các phần đã có: điểm hướng dẫn, điểm phản biện, trung bình điểm hội đồng.";

    private final DefenseCommitteeRepository committeeRepo;
    private final DefenseCommitteeMemberRepository memberRepo;
    private final DefenseTopicRepository defenseTopicRepo;
    private final DefenseScoreRepository scoreRepo;
    private final TopicRegistrationRepository regRepo;
    private final LecturerRepository lecturerRepo;
    private final DefenseService defenseService;
    private final SecurityScopeService scope;
    private final AuditLogService auditLog;

    public DefenseScoreService(DefenseCommitteeRepository committeeRepo, DefenseCommitteeMemberRepository memberRepo,
                               DefenseTopicRepository defenseTopicRepo, DefenseScoreRepository scoreRepo,
                               TopicRegistrationRepository regRepo, LecturerRepository lecturerRepo, DefenseService defenseService,
                               SecurityScopeService scope, AuditLogService auditLog) {
        this.committeeRepo = committeeRepo;
        this.memberRepo = memberRepo;
        this.defenseTopicRepo = defenseTopicRepo;
        this.scoreRepo = scoreRepo;
        this.regRepo = regRepo;
        this.lecturerRepo = lecturerRepo;
        this.defenseService = defenseService;
        this.scope = scope;
        this.auditLog = auditLog;
    }

    /** Giảng viên: các đề tài mình chấm (trong hội đồng hoặc phản biện), kèm điểm mình đã cho. */
    @Transactional(readOnly = true)
    public List<DefenseDTO.Assignment> mine() {
        Long me = scope.requireCurrentUser().getId();
        Set<Long> committeeIds = memberRepo.findOfLecturer(me).stream().map(m -> m.getCommittee().getId()).collect(Collectors.toSet());
        Map<Long, DefenseTopic> topics = new LinkedHashMap<>();
        if (!committeeIds.isEmpty()) defenseTopicRepo.findByCommitteeIds(committeeIds).forEach(d -> topics.put(d.getId(), d));
        defenseTopicRepo.findByReviewer(me).forEach(d -> topics.putIfAbsent(d.getId(), d));
        if (topics.isEmpty()) return List.of();

        Map<Long, List<TopicRegistration>> students = approvedByTopic(topics.values());
        Map<String, DefenseScore> myScores = new java.util.HashMap<>();
        for (DefenseScore s : scoreRepo.findByDefenseTopicIds(topics.keySet())) {
            if (s.getGrader().getId().equals(me)) myScores.put(s.getDefenseTopic().getId() + ":" + s.getStudent().getId() + ":" + s.getKind(), s);
        }
        List<DefenseDTO.Assignment> out = new ArrayList<>();
        for (DefenseTopic d : topics.values()) {
            DefenseCommittee c = d.getCommittee();
            boolean supervisor = d.getTopic().getLecturer() != null && d.getTopic().getLecturer().getId().equals(me);
            boolean council = committeeIds.contains(c.getId()) && !supervisor;
            boolean reviewer = d.getReviewer() != null && d.getReviewer().getId().equals(me);
            if (!council && !reviewer) continue;
            List<DefenseDTO.MyStudent> rows = students.getOrDefault(d.getTopic().getId(), List.of()).stream().map(r -> {
                DefenseScore cs = myScores.get(d.getId() + ":" + r.getStudent().getId() + ":" + DefenseScoreKind.COUNCIL);
                DefenseScore rs = myScores.get(d.getId() + ":" + r.getStudent().getId() + ":" + DefenseScoreKind.REVIEWER);
                return new DefenseDTO.MyStudent(r.getStudent().getId(), r.getStudent().getUser().getFullName(), r.getStudent().getStudentCode(),
                        cs == null ? null : cs.getScore(), cs == null ? null : cs.getComment(),
                        rs == null ? null : rs.getScore(), rs == null ? null : rs.getComment());
            }).toList();
            out.add(new DefenseDTO.Assignment(d.getId(), c.getId(), c.getName(), c.getLocation(), c.getDefenseAt(), d.getSlotAt(),
                    d.getTopic().getId(), d.getTopic().getTitle(), DefenseService.nameOf(d.getTopic().getLecturer()), council, reviewer,
                    c.getWorkspace().getStatus() == WorkspaceStatus.IN_PROGRESS, rows));
        }
        out.sort(Comparator.comparing((DefenseDTO.Assignment a) -> a.slotAt() == null ? a.defenseAt() : a.slotAt(),
                Comparator.nullsLast(Comparator.naturalOrder())));
        return out;
    }

    @Transactional
    public DefenseDTO.MyStudent score(Long defenseTopicId, Long studentId, DefenseScoreRequest body) {
        Long me = scope.requireCurrentUser().getId();
        defenseTopicRepo.lockById(defenseTopicId);
        DefenseTopic d = defenseTopicRepo.findFull(defenseTopicId).orElseThrow(() -> ApiException.notFound("Không tìm thấy đề tài trong hội đồng."));
        if (d.getCommittee().getWorkspace().getStatus() != WorkspaceStatus.IN_PROGRESS) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Chỉ chấm điểm bảo vệ khi đợt đang thực hiện.");
        }
        if (body.kind() == DefenseScoreKind.COUNCIL) {
            if (!memberRepo.existsByCommittee_IdAndLecturer_Id(d.getCommittee().getId(), me)) {
                throw ApiException.forbidden("Bạn không ở trong hội đồng này.");
            }
            if (d.getTopic().getLecturer() != null && d.getTopic().getLecturer().getId().equals(me)) {
                throw ApiException.forbidden("Người hướng dẫn không chấm hội đồng cho đề tài mình hướng dẫn.");
            }
        } else if (d.getReviewer() == null || !d.getReviewer().getId().equals(me)) {
            throw ApiException.forbidden("Bạn không phải giảng viên phản biện của đề tài này.");
        }
        TopicRegistration reg = regRepo.findByTopic_IdAndApprovedTrue(d.getTopic().getId()).stream()
                .filter(r -> r.getStudent().getId().equals(studentId)).findFirst()
                .orElseThrow(() -> Inputs.badRequest("Sinh viên không thuộc đề tài này."));
        Lecturer grader = lecturerRepo.findById(me).orElseThrow(() -> ApiException.forbidden("Chỉ giảng viên mới chấm được."));

        DefenseScore s = scoreRepo.findByDefenseTopic_IdAndStudent_IdAndGrader_IdAndKind(defenseTopicId, studentId, me, body.kind())
                .orElseGet(DefenseScore::new);
        Double old = s.getScore();
        s.setDefenseTopic(d);
        s.setStudent(reg.getStudent());
        s.setGrader(grader);
        s.setKind(body.kind());
        s.setScore(body.score());
        s.setComment(body.comment());
        s.setGradedAt(LocalDateTime.now());
        scoreRepo.save(s);
        auditLog.log("GRADE_DEFENSE", "DefenseScore", String.valueOf(s.getId()), "defenseTopic=" + defenseTopicId + " student=" + studentId
                + " kind=" + body.kind() + " score=" + (old == null ? "" : old + " -> ") + body.score());
        boolean council = body.kind() == DefenseScoreKind.COUNCIL;
        return new DefenseDTO.MyStudent(studentId, reg.getStudent().getUser().getFullName(), reg.getStudent().getStudentCode(),
                council ? s.getScore() : null, council ? s.getComment() : null, council ? null : s.getScore(), council ? null : s.getComment());
    }

    /** Biên bản / bảng điểm của hội đồng: quản trị khoa (của khoa) và thành viên hội đồng xem được. */
    @Transactional(readOnly = true)
    public DefenseDTO.Minutes minutes(Long committeeId) {
        DefenseCommittee c = committeeRepo.findWithWorkspace(committeeId).orElseThrow(() -> ApiException.notFound("Không tìm thấy hội đồng."));
        User me = scope.requireCurrentUser();
        if (scope.hasRole("ADMIN") || scope.hasRole("DEPARTMENT_ADMIN")) {
            scope.requireDepartmentAccess(c.getWorkspace().getDepartment().getId());
        } else if (!memberRepo.existsByCommittee_IdAndLecturer_Id(committeeId, me.getId())) {
            throw ApiException.forbidden("Chỉ thành viên hội đồng và quản trị khoa xem được biên bản.");
        }
        DefenseDTO.Committee committee = defenseService.toDtos(List.of(c)).get(0);
        List<DefenseCommitteeMember> members = memberRepo.findByCommitteeIds(List.of(committeeId));
        List<DefenseTopic> topics = defenseTopicRepo.findByCommitteeIds(List.of(committeeId));
        Map<Long, List<TopicRegistration>> students = approvedByTopic(topics);
        Map<String, List<DefenseScore>> scores = topics.isEmpty() ? Map.of()
                : scoreRepo.findByDefenseTopicIds(topics.stream().map(DefenseTopic::getId).toList()).stream()
                .collect(Collectors.groupingBy(s -> s.getDefenseTopic().getId() + ":" + s.getStudent().getId()));

        List<DefenseDTO.MinutesTopic> out = new ArrayList<>();
        for (DefenseTopic d : topics) {
            out.add(new DefenseDTO.MinutesTopic(DefenseService.row(d),
                    sheets(d, students.getOrDefault(d.getTopic().getId(), List.of()), members, scores)));
        }
        return new DefenseDTO.Minutes(committee, c.getWorkspace().getName(), c.getWorkspace().getDepartment().getName(), FORMULA, out);
    }

    /** Sinh viên: lịch bảo vệ của đề tài mình đã được duyệt. */
    @Transactional(readOnly = true)
    public List<DefenseDTO.Schedule> schedule() {
        Long me = scope.requireCurrentUser().getId();
        List<Long> topicIds = regRepo.findApprovedTopicIdsOfStudent(me);
        if (topicIds.isEmpty()) return List.of();
        List<DefenseTopic> topics = defenseTopicRepo.findByTopicIds(topicIds);
        if (topics.isEmpty()) return List.of();
        Map<Long, List<DefenseCommitteeMember>> members = memberRepo.findByCommitteeIds(
                topics.stream().map(d -> d.getCommittee().getId()).collect(Collectors.toSet())).stream()
                .collect(Collectors.groupingBy(m -> m.getCommittee().getId()));
        return topics.stream().map(d -> new DefenseDTO.Schedule(d.getCommittee().getId(), d.getCommittee().getName(),
                d.getCommittee().getLocation(), d.getCommittee().getDefenseAt(), d.getSlotAt(), d.getTopic().getId(), d.getTopic().getTitle(),
                DefenseService.nameOf(d.getReviewer()),
                members.getOrDefault(d.getCommittee().getId(), List.of()).stream().map(DefenseService::member).toList())).toList();
    }

    /**
     * P5-C5 — kết quả bảo vệ của một đề tài cho hồ sơ đồ án (người gọi đã kiểm quyền với đề tài). Chưa xếp hội đồng thì rỗng.
     */
    @Transactional(readOnly = true)
    public java.util.Optional<DefenseDTO.TopicResult> forTopic(Long topicId, List<TopicRegistration> regs) {
        List<DefenseTopic> found = defenseTopicRepo.findByTopicIds(List.of(topicId));
        if (found.isEmpty()) return java.util.Optional.empty();
        DefenseTopic d = found.get(0);
        List<DefenseCommitteeMember> members = memberRepo.findByCommitteeIds(List.of(d.getCommittee().getId()));
        Map<String, List<DefenseScore>> scores = scoreRepo.findByDefenseTopicIds(List.of(d.getId())).stream()
                .collect(Collectors.groupingBy(s -> d.getId() + ":" + s.getStudent().getId()));
        DefenseCommittee c = d.getCommittee();
        return java.util.Optional.of(new DefenseDTO.TopicResult(c.getName(), c.getLocation(), c.getDefenseAt(), d.getSlotAt(),
                DefenseService.nameOf(d.getReviewer()), members.stream().map(DefenseService::member).toList(), FORMULA,
                sheets(d, regs, members, scores)));
    }

    private List<DefenseDTO.StudentSheet> sheets(DefenseTopic d, List<TopicRegistration> regs, List<DefenseCommitteeMember> members,
                                                 Map<String, List<DefenseScore>> scores) {
        List<DefenseDTO.StudentSheet> sheets = new ArrayList<>();
        for (TopicRegistration r : regs) {
            List<DefenseScore> mine = scores.getOrDefault(d.getId() + ":" + r.getStudent().getId(), List.of());
            DefenseScore rev = mine.stream().filter(s -> s.getKind() == DefenseScoreKind.REVIEWER).findFirst().orElse(null);
            Map<Long, DefenseScore> councilBy = mine.stream().filter(s -> s.getKind() == DefenseScoreKind.COUNCIL)
                    .collect(Collectors.toMap(s -> s.getGrader().getId(), s -> s, (a, b) -> a));
            List<DefenseDTO.CouncilScore> council = members.stream().map(m -> {
                DefenseScore s = councilBy.get(m.getLecturer().getId());
                return new DefenseDTO.CouncilScore(m.getLecturer().getId(), m.getLecturer().getUser().getFullName(), m.getRole().label(),
                        s == null ? null : s.getScore(), s == null ? null : s.getComment());
            }).toList();
            Double councilAvg = average(council.stream().map(DefenseDTO.CouncilScore::score).toList());
            Double reviewer = rev == null ? null : rev.getScore();
            Double finalScore = average(java.util.Arrays.asList(r.getScore(), reviewer, councilAvg));
            sheets.add(new DefenseDTO.StudentSheet(r.getStudent().getId(), r.getStudent().getUser().getFullName(), r.getStudent().getStudentCode(),
                    r.getScore(), reviewer, rev == null ? null : rev.getComment(), council, councilAvg, finalScore));
        }
        return sheets;
    }

    private Map<Long, List<TopicRegistration>> approvedByTopic(java.util.Collection<DefenseTopic> topics) {
        if (topics.isEmpty()) return Map.of();
        return regRepo.findApprovedWithStudentsByTopicIds(topics.stream().map(d -> d.getTopic().getId()).toList()).stream()
                .collect(Collectors.groupingBy(r -> r.getTopic().getId()));
    }

    static Double average(List<Double> values) {
        List<Double> present = values.stream().filter(java.util.Objects::nonNull).toList();
        if (present.isEmpty()) return null;
        return Math.round(present.stream().mapToDouble(Double::doubleValue).sum() / present.size() * 100) / 100.0;
    }
}

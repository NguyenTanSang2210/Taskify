package com.taskify.service;

import com.taskify.dto.request.DefenseCommitteeRequest;
import com.taskify.dto.request.DefenseMembersRequest;
import com.taskify.dto.request.DefenseTopicRequest;
import com.taskify.dto.response.DefenseDTO;
import com.taskify.entity.DefenseCommittee;
import com.taskify.entity.DefenseCommitteeMember;
import com.taskify.entity.DefenseTopic;
import com.taskify.entity.Lecturer;
import com.taskify.entity.Topic;
import com.taskify.entity.Workspace;
import com.taskify.entity.enums.DefenseRole;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.exception.ApiException;
import com.taskify.exception.ErrorCodes;
import com.taskify.repository.DefenseCommitteeMemberRepository;
import com.taskify.repository.DefenseCommitteeRepository;
import com.taskify.repository.DefenseScoreRepository;
import com.taskify.repository.DefenseTopicRepository;
import com.taskify.repository.LecturerRepository;
import com.taskify.repository.TopicRepository;
import com.taskify.repository.WorkspaceRepository;
import com.taskify.util.Inputs;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * P5-B4 — quản trị khoa lập hội đồng bảo vệ cho một đợt: thông tin hội đồng, thành viên (3–7 người, đúng một chủ
 * tịch, một thư ký), xếp đề tài kèm giảng viên phản biện (không phải người hướng dẫn) và giờ bảo vệ. Khi hội đồng đã
 * có điểm thì không đổi thành viên, không gỡ đề tài, không xóa hội đồng nữa. Việc chấm điểm ở {@link DefenseScoreService}.
 */
@Service
@SuppressWarnings("null")
public class DefenseService {

    private final DefenseCommitteeRepository committeeRepo;
    private final DefenseCommitteeMemberRepository memberRepo;
    private final DefenseTopicRepository defenseTopicRepo;
    private final DefenseScoreRepository scoreRepo;
    private final WorkspaceRepository workspaceRepo;
    private final TopicRepository topicRepo;
    private final LecturerRepository lecturerRepo;
    private final SecurityScopeService scope;
    private final AuditLogService auditLog;
    private final NotificationService notifications;

    public DefenseService(DefenseCommitteeRepository committeeRepo, DefenseCommitteeMemberRepository memberRepo,
                          DefenseTopicRepository defenseTopicRepo, DefenseScoreRepository scoreRepo, WorkspaceRepository workspaceRepo,
                          TopicRepository topicRepo, LecturerRepository lecturerRepo, SecurityScopeService scope,
                          AuditLogService auditLog, NotificationService notifications) {
        this.committeeRepo = committeeRepo;
        this.memberRepo = memberRepo;
        this.defenseTopicRepo = defenseTopicRepo;
        this.scoreRepo = scoreRepo;
        this.workspaceRepo = workspaceRepo;
        this.topicRepo = topicRepo;
        this.lecturerRepo = lecturerRepo;
        this.scope = scope;
        this.auditLog = auditLog;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public DefenseDTO.WorkspaceCommittees list(Long workspaceId) {
        Workspace w = workspaceRepo.findById(workspaceId).orElseThrow(() -> ApiException.notFound("Không tìm thấy đợt."));
        scope.requireDepartmentAccess(w.getDepartment().getId());
        List<DefenseCommittee> committees = committeeRepo.findByWorkspace(workspaceId);
        List<DefenseDTO.Committee> dtos = toDtos(committees);
        Set<Long> assigned = dtos.stream().flatMap(c -> c.topics().stream()).map(DefenseDTO.TopicRow::topicId).collect(Collectors.toSet());
        List<DefenseDTO.TopicOption> unassigned = topicRepo.findByWorkspaceWithLecturer(workspaceId).stream()
                .filter(t -> !assigned.contains(t.getId()))
                .map(t -> new DefenseDTO.TopicOption(t.getId(), t.getTitle(), nameOf(t.getLecturer())))
                .toList();
        return new DefenseDTO.WorkspaceCommittees(workspaceId, w.getStatus().name(), dtos, unassigned);
    }

    @Transactional
    public DefenseDTO.Committee create(DefenseCommitteeRequest body) {
        Workspace w = workspaceRepo.findById(body.workspaceId()).orElseThrow(() -> ApiException.notFound("Không tìm thấy đợt."));
        scope.requireDepartmentAccess(w.getDepartment().getId());
        requireEditable(w);
        DefenseCommittee c = new DefenseCommittee();
        c.setWorkspace(w);
        apply(c, body);
        c.setCreatedAt(LocalDateTime.now());
        c = committeeRepo.save(c);
        auditLog.log("CREATE_DEFENSE_COMMITTEE", "DefenseCommittee", c.getId().toString(), "workspace=" + w.getId());
        return toDtos(List.of(c)).get(0);
    }

    @Transactional
    public DefenseDTO.Committee update(Long id, DefenseCommitteeRequest body) {
        DefenseCommittee c = load(id);
        apply(c, body);
        committeeRepo.save(c);
        auditLog.log("UPDATE_DEFENSE_COMMITTEE", "DefenseCommittee", id.toString(), "updated");
        return toDtos(List.of(c)).get(0);
    }

    @Transactional
    public void delete(Long id) {
        DefenseCommittee c = load(id);
        if (scoreRepo.existsForCommittee(id)) throw Inputs.badRequest("Hội đồng đã có điểm nên không xóa được.");
        committeeRepo.delete(c);
        auditLog.log("DELETE_DEFENSE_COMMITTEE", "DefenseCommittee", id.toString(), "deleted");
    }

    @Transactional
    public DefenseDTO.Committee setMembers(Long id, DefenseMembersRequest body) {
        DefenseCommittee c = load(id);
        if (scoreRepo.existsForCommittee(id)) throw Inputs.badRequest("Hội đồng đã có điểm nên không đổi thành viên được.");
        Set<Long> seen = new HashSet<>();
        for (DefenseMembersRequest.Item item : body.members()) {
            if (!seen.add(item.lecturerId())) throw Inputs.badRequest("Một giảng viên chỉ giữ một vai trò trong hội đồng.");
        }
        long chairs = body.members().stream().filter(i -> i.role() == DefenseRole.CHAIR).count();
        long secretaries = body.members().stream().filter(i -> i.role() == DefenseRole.SECRETARY).count();
        if (chairs != 1 || secretaries != 1) throw Inputs.badRequest("Hội đồng cần đúng một chủ tịch và một thư ký.");

        Long deptId = c.getWorkspace().getDepartment().getId();
        Map<Long, Lecturer> lecturers = lecturerRepo.findAllById(seen).stream().collect(Collectors.toMap(Lecturer::getId, l -> l));
        for (Long lid : seen) {
            Lecturer l = lecturers.get(lid);
            if (l == null || l.getDepartment() == null || !deptId.equals(l.getDepartment().getId())) {
                throw Inputs.badRequest("Thành viên hội đồng phải là giảng viên của khoa.");
            }
        }
        memberRepo.deleteByCommittee(id);
        DefenseCommittee ref = committeeRepo.getReferenceById(id);
        for (DefenseMembersRequest.Item item : body.members()) {
            DefenseCommitteeMember m = new DefenseCommitteeMember();
            m.setCommittee(ref);
            m.setLecturer(lecturers.get(item.lecturerId()));
            m.setRole(item.role());
            memberRepo.save(m);
            notifications.notify(m.getLecturer().getUser(), "Bạn ở trong hội đồng bảo vệ",
                    "Vai trò " + item.role().label().toLowerCase() + " của \"" + c.getName() + "\".", "DEFENSE", id, "/defense");
        }
        auditLog.log("SET_DEFENSE_MEMBERS", "DefenseCommittee", id.toString(), "members=" + seen);
        return toDtos(List.of(load(id))).get(0);
    }

    @Transactional
    public DefenseDTO.Committee addTopic(Long committeeId, DefenseTopicRequest body) {
        DefenseCommittee c = load(committeeId);
        Topic topic = topicRepo.findById(body.topicId()).orElseThrow(() -> ApiException.notFound("Không tìm thấy đề tài."));
        if (topic.getWorkspace() == null || !topic.getWorkspace().getId().equals(c.getWorkspace().getId())) {
            throw Inputs.badRequest("Đề tài không thuộc đợt của hội đồng.");
        }
        if (defenseTopicRepo.existsByTopic_Id(topic.getId())) throw Inputs.badRequest("Đề tài đã được xếp vào một hội đồng.");
        DefenseTopic d = new DefenseTopic();
        d.setCommittee(c);
        d.setTopic(topic);
        applyTopic(d, body);
        defenseTopicRepo.save(d);
        auditLog.log("ADD_DEFENSE_TOPIC", "DefenseCommittee", committeeId.toString(), "topic=" + topic.getId());
        return toDtos(List.of(c)).get(0);
    }

    @Transactional
    public DefenseDTO.Committee updateTopic(Long defenseTopicId, DefenseTopicRequest body) {
        DefenseTopic d = loadTopic(defenseTopicId);
        Long oldReviewer = d.getReviewer() == null ? null : d.getReviewer().getId();
        if (oldReviewer != null && !oldReviewer.equals(body.reviewerId()) && scoreRepo.existsByDefenseTopic_Id(defenseTopicId)) {
            throw Inputs.badRequest("Đề tài đã có điểm nên không đổi giảng viên phản biện được.");
        }
        applyTopic(d, body);
        defenseTopicRepo.save(d);
        auditLog.log("UPDATE_DEFENSE_TOPIC", "DefenseTopic", defenseTopicId.toString(), "reviewer=" + body.reviewerId());
        return toDtos(List.of(d.getCommittee())).get(0);
    }

    @Transactional
    public DefenseDTO.Committee removeTopic(Long defenseTopicId) {
        DefenseTopic d = loadTopic(defenseTopicId);
        if (scoreRepo.existsByDefenseTopic_Id(defenseTopicId)) throw Inputs.badRequest("Đề tài đã có điểm bảo vệ nên không gỡ được.");
        DefenseCommittee c = d.getCommittee();
        defenseTopicRepo.delete(d);
        defenseTopicRepo.flush();
        auditLog.log("REMOVE_DEFENSE_TOPIC", "DefenseCommittee", c.getId().toString(), "topic=" + d.getTopic().getId());
        return toDtos(List.of(c)).get(0);
    }

    /** Dựng DTO cho nhiều hội đồng với số câu SQL cố định (thành viên, đề tài, có điểm chưa). */
    List<DefenseDTO.Committee> toDtos(List<DefenseCommittee> committees) {
        if (committees.isEmpty()) return List.of();
        List<Long> ids = committees.stream().map(DefenseCommittee::getId).toList();
        Map<Long, List<DefenseCommitteeMember>> members = memberRepo.findByCommitteeIds(ids).stream()
                .collect(Collectors.groupingBy(m -> m.getCommittee().getId()));
        List<DefenseTopic> topics = defenseTopicRepo.findByCommitteeIds(ids);
        Set<Long> scored = scoreRepo.findByDefenseTopicIds(topics.isEmpty() ? List.of(-1L) : topics.stream().map(DefenseTopic::getId).toList())
                .stream().map(s -> s.getDefenseTopic().getCommittee().getId()).collect(Collectors.toSet());
        Map<Long, List<DefenseTopic>> topicsBy = topics.stream().collect(Collectors.groupingBy(t -> t.getCommittee().getId()));
        return committees.stream().map(c -> new DefenseDTO.Committee(c.getId(), c.getWorkspace().getId(), c.getName(), c.getLocation(),
                c.getDefenseAt(), scored.contains(c.getId()),
                members.getOrDefault(c.getId(), List.of()).stream().map(DefenseService::member).toList(),
                topicsBy.getOrDefault(c.getId(), List.of()).stream().map(DefenseService::row).toList())).toList();
    }

    static DefenseDTO.Member member(DefenseCommitteeMember m) {
        return new DefenseDTO.Member(m.getLecturer().getId(), m.getLecturer().getUser().getFullName(), m.getRole().name(), m.getRole().label());
    }

    static DefenseDTO.TopicRow row(DefenseTopic d) {
        Lecturer sup = d.getTopic().getLecturer();
        return new DefenseDTO.TopicRow(d.getId(), d.getTopic().getId(), d.getTopic().getTitle(), sup == null ? null : sup.getId(),
                nameOf(sup), d.getReviewer() == null ? null : d.getReviewer().getId(), nameOf(d.getReviewer()), d.getSlotAt());
    }

    static String nameOf(Lecturer l) {
        return l == null || l.getUser() == null ? null : l.getUser().getFullName();
    }

    private void apply(DefenseCommittee c, DefenseCommitteeRequest body) {
        c.setName(body.name());
        c.setLocation(body.location());
        c.setDefenseAt(body.defenseAt());
    }

    private void applyTopic(DefenseTopic d, DefenseTopicRequest body) {
        if (body.reviewerId() == null) {
            d.setReviewer(null);
        } else {
            Lecturer r = lecturerRepo.findById(body.reviewerId()).orElseThrow(() -> ApiException.notFound("Không tìm thấy giảng viên phản biện."));
            Long deptId = d.getCommittee().getWorkspace().getDepartment().getId();
            if (r.getDepartment() == null || !deptId.equals(r.getDepartment().getId())) {
                throw Inputs.badRequest("Giảng viên phản biện phải thuộc khoa.");
            }
            if (d.getTopic().getLecturer() != null && r.getId().equals(d.getTopic().getLecturer().getId())) {
                throw Inputs.badRequest("Giảng viên phản biện không được là người hướng dẫn đề tài.");
            }
            d.setReviewer(r);
        }
        d.setSlotAt(body.slotAt());
    }

    private DefenseCommittee load(Long id) {
        DefenseCommittee c = committeeRepo.findWithWorkspace(id).orElseThrow(() -> ApiException.notFound("Không tìm thấy hội đồng."));
        scope.requireDepartmentAccess(c.getWorkspace().getDepartment().getId());
        requireEditable(c.getWorkspace());
        return c;
    }

    private DefenseTopic loadTopic(Long id) {
        DefenseTopic d = defenseTopicRepo.findFull(id).orElseThrow(() -> ApiException.notFound("Không tìm thấy đề tài trong hội đồng."));
        load(d.getCommittee().getId());
        return d;
    }

    private static void requireEditable(Workspace w) {
        if (w.getStatus() == WorkspaceStatus.DRAFT || w.getStatus() == WorkspaceStatus.CLOSED) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Chỉ lập hội đồng khi đợt đã mở và chưa kết thúc.");
        }
    }
}

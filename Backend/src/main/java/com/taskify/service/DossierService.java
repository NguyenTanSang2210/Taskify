package com.taskify.service;

import com.taskify.dto.response.DefenseDTO;
import com.taskify.dto.response.DossierDTO;
import com.taskify.dto.response.MilestoneBoardDTO;
import com.taskify.entity.ProgressReport;
import com.taskify.entity.Topic;
import com.taskify.entity.TopicRegistration;
import com.taskify.entity.User;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.repository.ProgressReportRepository;
import com.taskify.repository.TopicRegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/**
 * P5-C5 — hồ sơ đồ án: thành viên đề tài (GV hướng dẫn, quản trị khoa, sinh viên đã được duyệt) xem / in được.
 * Sinh viên chỉ thấy dòng của mình; điểm bảo vệ chỉ hiện cho sinh viên khi đợt đồ án đã đóng.
 */
@Service
public class DossierService {

    private final TopicAccessService topicAccess;
    private final SecurityScopeService scope;
    private final TopicRegistrationRepository regRepo;
    private final ProgressReportRepository progressRepo;
    private final MilestoneGradeService milestoneGrades;
    private final DefenseScoreService defenseScores;

    public DossierService(TopicAccessService topicAccess, SecurityScopeService scope, TopicRegistrationRepository regRepo,
                          ProgressReportRepository progressRepo, MilestoneGradeService milestoneGrades,
                          DefenseScoreService defenseScores) {
        this.topicAccess = topicAccess;
        this.scope = scope;
        this.regRepo = regRepo;
        this.progressRepo = progressRepo;
        this.milestoneGrades = milestoneGrades;
        this.defenseScores = defenseScores;
    }

    @Transactional(readOnly = true)
    public DossierDTO get(Long topicId) {
        Topic topic = topicAccess.loadTopicOr404(topicId);
        topicAccess.requireMember(topic);
        User me = scope.requireCurrentUser();
        boolean owner = topicAccess.isOwner(topic, me);

        List<TopicRegistration> regs = regRepo.findApprovedWithStudentsByTopicIds(List.of(topicId)).stream()
                .filter(r -> owner || r.getStudent().getId().equals(me.getId()))
                .sorted(Comparator.comparing(r -> r.getStudent().getStudentCode(), Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
        List<DossierDTO.StudentInfo> students = regs.stream().map(r -> new DossierDTO.StudentInfo(r.getStudent().getId(),
                r.getStudent().getUser().getFullName(), r.getStudent().getStudentCode(), r.getStudent().getClassName(),
                r.getScore(), r.getFeedback())).toList();
        String teamName = regs.stream().map(TopicRegistration::getTeam).filter(Objects::nonNull).map(t -> t.getName())
                .findFirst().orElse(null);

        List<DossierDTO.Report> reports = progressRepo.findByTopic_IdOrderByCreatedAtAsc(topicId).stream()
                .filter(p -> owner || p.getStudent().getId().equals(me.getId()))
                .map(DossierService::report).toList();

        MilestoneBoardDTO board = milestoneGrades.board(topicId);

        boolean closed = topic.getWorkspace() != null && topic.getWorkspace().getStatus() == WorkspaceStatus.CLOSED;
        boolean hideScores = !owner && !closed;
        DefenseDTO.TopicResult defense = defenseScores.forTopic(topicId, regs)
                .map(d -> hideScores ? withoutScores(d) : d).orElse(null);

        var ws = topic.getWorkspace();
        var info = new DossierDTO.TopicInfo(topic.getId(), topic.getTitle(), topic.getDescription(),
                topic.getStatus() == null ? null : topic.getStatus().name(), ws == null ? null : ws.getName(),
                ws == null || ws.getDepartment() == null ? null : ws.getDepartment().getName(),
                topic.getLecturer() == null ? null : topic.getLecturer().getUser().getFullName(), teamName);
        return new DossierDTO(LocalDateTime.now(), me.getFullName(), info, students, board, reports, defense,
                defense != null && hideScores);
    }

    private static DossierDTO.Report report(ProgressReport p) {
        return new DossierDTO.Report(p.getId(), p.getTitle(), p.getStudent().getUser().getFullName(), p.getCreatedAt(),
                p.getStatus() == null ? null : p.getStatus().name(), p.getMilestone() == null ? null : p.getMilestone().getTitle(),
                p.getLecturerComment());
    }

    private static DefenseDTO.TopicResult withoutScores(DefenseDTO.TopicResult d) {
        return new DefenseDTO.TopicResult(d.committeeName(), d.location(), d.defenseAt(), d.slotAt(), d.reviewerName(),
                d.members(), d.formula(), List.of());
    }
}

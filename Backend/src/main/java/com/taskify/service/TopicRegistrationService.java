package com.taskify.service;

import com.taskify.dto.TopicRegistrationDTO;
import com.taskify.entity.*;
import com.taskify.entity.enums.EmailCategory;
import com.taskify.entity.enums.TopicStatus;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.exception.ApiException;
import com.taskify.exception.ErrorCodes;
import com.taskify.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class TopicRegistrationService {

    private final TopicRepository topicRepo;
    private final StudentRepository studentRepo;
    private final TopicRegistrationRepository regRepo;
    private final LecturerRepository lecturerRepo;
    private final UserRepository userRepo;
    private final EventPublisher eventPublisher;
    private final NotificationService notifications;
    private final AuditLogService auditLogService;
    private final NotificationMailer mailer;
    private final SecurityScopeService scope;
    private final WorkspaceClassRepository workspaceClassRepo;
    private final GradeService gradeService;
    private final TeamService teamService;

    public TopicRegistrationService(TopicRepository topicRepo, StudentRepository studentRepo,
                                    TopicRegistrationRepository regRepo,
                                    LecturerRepository lecturerRepo,
                                    UserRepository userRepo,
                                    EventPublisher eventPublisher,
                                    NotificationService notifications,
                                    AuditLogService auditLogService,
                                    NotificationMailer mailer,
                                    SecurityScopeService scope,
                                    WorkspaceClassRepository workspaceClassRepo,
                                    GradeService gradeService,
                                    TeamService teamService) {
        this.topicRepo = topicRepo;
        this.studentRepo = studentRepo;
        this.regRepo = regRepo;
        this.lecturerRepo = lecturerRepo;
        this.userRepo = userRepo;
        this.eventPublisher = eventPublisher;
        this.notifications = notifications;
        this.auditLogService = auditLogService;
        this.mailer = mailer;
        this.scope = scope;
        this.workspaceClassRepo = workspaceClassRepo;
        this.gradeService = gradeService;
        this.teamService = teamService;
    }

    @Transactional
    public TopicRegistrationDTO registerTopic(Long studentId, Long topicId) {
        Long currentUserId = scope.requireCurrentUser().getId();
        if (!currentUserId.equals(studentId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập dữ liệu này.");
        }

        Topic topic = topicRepo.findById(topicId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đề tài"));

        if (topic.getStatus() == TopicStatus.FULL) {
            throw ApiException.badRequest(ErrorCodes.TOPIC_FULL, "Đề tài đã đủ số sinh viên");
        }
        if (topic.getStatus() != TopicStatus.OPEN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đề tài không mở đăng ký");
        }
        if (topic.getWorkspace() == null || topic.getWorkspace().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đề tài chưa thuộc đợt nào.");
        }
        
        if (topic.getWorkspace().getStatus() != WorkspaceStatus.OPEN_REGISTRATION) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Đợt chưa mở đăng ký.");
        }

        // khóa dòng sinh viên: bấm "Đăng ký" hai lần cùng lúc thì lần sau thấy đăng ký đã có (thông báo rõ ràng)
        Student student = studentRepo.findByIdForUpdate(studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sinh viên"));
        
        if (student.getAcademicClass() == null || student.getAcademicClass().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sinh viên chưa được xếp lớp.");
        }
        if (!workspaceClassRepo.existsByWorkspace_IdAndAcademicClass_IdAndActiveTrue(topic.getWorkspace().getId(), student.getAcademicClass().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Lớp của bạn không thuộc đợt của đề tài này.");
        }
        if (topic.getWorkspace().isPreferenceMode()) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Đợt này xếp đề tài theo nguyện vọng. Hãy nộp nguyện vọng ở trang Đăng ký của tôi.");
        }
        if (topic.getWorkspace().isTeamMode()) {
            return registerTeam(student, topic);
        }
        requireFreeToRegister(student, topic, true);
        
        if (regRepo.countByTopic_IdAndApprovedTrue(topicId) >= topic.effectiveCapacity()) {
            throw ApiException.badRequest(ErrorCodes.TOPIC_FULL, "Đề tài đã đủ số sinh viên");
        }

        TopicRegistration reg = new TopicRegistration();
        reg.setTopic(topic);
        reg.setStudent(student);
        reg.setApproved(null); // pending approval
        reg.setRegisteredAt(LocalDateTime.now());

        TopicRegistration saved = regRepo.save(reg);
        eventPublisher.registrationChanged(saved, "REGISTRATION_CREATED");
        auditLogService.log("REGISTER_TOPIC", "TopicRegistration", saved.getId().toString(), "Student " + student.getStudentCode() + " registered topic " + topic.getId());
        return new TopicRegistrationDTO(saved);
    }

    /**
     * P5-B1: đợt đăng ký theo nhóm — nhóm trưởng đăng ký cho cả nhóm, mỗi thành viên một dòng cùng team_id
     * (điểm vẫn chấm riêng từng người). Đề tài phải còn đủ chỗ cho cả nhóm.
     */
    private TopicRegistrationDTO registerTeam(Student leader, Topic topic) {
        Team team = teamService.teamOf(leader.getId(), topic.getWorkspace().getId());
        if (team == null) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Đợt này đăng ký theo nhóm. Hãy lập nhóm (có thể một mình) trước khi đăng ký.");
        }
        if (!team.getLeader().getId().equals(leader.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ nhóm trưởng mới đăng ký đề tài cho nhóm.");
        }
        List<Student> members = teamService.membersOf(team.getId());
        for (Student m : members) {
            requireFreeToRegister(m, topic, m.getId().equals(leader.getId()));
        }
        long free = topic.effectiveCapacity() - regRepo.countByTopic_IdAndApprovedTrue(topic.getId());
        if (members.size() > free) {
            throw ApiException.badRequest(ErrorCodes.TOPIC_FULL, "Đề tài còn " + Math.max(free, 0) + " chỗ, nhóm có " + members.size() + " người.");
        }

        LocalDateTime now = LocalDateTime.now();
        TopicRegistration leaderReg = null;
        for (Student m : members) {
            TopicRegistration reg = new TopicRegistration();
            reg.setTopic(topic);
            reg.setStudent(m);
            reg.setTeam(team);
            reg.setApproved(null);
            reg.setRegisteredAt(now);
            TopicRegistration saved = regRepo.save(reg);
            eventPublisher.registrationChanged(saved, "REGISTRATION_CREATED");
            if (m.getId().equals(leader.getId())) {
                leaderReg = saved;
            } else {
                sendNotification(m.getUser(), "Nhóm đã đăng ký đề tài",
                        "Nhóm \"" + team.getName() + "\" đã đăng ký đề tài \"" + topic.getTitle() + "\".", saved.getId());
            }
        }
        auditLogService.log("REGISTER_TOPIC", "TopicRegistration", leaderReg.getId().toString(),
                "Team " + team.getId() + " (" + members.size() + " students) registered topic " + topic.getId());
        return new TopicRegistrationDTO(leaderReg);
    }

    /** Sinh viên chưa có đề tài được duyệt / đăng ký đang chờ trong đợt, và chưa từng đăng ký đề tài này. */
    private void requireFreeToRegister(Student s, Topic topic, boolean self) {
        Long workspaceId = topic.getWorkspace().getId();
        String who = self ? "Bạn" : s.getUser().getFullName();
        if (regRepo.existsByStudent_IdAndTopic_Workspace_IdAndApprovedTrue(s.getId(), workspaceId)) {
            throw ApiException.badRequest(ErrorCodes.DUPLICATE_REGISTRATION, who + " đã có đề tài được duyệt trong đợt này.");
        }
        if (regRepo.existsByStudent_IdAndTopic_Workspace_IdAndApprovedIsNull(s.getId(), workspaceId)) {
            throw ApiException.badRequest(ErrorCodes.DUPLICATE_REGISTRATION, who + " đang có một đăng ký chờ duyệt trong đợt này.");
        }
        if (regRepo.findTopByStudent_IdAndTopic_IdOrderByRegisteredAtDesc(s.getId(), topic.getId()).isPresent()) {
            throw ApiException.badRequest(ErrorCodes.DUPLICATE_REGISTRATION, who + " đã đăng ký đề tài này rồi.");
        }
    }

    /** Các dòng đăng ký đi cùng nhau khi duyệt / từ chối / hủy: cả nhóm nếu là đăng ký nhóm, không thì chỉ dòng này. */
    private List<TopicRegistration> groupOf(TopicRegistration reg) {
        if (reg.getTeam() == null) return List.of(reg);
        return regRepo.findByTeam_IdAndTopic_Id(reg.getTeam().getId(), reg.getTopic().getId());
    }

    @Transactional(readOnly = true)
    public List<TopicRegistrationDTO> getRegistrations(Long topicId) {
        Topic topic = topicRepo.findById(topicId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đề tài."));
        List<TopicRegistration> list;
        if (scope.hasRole("ADMIN")) {
            list = regRepo.findByTopic_Id(topicId);
        } else if (scope.hasRole("DEPARTMENT_ADMIN")) {
            if (topic.getWorkspace() == null || topic.getWorkspace().getDepartment() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đề tài chưa thuộc đợt/khoa nào.");
            }
            scope.requireDepartmentAccess(topic.getWorkspace().getDepartment().getId());
            list = regRepo.findByTopic_Id(topicId);
        } else {
            Long currentUserId = scope.requireCurrentUser().getId();
            if (topic.getLecturer() == null || topic.getLecturer().getId() == null || !currentUserId.equals(topic.getLecturer().getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập dữ liệu này.");
            }
            list = regRepo.findByTopic_Id(topicId);
        }
        return list.stream().map(reg -> gradeService.describe(reg, true)).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TopicRegistrationDTO> myRegistrations(Long studentId) {
        Long currentUserId = scope.requireCurrentUser().getId();
        if (!currentUserId.equals(studentId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập dữ liệu này.");
        }
        return regRepo.findByStudent_IdOrderByRegisteredAtDesc(studentId).stream()
                .map(reg -> gradeService.describe(reg, false))
                .collect(Collectors.toList());
    }

    @Transactional
    public TopicRegistrationDTO approve(Long regId) {
        TopicRegistration reg = findRegistration(regId);
        Long currentUserId = scope.requireCurrentUser().getId();
        if (reg.getTopic() == null || reg.getTopic().getLecturer() == null || reg.getTopic().getLecturer().getId() == null || !currentUserId.equals(reg.getTopic().getLecturer().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập dữ liệu này.");
        }
        if (Boolean.TRUE.equals(reg.getApproved())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đăng ký này đã được duyệt");
        }

        // Nhiều SV/đề tài (D-01 = B): khóa dòng đề tài để 2 lượt duyệt đồng thời không vượt capacity
        Long topicId = reg.getTopic().getId();
        Topic topic = topicRepo.findByIdForUpdate(topicId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đề tài"));
        if (reg.getTopic().getWorkspace() == null || reg.getTopic().getWorkspace().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đề tài chưa thuộc đợt nào.");
        }
        
        if (!reg.getTopic().getWorkspace().getStatus().allowsRegistrationReview()) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Đợt không ở giai đoạn duyệt đăng ký.");
        }
        
        // Đăng ký nhóm: duyệt cả nhóm một lần, đề tài phải còn đủ chỗ cho mọi thành viên chưa được duyệt
        List<TopicRegistration> group = groupOf(reg).stream().filter(r -> !Boolean.TRUE.equals(r.getApproved())).toList();
        if (regRepo.countByTopic_IdAndApprovedTrue(topicId) + group.size() > topic.effectiveCapacity()) {
            throw ApiException.badRequest(ErrorCodes.TOPIC_FULL, group.size() > 1
                    ? "Đề tài không còn đủ chỗ cho cả nhóm " + group.size() + " người."
                    : "Đề tài đã đủ số sinh viên");
        }

        Lecturer reviewer = currentReviewer();
        TopicRegistration result = reg;
        for (TopicRegistration r : group) {
            r.setApproved(true);
            r.setRejectReason(null);
            if (reviewer != null) {
                r.setReviewer(reviewer);
                r.setReviewedAt(LocalDateTime.now());
            }
            TopicRegistration saved = regRepo.save(r);
            if (saved.getId().equals(reg.getId())) result = saved;
            eventPublisher.registrationChanged(saved, "REGISTRATION_UPDATED");
            sendNotification(saved.getStudent().getUser(), "Đăng ký đề tài đã được duyệt",
                    "Đề tài \"" + topic.getTitle() + "\" đã được giảng viên duyệt.", saved.getId());
            auditLogService.log("APPROVE_REGISTRATION", "TopicRegistration", saved.getId().toString(), "Approved registration for topic " + topic.getId());
            sendMail(saved.getStudent().getUser(), EmailTemplates.registrationApproved(topic.getTitle()));
        }
        refreshCapacityStatus(topic);
        return new TopicRegistrationDTO(result);
    }

    @Transactional
    public TopicRegistrationDTO reject(Long regId, String reason) {
        TopicRegistration reg = findRegistration(regId);
        Long currentUserId = scope.requireCurrentUser().getId();
        if (reg.getTopic() == null || reg.getTopic().getLecturer() == null || reg.getTopic().getLecturer().getId() == null || !currentUserId.equals(reg.getTopic().getLecturer().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập dữ liệu này.");
        }
        
        if (reg.getTopic().getWorkspace() == null || reg.getTopic().getWorkspace().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đề tài chưa thuộc đợt nào.");
        }
        
        if (!reg.getTopic().getWorkspace().getStatus().allowsRegistrationReview()) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Đợt không ở giai đoạn duyệt đăng ký.");
        }

        // Đăng ký nhóm: từ chối cả nhóm cùng lý do
        List<TopicRegistration> group = groupOf(reg).stream().filter(r -> r.getId().equals(reg.getId()) || !Boolean.FALSE.equals(r.getApproved())).toList();
        Lecturer reviewer = currentReviewer();
        String msg = (reason != null && !reason.isBlank()) ? ("Lý do: " + reason) : "Giảng viên không ghi lý do.";
        TopicRegistration result = reg;
        for (TopicRegistration r : group) {
            r.setApproved(false);
            r.setRejectReason(reason);
            if (reviewer != null) {
                r.setReviewer(reviewer);
                r.setReviewedAt(LocalDateTime.now());
            }
            TopicRegistration saved = regRepo.save(r);
            if (saved.getId().equals(reg.getId())) result = saved;
            sendNotification(saved.getStudent().getUser(), "Đăng ký đề tài bị từ chối", msg, saved.getId());
            auditLogService.log("REJECT_REGISTRATION", "TopicRegistration", saved.getId().toString(), "Rejected registration for topic " + reg.getTopic().getId() + (reason != null ? ". Reason: " + reason : ""));
            sendMail(saved.getStudent().getUser(), EmailTemplates.registrationRejected(reg.getTopic().getTitle(), reason));
        }
        // Từ chối SV đã được duyệt trước đó → đề tài có thể còn chỗ trở lại
        refreshCapacityStatus(reg.getTopic());
        return new TopicRegistrationDTO(result);
    }

    @Transactional
    public void cancel(Long regId) {
        TopicRegistration reg = findRegistration(regId);
        Long currentUserId = scope.requireCurrentUser().getId();
        if (reg.getStudent() == null || reg.getStudent().getId() == null || !currentUserId.equals(reg.getStudent().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập dữ liệu này.");
        }

        if (reg.getApproved() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể hủy đăng ký đã được giảng viên xử lý");
        }
        if (reg.getTopic() == null || reg.getTopic().getWorkspace() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đề tài chưa thuộc đợt nào.");
        }
        
        if (reg.getTopic().getWorkspace().getStatus() != WorkspaceStatus.OPEN_REGISTRATION) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Đợt chưa mở đăng ký.");
        }
        
        // Đăng ký nhóm: chỉ nhóm trưởng hủy, và hủy cho cả nhóm
        if (reg.getTeam() != null && !reg.getTeam().getLeader().getId().equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ nhóm trưởng mới hủy được đăng ký của nhóm.");
        }
        for (TopicRegistration r : groupOf(reg)) {
            if (r.getApproved() != null) continue;
            regRepo.delete(r);
            auditLogService.log("CANCEL_REGISTRATION", "TopicRegistration", r.getId().toString(), "Cancelled registration");
            eventPublisher.registrationChanged(r, "REGISTRATION_CANCELLED");
        }
    }

    /** Giảng viên đang đăng nhập (người duyệt / từ chối). */
    private Lecturer currentReviewer() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;
        User u = userRepo.findByUsername(auth.getName()).orElse(null);
        return u == null ? null : lecturerRepo.findById(u.getId()).orElse(null);
    }

    private void sendMail(User to, EmailTemplates.Mail mail) {
        mailer.send(to, EmailCategory.REGISTRATION, mail);
    }

    private TopicRegistration findRegistration(Long regId) {
        return regRepo.findById(regId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đăng ký"));
    }

    private void refreshCapacityStatus(Topic topic) {
        topic.refreshCapacityStatus(regRepo.countByTopic_IdAndApprovedTrue(topic.getId()));
        topicRepo.save(topic);
    }

    private void sendNotification(User user, String title, String content, Long refId) {
        notifications.notify(user, title, content, "TOPIC_REGISTRATION", refId, "/my-registrations");
    }
}

package com.taskify.perf;

import com.taskify.entity.AcademicClass;
import com.taskify.entity.Department;
import com.taskify.entity.Lecturer;
import com.taskify.entity.Notification;
import com.taskify.entity.ProgressReport;
import com.taskify.entity.Student;
import com.taskify.entity.Topic;
import com.taskify.entity.User;
import com.taskify.entity.Workspace;
import com.taskify.entity.enums.NotificationType;
import com.taskify.entity.enums.ProgressStatus;
import com.taskify.repository.NotificationRepository;
import com.taskify.repository.ProgressReportRepository;
import com.taskify.security.AbstractSecurityIT;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.AfterEach;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.RequestBuilder;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.ArrayList;
import java.util.List;

/**
 * P3-07 — đếm số câu SQL thật (đo trước/sau tối ưu: đề tài 55→7, thông báo 7→4 (có thêm câu đếm của trang), tiến độ 11→7,
 * đăng ký theo đề tài 18→10, đăng ký của tôi 14→8; mỗi request đã gồm 2 câu nạp người dùng để xác thực).
 * Đếm số câu SQL thật (Hibernate statistics) của các màn hình hay dùng, để chặn N+1 quay lại.
 * Dữ liệu được COMMIT (không chạy trong transaction của test, vì cache cấp 1 làm số đếm thấp giả) và xóa ở @AfterEach.
 */
@Transactional(propagation = Propagation.NOT_SUPPORTED)
@TestPropertySource(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class QueryCountIT extends AbstractSecurityIT {

    @Autowired private EntityManagerFactory emf;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private NotificationRepository notificationRepo;
    @Autowired private ProgressReportRepository progressRepo;
    @Autowired private com.taskify.repository.WorkspaceClassRepository workspaceClassRepo;
    @Autowired private com.taskify.repository.TeamRepository teamRepo;
    @Autowired private com.taskify.repository.TeamMemberRepository teamMemberRepo;
    @Autowired private com.taskify.repository.TeamInvitationRepository teamInvitationRepo;
    @Autowired private com.taskify.repository.DefenseCommitteeRepository committeeRepo;
    @Autowired private com.taskify.repository.DefenseCommitteeMemberRepository committeeMemberRepo;
    @Autowired private com.taskify.repository.DefenseTopicRepository defenseTopicRepo;
    private Long committeeId;
    @Autowired private com.taskify.repository.TopicPreferenceRepository preferenceRepo;

    private Department dept;
    private Workspace workspace;
    private Lecturer lecturer;
    private final List<Student> students = new ArrayList<>();
    private final List<Topic> topics = new ArrayList<>();

    @Autowired private PlatformTransactionManager txManager;

    @BeforeEach
    void seed() {
        new TransactionTemplate(txManager).executeWithoutResult(status -> seedData());
    }

    private void seedData() {
        dept = newDepartment("QC");
        AcademicClass cls = newClass(dept);
        Workspace ws = newWorkspace(dept, "IN_PROGRESS");
        ws.setTeamMode(com.taskify.entity.enums.TeamMode.TEAM);
        ws.setRegistrationMode(com.taskify.entity.enums.RegistrationMode.PREFERENCE);
        ws = workspaceRepo.save(ws);
        workspace = ws;
        com.taskify.entity.WorkspaceClass wc = new com.taskify.entity.WorkspaceClass();
        wc.setWorkspace(ws);
        wc.setAcademicClass(cls);
        workspaceClassRepo.save(wc);
        lecturer = newLecturer("lqc", dept);
        for (int i = 0; i < 6; i++) {
            Lecturer owner = i == 0 ? lecturer : newLecturer("lqc" + i, dept);
            topics.add(newTopic(owner, ws, 5));
        }
        for (int i = 0; i < 6; i++) students.add(newStudent("sqc" + i, dept, cls));
        for (Topic t : topics) {
            for (int i = 0; i < 3; i++) newRegistration(students.get((topics.indexOf(t) + i) % 6), t, i == 0 ? Boolean.TRUE : null);
        }
        // P5-B1: nhóm 3 người (SV0 trưởng) và một lời mời đang chờ gửi SV3
        com.taskify.entity.Team team = new com.taskify.entity.Team();
        team.setWorkspace(ws);
        team.setName("Nhóm QC");
        team.setLeader(students.get(0));
        team.setCreatedAt(java.time.LocalDateTime.now());
        team = teamRepo.save(team);
        for (int i = 0; i < 3; i++) {
            com.taskify.entity.TeamMember m = new com.taskify.entity.TeamMember();
            m.setTeam(team);
            m.setWorkspace(ws);
            m.setStudent(students.get(i));
            m.setJoinedAt(java.time.LocalDateTime.now());
            teamMemberRepo.save(m);
        }
        com.taskify.entity.TeamInvitation inv = new com.taskify.entity.TeamInvitation();
        inv.setTeam(team);
        inv.setStudent(students.get(3));
        inv.setCreatedAt(java.time.LocalDateTime.now());
        teamInvitationRepo.save(inv);
        // P5-B5: nhóm QC nộp nguyện vọng 2 đề tài
        for (int i = 0; i < 2; i++) {
            com.taskify.entity.TopicPreference p = new com.taskify.entity.TopicPreference();
            p.setWorkspace(ws);
            p.setStudent(students.get(0));
            p.setTeam(team);
            p.setTopic(topics.get(i));
            p.setRank(i + 1);
            p.setSubmittedAt(java.time.LocalDateTime.now());
            preferenceRepo.save(p);
        }
        // P5-B4: hội đồng 3 thành viên (GV chính làm chủ tịch), đề tài 1 kèm phản biện
        com.taskify.entity.DefenseCommittee committee = new com.taskify.entity.DefenseCommittee();
        committee.setWorkspace(ws);
        committee.setName("HĐ QC");
        committee.setCreatedAt(java.time.LocalDateTime.now());
        committee = committeeRepo.save(committee);
        committeeId = committee.getId();
        com.taskify.entity.enums.DefenseRole[] roles = com.taskify.entity.enums.DefenseRole.values();
        for (int i = 0; i < 3; i++) {
            com.taskify.entity.DefenseCommitteeMember cm = new com.taskify.entity.DefenseCommitteeMember();
            cm.setCommittee(committee);
            cm.setLecturer(topics.get(i).getLecturer());
            cm.setRole(roles[i]);
            committeeMemberRepo.save(cm);
        }
        for (int i = 1; i < 3; i++) {
            com.taskify.entity.DefenseTopic dt = new com.taskify.entity.DefenseTopic();
            dt.setCommittee(committee);
            dt.setTopic(topics.get(i));
            dt.setReviewer(lecturer);
            defenseTopicRepo.save(dt);
        }
        for (int i = 0; i < 30; i++) {
            Notification n = new Notification();
            n.setUser(students.get(0).getUser());
            n.setType(NotificationType.INFO);
            n.setTitle("TB " + i);
            notificationRepo.save(n);
        }
        for (int i = 0; i < 10; i++) {
            ProgressReport pr = new ProgressReport();
            pr.setTopic(topics.get(0));
            pr.setStudent(students.get(i % 3));
            pr.setTitle("Tuần " + i);
            pr.setContent("Nội dung báo cáo " + i);
            pr.setStatus(ProgressStatus.TODO);
            progressRepo.save(pr);
        }
    }

    @AfterEach
    void cleanup() {
        Long d = dept.getId();
        String users = "(select id from users where department_id = " + d + ")";
        String ws = "(select id from workspaces where department_id = " + d + ")";
        String tps = "(select id from (select id from topics where workspace_id in " + ws + ") x)";
        jdbc.update("delete from notifications where user_id in " + users);
        jdbc.update("delete from messages where topic_id in " + tps);
        jdbc.update("delete from discussion_posts where thread_id in (select id from (select id from discussion_threads where topic_id in " + tps + ") y)");
        jdbc.update("delete from discussion_threads where topic_id in " + tps);
        jdbc.update("delete from milestones where topic_id in " + tps);
        jdbc.update("delete from calendar_events where topic_id in " + tps);
        jdbc.update("delete from announcements where topic_id in " + tps);
        jdbc.update("delete from lecturer_assignments where workspace_id in " + ws);
        jdbc.update("delete from workspace_classes where workspace_id in " + ws);
        jdbc.update("delete from progress_report where topic_id in " + tps);
        jdbc.update("delete from topic_registration where topic_id in " + tps);
        jdbc.update("delete from defense_committees where workspace_id in " + ws);
        jdbc.update("delete from topic_preferences where workspace_id in " + ws);
        jdbc.update("delete from team_invitations where team_id in (select id from (select id from teams where workspace_id in " + ws + ") z)");
        jdbc.update("delete from team_members where workspace_id in " + ws);
        jdbc.update("delete from teams where workspace_id in " + ws);
        jdbc.update("delete from topics where workspace_id in " + ws);
        jdbc.update("delete from workspaces where department_id = " + d);
        jdbc.update("delete from students where id in " + users);
        jdbc.update("delete from lecturers where id in " + users);
        jdbc.update("delete from users where department_id = " + d);
        jdbc.update("delete from academic_classes where department_id = " + d);
        jdbc.update("delete from departments where id = " + d);
    }

    private long statements(RequestBuilder request) throws Exception {
        Statistics stats = emf.unwrap(SessionFactory.class).getStatistics();
        stats.clear();
        mvc.perform(request).andExpect(status().isOk());
        return stats.getPrepareStatementCount();
    }

    private void report(String label, long count, long max) {
        System.out.printf("[QUERY-COUNT] %-45s %3d câu SQL (ngưỡng %d)%n", label, count, max);
        assertTrue(count <= max, label + ": " + count + " câu SQL > ngưỡng " + max);
    }

    @Test
    void hotPathsStayWithinQueryBudget() throws Exception {
        User student = students.get(0).getUser();
        report("Danh sách đề tài (6 mục, SV)", statements(get("/api/topics").param("studentId", student.getId().toString())
                .param("size", "6").header(AUTH, bearer(student))), 8);
        report("Thông báo của tôi (30)", statements(get("/api/notifications/mine").param("userId", student.getId().toString())
                .header(AUTH, bearer(student))), 5);
        report("Tiến độ theo đề tài (10 báo cáo, GV)", statements(get("/api/progress/topic/{id}", topics.get(0).getId())
                .header(AUTH, bearer(lecturer.getUser()))), 8);
        report("Đăng ký theo đề tài (3, GV)", statements(get("/api/registration/topic/{id}", topics.get(0).getId())
                .header(AUTH, bearer(lecturer.getUser()))), 11);
        report("Đăng ký của tôi (SV)", statements(get("/api/registration/mine").param("studentId", student.getId().toString())
                .header(AUTH, bearer(student))), 9);
        // 3 danh sách + 3 số đếm, không phụ thuộc số dòng (join fetch), cộng phần xác thực của mọi request
        report("Hàng đợi giảng viên (3 đăng ký, 10 báo cáo)", statements(get("/api/dashboard/lecturer/queue")
                .header(AUTH, bearer(lecturer.getUser()))), 12);
        // P5-B1: số câu cố định (đợt, nhóm của tôi, lời mời nhận, thành viên, lời mời đã gửi, khóa đăng ký) + xác thực
        // P5-B4: số câu cố định theo hội đồng (thành viên, đề tài, sinh viên, điểm) + xác thực
        report("Việc bảo vệ của GV (1 hội đồng, 2 đề tài)", statements(get("/api/defense/mine").header(AUTH, bearer(lecturer.getUser()))), 12);
        report("Biên bản hội đồng (2 đề tài)", statements(get("/api/defense/committees/{id}/minutes", committeeId)
                .header(AUTH, bearer(lecturer.getUser()))), 14);
        report("Nhóm của tôi (3 thành viên, 1 lời mời)", statements(get("/api/teams/mine").header(AUTH, bearer(student))), 12);
        // P5-C5: số câu cố định (đề tài, đăng ký, báo cáo, bảng mốc, hội đồng) — không tăng theo số báo cáo
        report("Hồ sơ đồ án (GV, 10 báo cáo)", statements(get("/api/dossier/{id}", topics.get(0).getId())
                .header(AUTH, bearer(lecturer.getUser()))), 18);
    }

    /**
     * Mọi API GET trả dữ liệu thật NGOÀI transaction của test (như server thật): bắt LazyInitializationException mà các IT
     * thường (chạy trong một transaction, dùng chung session) không thấy được.
     */
    @Test
    void readEndpointsWorkWithoutTheTestTransaction() throws Exception {
        User student = students.get(0).getUser();
        User lec = lecturer.getUser();
        User admin = newUser("aqc", "ADMIN", dept);
        User deptAdmin = newUser("dqc", "DEPARTMENT_ADMIN", dept);
        Long topicId = topics.get(0).getId();
        String json = "application/json";

        String thread = mvc.perform(post("/api/discuss/threads").header(AUTH, bearer(student)).contentType(json)
                .content("{\"topicId\":" + topicId + ",\"title\":\"Hỏi\"}")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long threadId = com.jayway.jsonpath.JsonPath.<Number>read(thread, "$.id").longValue();
        mvc.perform(post("/api/discuss/threads/{id}/posts", threadId).header(AUTH, bearer(lec)).contentType(json)
                .content("{\"content\":\"Trả lời\"}")).andExpect(status().isOk());
        String milestone = mvc.perform(post("/api/milestones").header(AUTH, bearer(lec)).contentType(json)
                .content("{\"topicId\":" + topicId + ",\"title\":\"M1\",\"deadline\":\"2030-12-31\"}")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long milestoneId = com.jayway.jsonpath.JsonPath.<Number>read(milestone, "$.id").longValue();
        mvc.perform(post("/api/calendar").header(AUTH, bearer(lec)).contentType(json)
                .content("{\"topicId\":" + topicId + ",\"title\":\"Họp\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/announcements").header(AUTH, bearer(lec)).contentType(json)
                .content("{\"topicId\":" + topicId + ",\"title\":\"TB\",\"content\":\"Nội dung\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/messages/send").header(AUTH, bearer(student)).contentType(json)
                .content("{\"recipientId\":" + lec.getId() + ",\"topicId\":" + topicId + ",\"content\":\"Chào thầy\"}"))
                .andExpect(status().isOk());

        Object[][] calls = {
                {admin, "/api/users"}, {admin, "/api/users?q=qc"}, {admin, "/api/users/" + student.getId()},
                {admin, "/api/users/roles"}, {admin, "/api/roles"}, {admin, "/api/roles/privileges"},
                {admin, "/api/audit"}, {admin, "/api/audit/recent"}, {admin, "/api/departments"},
                {admin, "/api/dashboard/admin"}, {admin, "/api/workspaces"},
                {deptAdmin, "/api/users/by-department"}, {deptAdmin, "/api/users/by-department?role=LECTURER"},
                {deptAdmin, "/api/classes"}, {deptAdmin, "/api/workspaces/" + workspace.getId()},
                {deptAdmin, "/api/assignments?workspaceId=" + workspace.getId()},
                {deptAdmin, "/api/workspace-classes?workspaceId=" + workspace.getId()},
                {deptAdmin, "/api/grade-revisions"}, {deptAdmin, "/api/dashboard/department-admin"},
                {deptAdmin, "/api/progress/topic/" + topicId}, {deptAdmin, "/api/topics"},
                {lec, "/api/dashboard/lecturer"}, {lec, "/api/dashboard/lecturer/queue"}, {lec, "/api/workspaces/open-for-topics"},
                {lec, "/api/registration/topic/" + topicId}, {lec, "/api/progress/student/" + student.getId() + "?topicId=" + topicId},
                {lec, "/api/messages/inbox"}, {lec, "/api/messages/conversation/" + student.getId() + "?topicId=" + topicId},
                {lec, "/api/export/excel?topicId=" + topicId},
                {student, "/api/discuss/threads?topicId=" + topicId}, {student, "/api/discuss/threads/" + threadId + "/posts"},
                {student, "/api/milestones?topicId=" + topicId}, {student, "/api/milestones/" + milestoneId},
                {student, "/api/calendar?topicId=" + topicId}, {student, "/api/announcements?topicId=" + topicId},
                {student, "/api/announcements"}, {student, "/api/notifications/mine?userId=" + student.getId()},
                {student, "/api/notifications/recent?userId=" + student.getId()},
                {student, "/api/notifications/count?userId=" + student.getId()},
                {student, "/api/registration/mine?studentId=" + student.getId()}, {student, "/api/teams/mine"}, {student, "/api/defense/schedule"}, {student, "/api/preferences/mine"},
                {deptAdmin, "/api/preferences/summary?workspaceId=" + workspace.getId()},
                {lec, "/api/defense/mine"}, {lec, "/api/defense/committees/" + committeeId + "/minutes"},
                {deptAdmin, "/api/defense/committees?workspaceId=" + workspace.getId()},
                {student, "/api/progress/student/" + student.getId()}, {student, "/api/topics?studentId=" + student.getId()},
                {student, "/api/users/" + lec.getId()},
                {lec, "/api/dossier/" + topicId}, {student, "/api/dossier/" + topicId},
                {student, "/api/push/config"}, {student, "/api/calendar/feed-link"},
        };
        for (Object[] c : calls) {
            User as = (User) c[0];
            String url = (String) c[1];
            int code = mvc.perform(get(url).header(AUTH, bearer(as))).andReturn().getResponse().getStatus();
            assertEquals(200, code, "GET " + url + " (" + as.getUsername() + ")");
        }
    }
}

package com.taskify.dossier;

import com.jayway.jsonpath.JsonPath;
import com.taskify.entity.AcademicClass;
import com.taskify.entity.Department;
import com.taskify.entity.Lecturer;
import com.taskify.entity.ProgressReport;
import com.taskify.entity.Student;
import com.taskify.entity.Topic;
import com.taskify.entity.TopicRegistration;
import com.taskify.entity.User;
import com.taskify.entity.Workspace;
import com.taskify.entity.enums.ProgressStatus;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.repository.ProgressReportRepository;
import com.taskify.repository.WorkspaceRepository;
import com.taskify.security.AbstractSecurityIT;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** P5-C5 — hồ sơ đồ án: GV hướng dẫn thấy cả nhóm, sinh viên chỉ thấy phần mình, người ngoài bị chặn. */
@SuppressWarnings("null")
class DossierIT extends AbstractSecurityIT {

    @Autowired private ProgressReportRepository progressRepo;
    @Autowired private WorkspaceRepository workspaceRepo;

    private Workspace ws;
    private User deptAdmin;
    private Lecturer supervisor, chair, secretary, member, reviewer;
    private Topic topic;
    private Student a, b;

    @BeforeEach
    void setUp() throws Exception {
        Department dept = newDepartment("HS");
        AcademicClass cls = newClass(dept);
        ws = newWorkspace(dept, "IN_PROGRESS");
        deptAdmin = newUser("qtkhs", "DEPARTMENT_ADMIN", dept);
        supervisor = newLecturer("gvhs", dept);
        chair = newLecturer("cths", dept);
        secretary = newLecturer("tkhs", dept);
        member = newLecturer("uvhs", dept);
        reviewer = newLecturer("pbhs", dept);
        topic = newTopic(supervisor, ws, 3);
        a = newStudent("svhsa", dept, cls);
        b = newStudent("svhsb", dept, cls);
        TopicRegistration ra = newRegistration(a, topic, true);
        ra.setScore(8.0);
        ra.setFeedback("Làm tốt");
        regRepo.save(ra);
        newRegistration(b, topic, true);
        report(a, "Tuần 1 của A");
        report(b, "Tuần 1 của B");

        String body = mvc.perform(post("/api/defense/committees").header(AUTH, bearer(deptAdmin)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("workspaceId", ws.getId(), "name", "Hội đồng HS", "location", "Phòng B2",
                                "defenseAt", "2027-01-05T08:00:00"))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long committeeId = JsonPath.<Number>read(body, "$.id").longValue();
        mvc.perform(put("/api/defense/committees/{id}/members", committeeId).header(AUTH, bearer(deptAdmin)).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("members", List.of(Map.of("lecturerId", chair.getId(), "role", "CHAIR"),
                        Map.of("lecturerId", secretary.getId(), "role", "SECRETARY"),
                        Map.of("lecturerId", member.getId(), "role", "MEMBER"))))))
                .andExpect(status().isOk());
        String t = mvc.perform(post("/api/defense/committees/{id}/topics", committeeId).header(AUTH, bearer(deptAdmin)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("topicId", topic.getId(), "reviewerId", reviewer.getId(), "slotAt", "2027-01-05T09:30:00"))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long dt = JsonPath.<Number>read(t, "$.topics[0].defenseTopicId").longValue();
        mvc.perform(put("/api/defense/topics/{d}/scores/{s}", dt, a.getId()).header(AUTH, bearer(chair.getUser())).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("kind", "COUNCIL", "score", 9, "comment", "Tốt")))).andExpect(status().isOk());
        mvc.perform(put("/api/defense/topics/{d}/scores/{s}", dt, a.getId()).header(AUTH, bearer(secretary.getUser())).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("kind", "COUNCIL", "score", 8, "comment", "Ổn")))).andExpect(status().isOk());
    }

    private void report(Student s, String title) {
        ProgressReport p = new ProgressReport();
        p.setTopic(topic);
        p.setStudent(s);
        p.setTitle(title);
        p.setContent("Nội dung");
        p.setStatus(ProgressStatus.values()[0]);
        p.setCreatedAt(LocalDateTime.now());
        progressRepo.save(p);
    }

    @Test
    void supervisorSeesWholeTeamWithDefenseScores() throws Exception {
        mvc.perform(get("/api/dossier/{id}", topic.getId()).header(AUTH, bearer(supervisor.getUser())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.topic.title").value(topic.getTitle()))
                .andExpect(jsonPath("$.topic.supervisorName").value(supervisor.getUser().getFullName()))
                .andExpect(jsonPath("$.students", hasSize(2)))
                .andExpect(jsonPath("$.reports", hasSize(2)))
                .andExpect(jsonPath("$.milestones.students", hasSize(2)))
                .andExpect(jsonPath("$.defense.committeeName").value("Hội đồng HS"))
                .andExpect(jsonPath("$.defense.reviewerName").value(reviewer.getUser().getFullName()))
                .andExpect(jsonPath("$.defense.students[?(@.studentId == " + a.getId() + ")].finalScore").value(8.25))
                .andExpect(jsonPath("$.defenseScoresHidden").value(false));
    }

    @Test
    void studentSeesOnlyOwnPartAndDefenseScoresAfterClose() throws Exception {
        mvc.perform(get("/api/dossier/{id}", topic.getId()).header(AUTH, bearer(a.getUser())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.students", hasSize(1)))
                .andExpect(jsonPath("$.students[0].supervisorScore").value(8.0))
                .andExpect(jsonPath("$.reports", hasSize(1)))
                .andExpect(jsonPath("$.reports[0].title").value("Tuần 1 của A"))
                .andExpect(jsonPath("$.milestones.students", hasSize(1)))
                .andExpect(jsonPath("$.defense.location").value("Phòng B2"))
                .andExpect(jsonPath("$.defense.students", hasSize(0)))
                .andExpect(jsonPath("$.defenseScoresHidden").value(true));

        ws.setStatus(WorkspaceStatus.CLOSED);
        workspaceRepo.save(ws);
        mvc.perform(get("/api/dossier/{id}", topic.getId()).header(AUTH, bearer(a.getUser())))
                .andExpect(jsonPath("$.defense.students", hasSize(1)))
                .andExpect(jsonPath("$.defenseScoresHidden").value(false));
    }

    @Test
    void outsidersAreBlocked() throws Exception {
        Department other = newDepartment("HSX");
        Lecturer stranger = newLecturer("gvngoai", other);
        mvc.perform(get("/api/dossier/{id}", topic.getId()).header(AUTH, bearer(stranger.getUser()))).andExpect(status().isForbidden());
        mvc.perform(get("/api/dossier/{id}", topic.getId()).header(AUTH, bearer(reviewer.getUser()))).andExpect(status().isForbidden());
        mvc.perform(get("/api/dossier/{id}", topic.getId())).andExpect(status().isUnauthorized());
    }
}

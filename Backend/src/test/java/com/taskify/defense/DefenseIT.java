package com.taskify.defense;

import com.jayway.jsonpath.JsonPath;
import com.taskify.entity.AcademicClass;
import com.taskify.entity.Department;
import com.taskify.entity.Lecturer;
import com.taskify.entity.Student;
import com.taskify.entity.Topic;
import com.taskify.entity.TopicRegistration;
import com.taskify.entity.User;
import com.taskify.entity.Workspace;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.security.AbstractSecurityIT;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * P5-B4 — hội đồng bảo vệ: quản trị khoa lập hội đồng, thành viên (đúng 1 chủ tịch, 1 thư ký), xếp đề tài kèm phản biện;
 * thành viên và phản biện chấm; biên bản tính điểm tổng hợp; sinh viên xem lịch; các quyền và giai đoạn bị chặn.
 */
@SuppressWarnings("null")
class DefenseIT extends AbstractSecurityIT {

    private Department dept;
    private Workspace ws;
    private User deptAdmin;
    private Lecturer supervisor, chair, secretary, member, reviewer, outsider;
    private Topic topic;
    private Student a, b;
    private long lastCommitteeId;

    @BeforeEach
    void setUp() {
        dept = newDepartment("HD");
        AcademicClass cls = newClass(dept);
        ws = newWorkspace(dept, "IN_PROGRESS");
        deptAdmin = newUser("qtkhd", "DEPARTMENT_ADMIN", dept);
        supervisor = newLecturer("gvhd", dept);
        chair = newLecturer("ct", dept);
        secretary = newLecturer("tk", dept);
        member = newLecturer("uv", dept);
        reviewer = newLecturer("pb", dept);
        outsider = newLecturer("ngoai", newDepartment("KHAC"));
        topic = newTopic(supervisor, ws, 3);
        a = newStudent("sva", dept, cls);
        b = newStudent("svb", dept, cls);
        TopicRegistration ra = newRegistration(a, topic, true);
        ra.setScore(8.0);
        regRepo.save(ra);
        newRegistration(b, topic, true);
    }

    private ResultActions asAdmin(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder req, Object body) throws Exception {
        req.header(AUTH, bearer(deptAdmin));
        if (body != null) req.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        return mvc.perform(req);
    }

    private long createCommittee() throws Exception {
        String body = asAdmin(post("/api/defense/committees"), Map.of("workspaceId", ws.getId(), "name", "Hội đồng 1", "location", "Phòng A1",
                "defenseAt", "2027-01-05T08:00:00")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        lastCommitteeId = JsonPath.<Number>read(body, "$.id").longValue();
        return lastCommitteeId;
    }

    private List<Map<String, Object>> members() {
        return List.of(Map.of("lecturerId", chair.getId(), "role", "CHAIR"), Map.of("lecturerId", secretary.getId(), "role", "SECRETARY"),
                Map.of("lecturerId", member.getId(), "role", "MEMBER"));
    }

    private long setUpCommitteeWithTopic() throws Exception {
        long id = createCommittee();
        asAdmin(put("/api/defense/committees/{id}/members", id), Map.of("members", members())).andExpect(status().isOk())
                .andExpect(jsonPath("$.members", hasSize(3)));
        String body = asAdmin(post("/api/defense/committees/{id}/topics", id),
                Map.of("topicId", topic.getId(), "reviewerId", reviewer.getId(), "slotAt", "2027-01-05T09:30:00"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.topics[0].reviewerName").value(reviewer.getUser().getFullName()))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.<Number>read(body, "$.topics[0].defenseTopicId").longValue();
    }

    private ResultActions score(Lecturer who, long defenseTopicId, Student s, String kind, double value) throws Exception {
        return mvc.perform(put("/api/defense/topics/{d}/scores/{s}", defenseTopicId, s.getId()).header(AUTH, bearer(who.getUser()))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("kind", kind, "score", value, "comment", "Ổn"))));
    }

    @Test
    void committeeScoresAndMinutes_computeCouncilAverageAndFinalScore() throws Exception {
        long emptyId = createCommittee();
        long dt = setUpCommitteeWithTopic();
        long committeeId = lastCommitteeId;

        score(chair, dt, a, "COUNCIL", 8).andExpect(status().isOk()).andExpect(jsonPath("$.councilScore").value(8.0));
        score(secretary, dt, a, "COUNCIL", 7).andExpect(status().isOk());
        score(member, dt, a, "COUNCIL", 9).andExpect(status().isOk());
        score(reviewer, dt, a, "REVIEWER", 7).andExpect(status().isOk()).andExpect(jsonPath("$.reviewerScore").value(7.0));
        score(chair, dt, a, "COUNCIL", 8.5).andExpect(status().isOk()); // chấm lại ghi đè

        mvc.perform(get("/api/defense/mine").header(AUTH, bearer(reviewer.getUser())))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].reviewer").value(true))
                .andExpect(jsonPath("$[0].council").value(false))
                .andExpect(jsonPath("$[0].canScore").value(true))
                .andExpect(jsonPath("$[0].students", hasSize(2)));

        // biên bản: TB hội đồng (8,5+7+9)/3 = 8,17; tổng hợp = TB(8 hướng dẫn, 7 phản biện, 8,17) = 7,72
        mvc.perform(get("/api/defense/committees/{id}/minutes", committeeId).header(AUTH, bearer(chair.getUser())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.topics[0].students[?(@.studentId == " + a.getId() + ")].councilAverage").value(8.17))
                .andExpect(jsonPath("$.topics[0].students[?(@.studentId == " + a.getId() + ")].finalScore").value(7.72))
                .andExpect(jsonPath("$.topics[0].students[?(@.studentId == " + b.getId() + ")].finalScore").value(org.hamcrest.Matchers.contains(org.hamcrest.Matchers.nullValue())));
        mvc.perform(get("/api/defense/committees/{id}/minutes", committeeId).header(AUTH, bearer(reviewer.getUser())))
                .andExpect(status().isForbidden());

        // đã có điểm: không đổi thành viên, không gỡ đề tài, không xóa hội đồng
        asAdmin(put("/api/defense/committees/{id}/members", committeeId), Map.of("members", members()))
                .andExpect(status().isBadRequest()).andExpect(errorMessageContains("đã có điểm"));
        asAdmin(delete("/api/defense/topics/{id}", dt), null).andExpect(status().isBadRequest());
        asAdmin(delete("/api/defense/committees/{id}", committeeId), null).andExpect(status().isBadRequest());
        // hội đồng trống thì xóa được
        asAdmin(delete("/api/defense/committees/{id}", emptyId), null).andExpect(status().isNoContent());

        // sinh viên xem lịch
        mvc.perform(get("/api/defense/schedule").header(AUTH, bearer(a.getUser())))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].location").value("Phòng A1"))
                .andExpect(jsonPath("$[0].slotAt").value("2027-01-05T09:30:00"))
                .andExpect(jsonPath("$[0].members", hasSize(3)))
                .andExpect(jsonPath("$[0].members[0].role").value("CHAIR"))
                .andExpect(jsonPath("$[0].members[1].role").value("SECRETARY"));
    }

    @Test
    void membersAndReviewer_areValidated() throws Exception {
        long id = createCommittee();
        asAdmin(put("/api/defense/committees/{id}/members", id), Map.of("members", List.of(
                Map.of("lecturerId", chair.getId(), "role", "CHAIR"), Map.of("lecturerId", secretary.getId(), "role", "MEMBER"),
                Map.of("lecturerId", member.getId(), "role", "MEMBER")))).andExpect(status().isBadRequest())
                .andExpect(errorMessageContains("một chủ tịch và một thư ký"));
        asAdmin(put("/api/defense/committees/{id}/members", id), Map.of("members", List.of(
                Map.of("lecturerId", chair.getId(), "role", "CHAIR"), Map.of("lecturerId", secretary.getId(), "role", "SECRETARY")))).andExpect(status().isBadRequest());
        asAdmin(put("/api/defense/committees/{id}/members", id), Map.of("members", List.of(
                Map.of("lecturerId", chair.getId(), "role", "CHAIR"), Map.of("lecturerId", secretary.getId(), "role", "SECRETARY"),
                Map.of("lecturerId", outsider.getId(), "role", "MEMBER")))).andExpect(status().isBadRequest())
                .andExpect(errorMessageContains("giảng viên của khoa"));

        asAdmin(post("/api/defense/committees/{id}/topics", id), Map.of("topicId", topic.getId(), "reviewerId", supervisor.getId()))
                .andExpect(status().isBadRequest()).andExpect(errorMessageContains("không được là người hướng dẫn"));
        asAdmin(post("/api/defense/committees/{id}/topics", id), Map.of("topicId", topic.getId())).andExpect(status().isOk());
        asAdmin(post("/api/defense/committees/{id}/topics", id), Map.of("topicId", topic.getId()))
                .andExpect(status().isBadRequest()).andExpect(errorMessageContains("đã được xếp"));
        asAdmin(get("/api/defense/committees").param("workspaceId", ws.getId().toString()), null)
                .andExpect(jsonPath("$.committees", hasSize(1)))
                .andExpect(jsonPath("$.unassignedTopics", hasSize(0)));
    }

    @Test
    void scoringRights_andPhase() throws Exception {
        long dt = setUpCommitteeWithTopic();
        score(outsider, dt, a, "COUNCIL", 8).andExpect(status().isForbidden());
        score(chair, dt, a, "REVIEWER", 8).andExpect(status().isForbidden());
        score(supervisor, dt, a, "COUNCIL", 8).andExpect(status().isForbidden());
        Student stranger = newStudent("svx", dept, null);
        score(chair, dt, stranger, "COUNCIL", 8).andExpect(status().isBadRequest());
        score(chair, dt, a, "COUNCIL", 11).andExpect(status().isBadRequest());
        mvc.perform(get("/api/defense/committees").param("workspaceId", ws.getId().toString()).header(AUTH, bearer(chair.getUser())))
                .andExpect(status().isForbidden());

        ws.setStatus(WorkspaceStatus.CLOSED);
        workspaceRepo.save(ws);
        score(chair, dt, a, "COUNCIL", 8).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("WORKSPACE_PHASE"));
        asAdmin(post("/api/defense/committees"), Map.of("workspaceId", ws.getId(), "name", "HĐ 2")).andExpect(status().isBadRequest());
    }
}

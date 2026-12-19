package com.taskify.team;

import com.taskify.entity.AcademicClass;
import com.taskify.entity.Department;
import com.taskify.entity.Lecturer;
import com.taskify.entity.Student;
import com.taskify.entity.Topic;
import com.taskify.entity.TopicRegistration;
import com.taskify.entity.User;
import com.taskify.entity.Workspace;
import com.taskify.entity.WorkspaceClass;
import com.taskify.entity.enums.RegistrationMode;
import com.taskify.entity.enums.TeamMode;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.repository.WorkspaceClassRepository;
import com.taskify.security.AbstractSecurityIT;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * P5-B5 — đăng ký theo nguyện vọng: nộp / sửa tối đa 3 đề tài, đăng ký trực tiếp bị chặn, khoa xếp tự động theo vòng
 * nguyện vọng 1 → 3 (ai nộp trước xét trước, đủ chỗ cho cả nhóm), người không được xếp hiện trong kết quả.
 */
@SuppressWarnings("null")
class PreferenceIT extends AbstractSecurityIT {

    @Autowired private WorkspaceClassRepository workspaceClassRepo;

    private Department dept;
    private AcademicClass cls;
    private Workspace ws;
    private Lecturer lecturer;
    private User deptAdmin;
    private Topic popular, other;
    private Student a, b, c;

    @BeforeEach
    void setUp() {
        dept = newDepartment("NV");
        cls = newClass(dept);
        ws = newWorkspace(dept, "OPEN_REGISTRATION");
        ws.setRegistrationMode(RegistrationMode.PREFERENCE);
        ws = workspaceRepo.save(ws);
        WorkspaceClass wc = new WorkspaceClass();
        wc.setWorkspace(ws);
        wc.setAcademicClass(cls);
        workspaceClassRepo.save(wc);
        lecturer = newLecturer("gvnv", dept);
        deptAdmin = newUser("qtknv", "DEPARTMENT_ADMIN", dept);
        popular = newTopic(lecturer, ws, 1);
        other = newTopic(lecturer, ws, 2);
        a = newStudent("sva", dept, cls);
        b = newStudent("svb", dept, cls);
        c = newStudent("svc", dept, cls);
    }

    private ResultActions submit(Student s, Topic... topics) throws Exception {
        return mvc.perform(put("/api/preferences").header(AUTH, bearer(s.getUser())).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("workspaceId", ws.getId(),
                        "topicIds", java.util.Arrays.stream(topics).map(Topic::getId).toList()))));
    }

    private ResultActions allocate() throws Exception {
        return mvc.perform(post("/api/preferences/allocate").param("workspaceId", ws.getId().toString()).header(AUTH, bearer(deptAdmin)));
    }

    @Test
    void allocation_firstChoicesInSubmitOrder_thenSecondChoices_andLeftoversReported() throws Exception {
        submit(a, popular, other).andExpect(status().isOk()).andExpect(jsonPath("$.preferences", hasSize(2)))
                .andExpect(jsonPath("$.preferences[0].topicId").value(popular.getId()));
        Thread.sleep(5);
        submit(b, popular, other).andExpect(status().isOk());
        Thread.sleep(5);
        submit(c, popular).andExpect(status().isOk());

        mvc.perform(get("/api/preferences/summary").param("workspaceId", ws.getId().toString()).header(AUTH, bearer(deptAdmin)))
                .andExpect(jsonPath("$.applicants").value(3))
                .andExpect(jsonPath("$.waiting").value(3))
                .andExpect(jsonPath("$.topics[?(@.topicId == " + popular.getId() + ")].rank1").value(org.hamcrest.Matchers.contains(3)));

        allocate().andExpect(status().isOk())
                .andExpect(jsonPath("$.assignedApplicants").value(2))
                .andExpect(jsonPath("$.unassigned", hasSize(1)))
                .andExpect(jsonPath("$.unassigned[0].name").value(c.getUser().getFullName()));
        List<TopicRegistration> onPopular = regRepo.findByTopic_Id(popular.getId());
        assertEquals(1, onPopular.size());
        assertEquals(a.getId(), onPopular.get(0).getStudent().getId(), "người nộp trước được nguyện vọng 1");
        assertTrue(Boolean.TRUE.equals(onPopular.get(0).getApproved()));
        assertEquals(b.getId(), regRepo.findByTopic_Id(other.getId()).get(0).getStudent().getId(), "người sau sang nguyện vọng 2");

        // chạy lại không xếp trùng; sinh viên đã có đề tài thấy đề tài được xếp và không nộp lại được
        allocate().andExpect(jsonPath("$.assignedApplicants").value(0));
        mvc.perform(get("/api/preferences/mine").header(AUTH, bearer(a.getUser())))
                .andExpect(jsonPath("$[0].assignedTopicTitle").value(popular.getTitle()))
                .andExpect(jsonPath("$[0].canSubmit").value(false));
        submit(a, other).andExpect(status().isBadRequest()).andExpect(errorMessageContains("đã có đề tài"));
    }

    @Test
    void directRegistrationBlocked_andChoicesValidated() throws Exception {
        mvc.perform(post("/api/registration/register").param("studentId", a.getId().toString()).param("topicId", popular.getId().toString())
                .header(AUTH, bearer(a.getUser()))).andExpect(status().isBadRequest()).andExpect(errorMessageContains("theo nguyện vọng"));
        submit(a, popular, popular).andExpect(status().isBadRequest()).andExpect(errorMessageContains("chỉ chọn một lần"));
        submit(a, popular, other, newTopic(lecturer, ws, 1), newTopic(lecturer, ws, 1)).andExpect(status().isBadRequest());
        Workspace elsewhere = newWorkspace(dept, "OPEN_REGISTRATION");
        submit(a, newTopic(lecturer, elsewhere, 1)).andExpect(status().isBadRequest()).andExpect(errorMessageContains("không thuộc đợt"));

        ws.setStatus(WorkspaceStatus.LOCK_REGISTRATION);
        workspaceRepo.save(ws);
        submit(a, popular).andExpect(status().isBadRequest()).andExpect(errorMessageContains("hết thời gian"));
        mvc.perform(post("/api/preferences/allocate").param("workspaceId", ws.getId().toString()).header(AUTH, bearer(lecturer.getUser())))
                .andExpect(status().isForbidden());
    }

    @Test
    void teamPreferences_leaderSubmits_wholeTeamNeedsRoom() throws Exception {
        ws.setTeamMode(TeamMode.TEAM);
        ws = workspaceRepo.save(ws);
        String created = mvc.perform(post("/api/teams").header(AUTH, bearer(a.getUser())).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("workspaceId", ws.getId(), "name", "Nhóm NV")))).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long teamId = com.jayway.jsonpath.JsonPath.<Number>read(created, "$.id").longValue();
        mvc.perform(post("/api/teams/{id}/invitations", teamId).header(AUTH, bearer(a.getUser())).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("studentCode", b.getStudentCode())))).andExpect(status().isOk());
        String mine = mvc.perform(get("/api/teams/mine").header(AUTH, bearer(b.getUser()))).andReturn().getResponse().getContentAsString();
        long inv = com.jayway.jsonpath.JsonPath.<Number>read(mine, "$[0].invitations[0].id").longValue();
        mvc.perform(post("/api/teams/invitations/{id}/accept", inv).header(AUTH, bearer(b.getUser()))).andExpect(status().isOk());

        submit(b, other).andExpect(status().isBadRequest()).andExpect(errorMessageContains("Nhóm trưởng nộp"));
        submit(a, popular).andExpect(status().isBadRequest()).andExpect(errorMessageContains("chỉ nhận 1 sinh viên, nhóm có 2"));
        submit(a, other).andExpect(status().isOk()).andExpect(jsonPath("$.applicantSize").value(2));
        mvc.perform(get("/api/preferences/mine").header(AUTH, bearer(b.getUser())))
                .andExpect(jsonPath("$[0].preferences[0].topicId").value(other.getId()))
                .andExpect(jsonPath("$[0].canSubmit").value(false));

        allocate().andExpect(jsonPath("$.assignedApplicants").value(1)).andExpect(jsonPath("$.assignedStudents").value(2));
        List<TopicRegistration> regs = regRepo.findByTopic_Id(other.getId());
        assertEquals(2, regs.size());
        assertTrue(regs.stream().allMatch(r -> r.getTeam() != null && r.getTeam().getId() == teamId));
    }
}

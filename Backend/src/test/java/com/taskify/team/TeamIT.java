package com.taskify.team;

import com.jayway.jsonpath.JsonPath;
import com.taskify.entity.AcademicClass;
import com.taskify.entity.Department;
import com.taskify.entity.Lecturer;
import com.taskify.entity.Student;
import com.taskify.entity.Topic;
import com.taskify.entity.TopicRegistration;
import com.taskify.entity.Workspace;
import com.taskify.entity.WorkspaceClass;
import com.taskify.entity.enums.TeamMode;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * P5-B1 — nhóm sinh viên: lập nhóm, mời theo mã, nhận lời, nhóm trưởng đăng ký cho cả nhóm, giảng viên duyệt /
 * từ chối cả nhóm một lần, các điều kiện chặn (đủ chỗ, ngoài lớp, không phải nhóm trưởng, đang có đăng ký).
 */
@SuppressWarnings("null")
class TeamIT extends AbstractSecurityIT {

    @Autowired private WorkspaceClassRepository workspaceClassRepo;

    private Department dept;
    private AcademicClass cls;
    private Workspace ws;
    private Lecturer lecturer;
    private Student a, b, c, outsider;

    @BeforeEach
    void setUp() {
        dept = newDepartment("TM");
        cls = newClass(dept);
        ws = newWorkspace(dept, "OPEN_REGISTRATION");
        ws.setTeamMode(TeamMode.TEAM);
        ws.setMaxTeamSize(3);
        ws = workspaceRepo.save(ws);
        assign(ws, cls);
        lecturer = newLecturer("gvtm", dept);
        a = newStudent("sva", dept, cls);
        b = newStudent("svb", dept, cls);
        c = newStudent("svc", dept, cls);
        outsider = newStudent("svx", dept, newClass(dept));
    }

    private void assign(Workspace w, AcademicClass k) {
        WorkspaceClass wc = new WorkspaceClass();
        wc.setWorkspace(w);
        wc.setAcademicClass(k);
        workspaceClassRepo.save(wc);
    }

    private ResultActions createTeam(Student s, String name) throws Exception {
        return mvc.perform(post("/api/teams").header(AUTH, bearer(s.getUser())).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("workspaceId", ws.getId(), "name", name))));
    }

    private long teamId(ResultActions r) throws Exception {
        return JsonPath.<Number>read(r.andReturn().getResponse().getContentAsString(), "$.id").longValue();
    }

    private ResultActions invite(Student leader, long teamId, Student who) throws Exception {
        return mvc.perform(post("/api/teams/{id}/invitations", teamId).header(AUTH, bearer(leader.getUser()))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("studentCode", who.getStudentCode()))));
    }

    private long invitationOf(Student s) throws Exception {
        String body = mvc.perform(get("/api/teams/mine").header(AUTH, bearer(s.getUser())))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.<Number>read(body, "$[0].invitations[0].id").longValue();
    }

    private ResultActions accept(Student s, long invitationId) throws Exception {
        return mvc.perform(post("/api/teams/invitations/{id}/accept", invitationId).header(AUTH, bearer(s.getUser())));
    }

    private ResultActions register(Student s, Topic t) throws Exception {
        return mvc.perform(post("/api/registration/register").param("studentId", s.getId().toString())
                .param("topicId", t.getId().toString()).header(AUTH, bearer(s.getUser())));
    }

    /** Nhóm A (trưởng) + B. */
    private long teamOfAandB() throws Exception {
        long id = teamId(createTeam(a, "Nhóm Mây").andExpect(status().isOk()));
        invite(a, id, b).andExpect(status().isOk());
        accept(b, invitationOf(b)).andExpect(status().isOk()).andExpect(jsonPath("$.members", hasSize(2)));
        return id;
    }

    @Test
    void leaderRegistersWholeTeam_lecturerApprovesTeamAtOnce() throws Exception {
        long teamId = teamOfAandB();
        mvc.perform(get("/api/teams/mine").header(AUTH, bearer(a.getUser())))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].editable").value(true))
                .andExpect(jsonPath("$[0].maxTeamSize").value(3))
                .andExpect(jsonPath("$[0].team.name").value("Nhóm Mây"))
                .andExpect(jsonPath("$[0].team.leaderId").value(a.getId()))
                .andExpect(jsonPath("$[0].team.members[0].leader").value(true))
                .andExpect(jsonPath("$[0].team.locked").value(false));

        Topic topic = newTopic(lecturer, ws, 3);
        register(b, topic).andExpect(status().isForbidden());
        register(a, topic).andExpect(status().isOk()).andExpect(jsonPath("$.teamName").value("Nhóm Mây"));
        List<TopicRegistration> regs = regRepo.findByTopic_Id(topic.getId());
        assertEquals(2, regs.size(), "mỗi thành viên một dòng đăng ký");
        assertTrue(regs.stream().allMatch(r -> r.getTeam() != null && r.getTeam().getId() == teamId && r.getApproved() == null));

        // Đang có đăng ký thì không đổi thành viên được
        invite(a, teamId, c).andExpect(status().isBadRequest()).andExpect(errorMessageContains("không đổi thành viên"));
        mvc.perform(delete("/api/teams/{t}/members/{s}", teamId, b.getId()).header(AUTH, bearer(b.getUser())))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/registration/approve/{id}", regs.get(1).getId()).header(AUTH, bearer(lecturer.getUser())))
                .andExpect(status().isOk());
        assertEquals(2, regRepo.countByTopic_IdAndApprovedTrue(topic.getId()), "duyệt một dòng là duyệt cả nhóm");
        mvc.perform(get("/api/registration/topic/{id}", topic.getId()).header(AUTH, bearer(lecturer.getUser())))
                .andExpect(jsonPath("$[0].teamId").value(teamId))
                .andExpect(jsonPath("$[1].teamName").value("Nhóm Mây"));
    }

    @Test
    void topicWithoutRoomForWholeTeam_isRejected() throws Exception {
        teamOfAandB();
        Topic small = newTopic(lecturer, ws, 1);
        register(a, small).andExpect(status().isBadRequest()).andExpect(errorMessageContains("còn 1 chỗ, nhóm có 2 người"));
        assertEquals(0, regRepo.findByTopic_Id(small.getId()).size());
    }

    @Test
    void rejectAndCancel_applyToWholeTeam_onlyLeaderCancels() throws Exception {
        teamOfAandB();
        Topic t1 = newTopic(lecturer, ws, 3);
        register(a, t1).andExpect(status().isOk());
        Long first = regRepo.findByTopic_Id(t1.getId()).get(0).getId();
        mvc.perform(post("/api/registration/reject/{id}", first).param("reason", "Chưa phù hợp").header(AUTH, bearer(lecturer.getUser())))
                .andExpect(status().isOk());
        assertTrue(regRepo.findByTopic_Id(t1.getId()).stream().allMatch(r -> Boolean.FALSE.equals(r.getApproved())
                && "Chưa phù hợp".equals(r.getRejectReason())));

        Topic t2 = newTopic(lecturer, ws, 3);
        register(a, t2).andExpect(status().isOk());
        List<TopicRegistration> regs = regRepo.findByTopic_Id(t2.getId());
        Long ofB = regs.stream().filter(r -> r.getStudent().getId().equals(b.getId())).findFirst().orElseThrow().getId();
        mvc.perform(post("/api/registration/cancel/{id}", ofB).header(AUTH, bearer(b.getUser()))).andExpect(status().isForbidden());
        Long ofA = regs.stream().filter(r -> r.getStudent().getId().equals(a.getId())).findFirst().orElseThrow().getId();
        mvc.perform(post("/api/registration/cancel/{id}", ofA).header(AUTH, bearer(a.getUser()))).andExpect(status().isOk());
        assertEquals(0, regRepo.findByTopic_Id(t2.getId()).size(), "hủy cho cả nhóm");
    }

    @Test
    void invitationRules_outsiderDuplicateAndMaxSize() throws Exception {
        long teamId = teamId(createTeam(a, "Nhóm Gió").andExpect(status().isOk()));
        createTeam(a, "Nhóm khác").andExpect(status().isBadRequest()).andExpect(errorMessageContains("đã ở trong một nhóm"));
        invite(a, teamId, outsider).andExpect(status().isBadRequest()).andExpect(errorMessageContains("trong các lớp của đợt"));
        invite(b, teamId, c).andExpect(status().isForbidden());
        invite(a, teamId, b).andExpect(status().isOk());
        invite(a, teamId, b).andExpect(status().isBadRequest()).andExpect(errorMessageContains("đang chờ trả lời"));
        invite(a, teamId, c).andExpect(status().isOk());
        Student d = newStudent("svd", dept, cls);
        invite(a, teamId, d).andExpect(status().isBadRequest()).andExpect(errorMessageContains("tối đa 3 người"));

        // C lập nhóm riêng thì lời mời của nhóm A cho C bị hủy
        createTeam(c, "Nhóm C").andExpect(status().isOk());
        mvc.perform(get("/api/teams/mine").header(AUTH, bearer(a.getUser())))
                .andExpect(jsonPath("$[0].team.invitations", hasSize(1)))
                .andExpect(jsonPath("$[0].team.invitations[0].studentId").value(b.getId()));

        long inv = invitationOf(b);
        mvc.perform(post("/api/teams/invitations/{id}/decline", inv).header(AUTH, bearer(b.getUser()))).andExpect(status().isNoContent());
        accept(b, inv).andExpect(status().isBadRequest()).andExpect(errorMessageContains("đã được xử lý"));
    }

    @Test
    void leaderLeaves_nextMemberLeads_lastOneLeavingDisbands() throws Exception {
        long teamId = teamOfAandB();
        mvc.perform(delete("/api/teams/{t}/members/{s}", teamId, a.getId()).header(AUTH, bearer(a.getUser())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.leaderId").value(b.getId()))
                .andExpect(jsonPath("$.members", hasSize(1)));
        mvc.perform(delete("/api/teams/{t}/members/{s}", teamId, b.getId()).header(AUTH, bearer(b.getUser())))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/teams/mine").header(AUTH, bearer(b.getUser())))
                .andExpect(jsonPath("$[0].team").doesNotExist());
    }

    @Test
    void teamWorkspace_needsTeamToRegister_andIndividualWorkspaceHasNoTeams() throws Exception {
        Topic topic = newTopic(lecturer, ws, 3);
        register(c, topic).andExpect(status().isBadRequest()).andExpect(errorMessageContains("lập nhóm"));

        Workspace solo = newWorkspace(dept, "OPEN_REGISTRATION");
        assign(solo, cls);
        mvc.perform(post("/api/teams").header(AUTH, bearer(a.getUser())).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("workspaceId", solo.getId(), "name", "X"))))
                .andExpect(status().isBadRequest()).andExpect(errorMessageContains("từng người"));
        register(a, newTopic(lecturer, solo, 2)).andExpect(status().isOk()).andExpect(jsonPath("$.teamId").doesNotExist());
        mvc.perform(get("/api/teams/mine").header(AUTH, bearer(outsider.getUser()))).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(get("/api/teams/mine").header(AUTH, bearer(lecturer.getUser()))).andExpect(status().isForbidden());
    }

    @Test
    void departmentAdminSetsTeamMode_onlyBeforeRegistrationOpens() throws Exception {
        var admin = newUser("qtktm", "DEPARTMENT_ADMIN", dept);
        Workspace draft = newWorkspace(dept, "OPEN_TOPIC");
        mvc.perform(put("/api/workspaces/{id}", draft.getId()).header(AUTH, bearer(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"teamMode\":\"team\",\"maxTeamSize\":4}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.teamMode").value("TEAM"))
                .andExpect(jsonPath("$.maxTeamSize").value(4));
        mvc.perform(put("/api/workspaces/{id}", ws.getId()).header(AUTH, bearer(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"teamMode\":\"INDIVIDUAL\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(put("/api/workspaces/{id}", draft.getId()).header(AUTH, bearer(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maxTeamSize\":1}"))
                .andExpect(status().isBadRequest());
    }
}

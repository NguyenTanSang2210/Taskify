package com.taskify.calendar;

import com.jayway.jsonpath.JsonPath;
import com.taskify.entity.AcademicClass;
import com.taskify.entity.CalendarEvent;
import com.taskify.entity.Department;
import com.taskify.entity.Lecturer;
import com.taskify.entity.Milestone;
import com.taskify.entity.Student;
import com.taskify.entity.Topic;
import com.taskify.entity.Workspace;
import com.taskify.repository.CalendarEventRepository;
import com.taskify.repository.MilestoneRepository;
import com.taskify.security.AbstractSecurityIT;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** P5-C2 — đường dẫn lịch iCal: tạo, tải không cần đăng nhập, tạo lại / tắt làm đường dẫn cũ hết hiệu lực. */
@SuppressWarnings("null")
class CalendarFeedIT extends AbstractSecurityIT {

    @Autowired private CalendarEventRepository eventRepo;
    @Autowired private MilestoneRepository milestoneRepo;

    private Student student;
    private Lecturer lecturer;
    private Topic topic;

    @BeforeEach
    void setUp() {
        Department dept = newDepartment("CAL");
        AcademicClass cls = newClass(dept);
        Workspace ws = newWorkspace(dept, "IN_PROGRESS");
        lecturer = newLecturer("gvcal", dept);
        topic = newTopic(lecturer, ws, 2);
        student = newStudent("svcal", dept, cls);
        newRegistration(student, topic, true);
        Topic notMine = newTopic(lecturer, ws, 1);

        CalendarEvent e = new CalendarEvent();
        e.setTopic(topic);
        e.setTitle("Họp nhóm, tuần 3; mang máy");
        e.setStartTime(LocalDateTime.of(2027, 1, 10, 9, 0));
        eventRepo.save(e);
        Milestone m = new Milestone();
        m.setTopic(topic);
        m.setTitle("Nộp đề cương");
        m.setDeadline(LocalDateTime.of(2027, 1, 15, 23, 59));
        m.setCreatedAt(LocalDateTime.now());
        milestoneRepo.save(m);
        Milestone other = new Milestone();
        other.setTopic(notMine);
        other.setTitle("Mốc của đề tài khác");
        other.setDeadline(LocalDateTime.of(2027, 1, 20, 23, 59));
        other.setCreatedAt(LocalDateTime.now());
        milestoneRepo.save(other);
    }

    private String createLink(com.taskify.entity.User u) throws Exception {
        String body = mvc.perform(post("/api/calendar/feed-link").header(AUTH, bearer(u)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.enabled").value(true))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.path");
    }

    @Test
    void feedListsOwnEventsAndMilestones_withoutLogin_andRotationRevokesTheOldLink() throws Exception {
        String path = createLink(student.getUser());
        mvc.perform(get(path))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/calendar")))
                .andExpect(content().string(containsString("BEGIN:VCALENDAR")))
                .andExpect(content().string(containsString("SUMMARY:Họp nhóm\\, tuần 3\\; mang máy")))
                .andExpect(content().string(containsString("DTSTART:20270110T020000Z"))) // 9:00 giờ Việt Nam
                .andExpect(content().string(containsString("SUMMARY:Hạn nộp: Nộp đề cương")))
                .andExpect(content().string(not(containsString("Mốc của đề tài khác"))));

        // giảng viên hướng dẫn thấy cả hai đề tài của mình
        mvc.perform(get(createLink(lecturer.getUser()))).andExpect(content().string(containsString("Mốc của đề tài khác")));

        String newPath = createLink(student.getUser());
        mvc.perform(get(path)).andExpect(status().isNotFound());
        mvc.perform(get(newPath)).andExpect(status().isOk());
        mvc.perform(delete("/api/calendar/feed-link").header(AUTH, bearer(student.getUser()))).andExpect(status().isNoContent());
        mvc.perform(get(newPath)).andExpect(status().isNotFound());
        mvc.perform(get("/api/calendar/feed-link").header(AUTH, bearer(student.getUser()))).andExpect(jsonPath("$.enabled").value(false));
    }

    @Test
    void unknownOrMalformedToken_is404_andLinkManagementNeedsLogin() throws Exception {
        mvc.perform(get("/api/calendar/feed/{t}.ics", "a".repeat(43))).andExpect(status().isNotFound());
        mvc.perform(get("/api/calendar/feed/{t}.ics", "short")).andExpect(status().isNotFound());
        mvc.perform(post("/api/calendar/feed-link")).andExpect(status().isUnauthorized());
    }
}

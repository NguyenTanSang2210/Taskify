package com.taskify.controller;

import com.taskify.dto.request.DefenseScoreRequest;
import com.taskify.dto.response.DefenseDTO;
import com.taskify.service.DefenseScoreService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** P5-B4 — giảng viên chấm bảo vệ / phản biện, xem biên bản; sinh viên xem lịch bảo vệ. */
@RestController
@RequestMapping("/api/defense")
public class DefenseController {

    private final DefenseScoreService service;

    public DefenseController(DefenseScoreService service) {
        this.service = service;
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('LECTURER')")
    public List<DefenseDTO.Assignment> mine() {
        return service.mine();
    }

    @PutMapping("/topics/{defenseTopicId}/scores/{studentId}")
    @PreAuthorize("hasRole('LECTURER')")
    public DefenseDTO.MyStudent score(@PathVariable Long defenseTopicId, @PathVariable Long studentId,
                                      @Valid @RequestBody DefenseScoreRequest body) {
        return service.score(defenseTopicId, studentId, body);
    }

    @GetMapping("/committees/{id}/minutes")
    @PreAuthorize("hasAnyRole('LECTURER','DEPARTMENT_ADMIN','ADMIN')")
    public DefenseDTO.Minutes minutes(@PathVariable Long id) {
        return service.minutes(id);
    }

    @GetMapping("/schedule")
    @PreAuthorize("hasRole('STUDENT')")
    public List<DefenseDTO.Schedule> schedule() {
        return service.schedule();
    }
}

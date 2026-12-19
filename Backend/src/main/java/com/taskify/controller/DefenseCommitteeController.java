package com.taskify.controller;

import com.taskify.dto.request.DefenseCommitteeRequest;
import com.taskify.dto.request.DefenseMembersRequest;
import com.taskify.dto.request.DefenseTopicRequest;
import com.taskify.dto.request.OnCreate;
import com.taskify.dto.response.DefenseDTO;
import com.taskify.service.DefenseService;
import jakarta.validation.Valid;
import jakarta.validation.groups.Default;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/** P5-B4 — quản trị khoa lập hội đồng bảo vệ, thành viên, đề tài và phản biện. */
@RestController
@RequestMapping("/api/defense")
@PreAuthorize("hasAnyRole('DEPARTMENT_ADMIN','ADMIN')")
public class DefenseCommitteeController {

    private final DefenseService service;

    public DefenseCommitteeController(DefenseService service) {
        this.service = service;
    }

    @GetMapping("/committees")
    public DefenseDTO.WorkspaceCommittees list(@RequestParam Long workspaceId) {
        return service.list(workspaceId);
    }

    @PostMapping("/committees")
    public DefenseDTO.Committee create(@Validated({OnCreate.class, Default.class}) @RequestBody DefenseCommitteeRequest body) {
        return service.create(body);
    }

    @PutMapping("/committees/{id}")
    public DefenseDTO.Committee update(@PathVariable Long id, @Valid @RequestBody DefenseCommitteeRequest body) {
        return service.update(id, body);
    }

    @DeleteMapping("/committees/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/committees/{id}/members")
    public DefenseDTO.Committee members(@PathVariable Long id, @Valid @RequestBody DefenseMembersRequest body) {
        return service.setMembers(id, body);
    }

    @PostMapping("/committees/{id}/topics")
    public DefenseDTO.Committee addTopic(@PathVariable Long id, @Validated({OnCreate.class, Default.class}) @RequestBody DefenseTopicRequest body) {
        return service.addTopic(id, body);
    }

    @PutMapping("/topics/{defenseTopicId}")
    public DefenseDTO.Committee updateTopic(@PathVariable Long defenseTopicId, @Valid @RequestBody DefenseTopicRequest body) {
        return service.updateTopic(defenseTopicId, body);
    }

    @DeleteMapping("/topics/{defenseTopicId}")
    public DefenseDTO.Committee removeTopic(@PathVariable Long defenseTopicId) {
        return service.removeTopic(defenseTopicId);
    }
}

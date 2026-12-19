package com.taskify.controller;

import com.taskify.dto.request.ProgressCommentRequest;
import com.taskify.dto.request.ProgressCreateRequest;
import com.taskify.dto.request.ProgressStatusRequest;
import com.taskify.dto.response.*;
import com.taskify.dto.response.PageResponse;
import com.taskify.service.ProgressService;
import com.taskify.util.Pages;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService service;

    public ProgressController(ProgressService service) {
        this.service = service;
    }

    @PostMapping("/create")
    @PreAuthorize("hasRole('STUDENT')")
    public ProgressReportDTO create(@RequestParam Long studentId,
                                 @RequestParam Long topicId,
                                 @Valid @RequestBody ProgressCreateRequest body) {
        return service.create(studentId, topicId, body);
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT','LECTURER','ADMIN','DEPARTMENT_ADMIN')")
    public List<ProgressReportDTO> listByStudent(@PathVariable Long studentId,
                                              @RequestParam(required = false) Long topicId) {
        return service.listByStudent(studentId, topicId);
    }

    @GetMapping("/topic/{topicId}")
    @PreAuthorize("hasAnyRole('LECTURER','ADMIN','DEPARTMENT_ADMIN')")
    public PageResponse<ProgressReportDTO> listByTopic(@PathVariable Long topicId,
                                                       @RequestParam(defaultValue = "0") int page,
                                                       @RequestParam(defaultValue = Pages.DEFAULT_SIZE) int size) {
        return service.listByTopic(topicId, page, size);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('STUDENT')")
    public ProgressReportDTO updateStatus(@PathVariable Long id,
                                       @Valid @RequestBody ProgressStatusRequest body) {
        return service.updateStatus(id, body);
    }

    @PutMapping("/{id}/comment")
    @PreAuthorize("hasAnyRole('LECTURER','ADMIN')")
    public ProgressReportDTO addComment(@PathVariable Long id,
                                     @Valid @RequestBody ProgressCommentRequest body) {
        return service.addComment(id, body);
    }
}

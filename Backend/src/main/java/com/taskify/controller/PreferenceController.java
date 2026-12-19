package com.taskify.controller;

import com.taskify.dto.request.PreferenceRequest;
import com.taskify.dto.response.PreferenceDTO;
import com.taskify.service.PreferenceService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** P5-B5 — nguyện vọng đề tài (sinh viên) và xếp đề tài tự động (quản trị khoa). */
@RestController
@RequestMapping("/api/preferences")
public class PreferenceController {

    private final PreferenceService service;

    public PreferenceController(PreferenceService service) {
        this.service = service;
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('STUDENT')")
    public List<PreferenceDTO.Mine> mine() {
        return service.mine();
    }

    @PutMapping
    @PreAuthorize("hasRole('STUDENT')")
    public PreferenceDTO.Mine submit(@Valid @RequestBody PreferenceRequest body) {
        return service.submit(body);
    }

    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('DEPARTMENT_ADMIN','ADMIN')")
    public PreferenceDTO.Summary summary(@RequestParam Long workspaceId) {
        return service.summary(workspaceId);
    }

    @PostMapping("/allocate")
    @PreAuthorize("hasAnyRole('DEPARTMENT_ADMIN','ADMIN')")
    public PreferenceDTO.AllocationResult allocate(@RequestParam Long workspaceId) {
        return service.allocate(workspaceId);
    }
}

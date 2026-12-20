package com.taskify.controller;

import com.taskify.dto.response.DossierDTO;
import com.taskify.service.DossierService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** P5-C5 — hồ sơ đồ án của một đề tài (giao diện in / lưu PDF). */
@RestController
@RequestMapping("/api/dossier")
public class DossierController {

    private final DossierService service;

    public DossierController(DossierService service) {
        this.service = service;
    }

    @GetMapping("/{topicId}")
    public DossierDTO get(@PathVariable Long topicId) {
        return service.get(topicId);
    }
}

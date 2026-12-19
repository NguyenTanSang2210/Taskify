package com.taskify.controller;

import com.taskify.dto.request.CalendarEventRequest;
import com.taskify.dto.response.*;
import com.taskify.service.CalendarService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Lịch của đề tài. Xem: thành viên đề tài. Tạo/xóa: chỉ người quản lý đề tài đó. */
@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private final CalendarService service;

    public CalendarController(CalendarService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<CalendarEventDTO> list(@RequestParam Long topicId) {
        return service.list(topicId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('LECTURER','ADMIN')")
    public CalendarEventDTO create(@Valid @RequestBody CalendarEventRequest body) {
        return service.create(body);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('LECTURER','ADMIN')")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

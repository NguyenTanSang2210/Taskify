package com.taskify.controller;

import com.taskify.service.CalendarFeedService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

/**
 * P5-C2 — đường dẫn lịch iCal. Tạo / tắt đường dẫn cần đăng nhập; tải lịch thì không (ứng dụng lịch không gửi
 * token), mã bí mật trong đường dẫn là quyền truy cập.
 */
@RestController
@RequestMapping("/api/calendar")
public class CalendarFeedController {

    private final CalendarFeedService service;

    public CalendarFeedController(CalendarFeedService service) {
        this.service = service;
    }

    @GetMapping("/feed-link")
    public CalendarFeedService.FeedStatus status() {
        return service.status();
    }

    @PostMapping("/feed-link")
    public CalendarFeedService.FeedStatus rotate() {
        return service.rotate();
    }

    @DeleteMapping("/feed-link")
    public ResponseEntity<Void> revoke() {
        service.revoke();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/feed/{token}.ics")
    public ResponseEntity<String> feed(@PathVariable String token) {
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "calendar", java.nio.charset.StandardCharsets.UTF_8))
                .cacheControl(CacheControl.maxAge(Duration.ofMinutes(15)).cachePrivate())
                .header("X-Robots-Tag", "noindex")
                .body(service.feed(token));
    }
}

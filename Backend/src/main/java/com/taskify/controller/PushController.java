package com.taskify.controller;

import com.taskify.service.push.PushService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** P5-C1 — bật / tắt thông báo đẩy trên trình duyệt hoặc điện thoại đang dùng. */
@RestController
@RequestMapping("/api/push")
public class PushController {

    private final PushService service;

    public PushController(PushService service) {
        this.service = service;
    }

    public record Keys(@NotBlank @Size(max = 128) String p256dh, @NotBlank @Size(max = 64) String auth) {
    }

    /** Đúng định dạng {@code PushSubscription.toJSON()} của trình duyệt. */
    public record SubscribeRequest(@NotBlank @Size(max = 1024) String endpoint, @NotNull @Valid Keys keys) {
    }

    public record UnsubscribeRequest(@NotBlank @Size(max = 1024) String endpoint) {
    }

    @GetMapping("/config")
    public PushService.PushConfig config() {
        return service.config();
    }

    @PostMapping("/subscriptions")
    public PushService.PushConfig subscribe(@Valid @RequestBody SubscribeRequest body) {
        return service.subscribe(body.endpoint(), body.keys().p256dh(), body.keys().auth());
    }

    @DeleteMapping("/subscriptions")
    public ResponseEntity<Void> unsubscribe(@Valid @RequestBody UnsubscribeRequest body) {
        service.unsubscribe(body.endpoint());
        return ResponseEntity.noContent().build();
    }
}

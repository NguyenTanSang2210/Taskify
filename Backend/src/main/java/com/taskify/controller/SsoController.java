package com.taskify.controller;

import com.taskify.dto.LoginResponse;
import com.taskify.security.SessionCookies;
import com.taskify.service.sso.SsoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

/** P5-C3 — đăng nhập bằng tài khoản trường (OpenID Connect). */
@RestController
@RequestMapping("/api/auth/sso")
public class SsoController {

    private final SsoService sso;
    private final SessionCookies sessions;

    public SsoController(SsoService sso, SessionCookies sessions) {
        this.sso = sso;
        this.sessions = sessions;
    }

    public record CallbackRequest(@NotBlank @Size(max = 4096) String code, @NotBlank @Size(max = 256) String state) {
    }

    @GetMapping("/config")
    public SsoService.SsoConfig config() {
        return sso.config();
    }

    @PostMapping("/start")
    public SsoService.StartResult start(HttpServletRequest http, HttpServletResponse res) {
        return sso.start(http, res);
    }

    @PostMapping("/callback")
    public LoginResponse callback(@Valid @RequestBody CallbackRequest body, HttpServletRequest http, HttpServletResponse res) {
        return sessions.start(sso.callback(body.code(), body.state(), http, res), http, res);
    }
}

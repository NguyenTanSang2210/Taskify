package com.taskify.sso;

import com.jayway.jsonpath.JsonPath;
import com.taskify.entity.Department;
import com.taskify.entity.User;
import com.taskify.security.AbstractSecurityIT;
import com.taskify.service.sso.OidcClient;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * P5-C3 — đăng nhập bằng tài khoản trường: ghép theo email đã xác minh, giảng viên vẫn qua OTP, phiên dở phải đúng
 * trình duyệt (cookie + state), id_token sai nonce / client bị từ chối.
 */
@SuppressWarnings("null")
class SsoIT extends AbstractSecurityIT {

    private static final String ISSUER = "https://login.truong.test";
    private static final JsonMapper JSON = JsonMapper.builder().build();

    @DynamicPropertySource
    static void sso(DynamicPropertyRegistry registry) {
        registry.add("app.sso.issuer", () -> ISSUER);
        registry.add("app.sso.client-id", () -> "taskify");
        registry.add("app.sso.client-secret", () -> "bi-mat");
        registry.add("app.sso.display-name", () -> "Tài khoản ĐH Test");
    }

    @MockitoBean private OidcClient oidc;

    private User student;
    private User lecturer;

    @BeforeEach
    void setUp() throws Exception {
        Department dept = newDepartment("SSO");
        student = newUser("svsso", "STUDENT", dept);
        lecturer = newUser("gvsso", "LECTURER", dept);
        when(oidc.discover(anyString())).thenReturn(new OidcClient.Discovery(ISSUER, ISSUER + "/authorize", ISSUER + "/token"));
    }

    private record Started(Cookie cookie, String state, String nonce) {
    }

    private Started start() throws Exception {
        MvcResult r = mvc.perform(post("/api/auth/sso/start")).andExpect(status().isOk()).andReturn();
        String url = JsonPath.read(r.getResponse().getContentAsString(), "$.authorizationUrl");
        assertThat(url).startsWith(ISSUER + "/authorize?").contains("code_challenge_method=S256").contains("client_id=taskify");
        Map<String, String> q = Arrays.stream(URI.create(url).getRawQuery().split("&")).map(p -> p.split("=", 2))
                .collect(Collectors.toMap(p -> p[0], p -> URLDecoder.decode(p[1], StandardCharsets.UTF_8)));
        Cookie c = r.getResponse().getCookie("taskify_sso");
        assertThat(c).isNotNull();
        assertThat(c.isHttpOnly()).isTrue();
        return new Started(c, q.get("state"), q.get("nonce"));
    }

    private void idp(Map<String, Object> claims) throws Exception {
        String b = Base64.getUrlEncoder().withoutPadding().encodeToString(JSON.writeValueAsBytes(claims));
        String idToken = "eyJhbGciOiJSUzI1NiJ9." + b + ".chu-ky";
        when(oidc.exchange(anyString(), any())).thenReturn(JSON.readTree("{\"id_token\":\"" + idToken + "\",\"access_token\":\"x\"}"));
    }

    private Map<String, Object> claims(String email, String nonce) {
        Map<String, Object> c = new LinkedHashMap<>();
        c.put("iss", ISSUER);
        c.put("aud", "taskify");
        c.put("exp", Instant.now().plusSeconds(300).getEpochSecond());
        c.put("nonce", nonce);
        c.put("email", email);
        c.put("email_verified", true);
        return c;
    }

    private ResultActions callback(Started s, String state) throws Exception {
        return mvc.perform(post("/api/auth/sso/callback").cookie(s.cookie()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"code\":\"ma-dang-nhap\",\"state\":\"" + state + "\"}"));
    }

    @Test
    void configIsPublic() throws Exception {
        mvc.perform(get("/api/auth/sso/config")).andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(true)).andExpect(jsonPath("$.displayName").value("Tài khoản ĐH Test"));
    }

    @Test
    void studentWithVerifiedEmailIsSignedIn() throws Exception {
        Started s = start();
        idp(claims(student.getEmail().toUpperCase(), s.nonce()));
        MvcResult r = callback(s, s.state()).andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("NONE"))
                .andExpect(jsonPath("$.username").value(student.getUsername()))
                .andExpect(jsonPath("$.token").isNotEmpty()).andReturn();
        assertThat(r.getResponse().getCookie("taskify_refresh")).isNotNull();
        // cookie phiên dở bị xóa: dùng lại lần hai bị từ chối
        assertThat(r.getResponse().getCookie("taskify_sso").getMaxAge()).isZero();
    }

    @Test
    void lecturerStillNeedsOtp() throws Exception {
        Started s = start();
        idp(claims(lecturer.getEmail(), s.nonce()));
        callback(s, s.state()).andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("OTP"))
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void rejectsWrongStateMissingCookieAndTamperedCookie() throws Exception {
        Started s = start();
        idp(claims(student.getEmail(), s.nonce()));
        callback(s, "khac").andExpect(status().isBadRequest());
        mvc.perform(post("/api/auth/sso/callback").contentType(MediaType.APPLICATION_JSON)
                .content("{\"code\":\"x\",\"state\":\"" + s.state() + "\"}")).andExpect(status().isBadRequest());
        String v = s.cookie().getValue();
        Cookie forged = new Cookie("taskify_sso", v.substring(0, v.length() - 1) + (v.endsWith("A") ? "B" : "A")); // luôn khác chữ ký thật
        callback(new Started(forged, s.state(), s.nonce()), s.state()).andExpect(status().isBadRequest());
    }

    @Test
    void rejectsUnverifiedUnknownAndMismatchedTokens() throws Exception {
        Started s1 = start();
        Map<String, Object> unverified = claims(student.getEmail(), s1.nonce());
        unverified.put("email_verified", false);
        idp(unverified);
        callback(s1, s1.state()).andExpect(status().isBadRequest()).andExpect(errorMessageContains("chưa được xác minh"));

        Started s2 = start();
        idp(claims("khong-co@truong.test", s2.nonce()));
        callback(s2, s2.state()).andExpect(status().isBadRequest()).andExpect(errorMessageContains("Chưa có tài khoản Taskify"));

        Started s3 = start();
        idp(claims(student.getEmail(), "nonce-khac"));
        callback(s3, s3.state()).andExpect(status().isBadRequest());

        Started s4 = start();
        Map<String, Object> otherClient = claims(student.getEmail(), s4.nonce());
        otherClient.put("aud", "ung-dung-khac");
        idp(otherClient);
        callback(s4, s4.state()).andExpect(status().isBadRequest());
    }
}

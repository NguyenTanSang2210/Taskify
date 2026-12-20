package com.taskify.service.sso;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** P5-C3 — khi khai tên miền trường: chỉ nhận email của tên miền đó (kể cả máy chủ không gửi email_verified). */
class SsoEmailRuleTest {

    private static final JsonMapper JSON = JsonMapper.builder().build();

    private static SsoService withDomain(String domain) {
        return new SsoService(null, null, null, null, null, "https://login.truong.test", "taskify", "s", "Trường", "",
                domain, "https://taskify.test", true, "khoa");
    }

    @Test
    void schoolDomainIsTrustedWithoutEmailVerifiedFlag() {
        SsoService s = withDomain("@truong.edu.vn");
        assertThat(s.verifiedEmail(JSON.readTree("{\"preferred_username\":\"An.Tran@Truong.edu.vn\"}"))).isEqualTo("an.tran@truong.edu.vn");
        assertThatThrownBy(() -> s.verifiedEmail(JSON.readTree("{\"email\":\"an@gmail.com\",\"email_verified\":true}")))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("@truong.edu.vn");
        assertThatThrownBy(() -> s.verifiedEmail(JSON.readTree("{\"email\":\"x@truong.edu.vn.evil.com\",\"email_verified\":true}")))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void withoutDomainRequiresVerifiedEmail() {
        SsoService s = withDomain("");
        assertThat(s.verifiedEmail(JSON.readTree("{\"email\":\"an@gmail.com\",\"email_verified\":true}"))).isEqualTo("an@gmail.com");
        assertThatThrownBy(() -> s.verifiedEmail(JSON.readTree("{\"email\":\"an@gmail.com\"}"))).isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void signedCookieRejectsTampering() {
        SsoService s = withDomain("");
        String v = s.sign("{\"s\":\"abc\"}".getBytes());
        assertThat(s.verify(v)).isPresent();
        assertThat(s.verify(v.substring(0, v.length() - 2) + "xx")).isEmpty();
        assertThat(withDomain("").verify("eyJzIjoiYWJjIn0.sai")).isEmpty();
    }
}

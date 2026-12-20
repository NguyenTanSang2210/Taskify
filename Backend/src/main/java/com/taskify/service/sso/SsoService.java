package com.taskify.service.sso;

import com.taskify.dto.LoginResponse;
import com.taskify.entity.User;
import com.taskify.repository.UserRepository;
import com.taskify.security.RateLimiter;
import com.taskify.service.AuditLogService;
import com.taskify.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * P5-C3 — đăng nhập bằng tài khoản trường (OpenID Connect, luồng authorization code + PKCE). Chỉ ghép với tài khoản
 * Taskify đã có (khớp email), không tự tạo tài khoản. Thiếu cấu hình thì tắt, nút đăng nhập bằng tài khoản trường ẩn.
 *
 * <p>Trạng thái đăng nhập dở (state, nonce, code_verifier) nằm trong cookie HttpOnly có chữ ký HMAC, sống 10 phút —
 * chạy nhiều instance không cần lưu chung. id_token nhận thẳng từ máy chủ đăng nhập qua HTTPS nên chỉ kiểm các
 * trường iss / aud / exp / nonce (OpenID Connect Core 3.1.3.7, bước 6).
 */
@Service
public class SsoService {

    private static final Logger log = LoggerFactory.getLogger(SsoService.class);
    static final String COOKIE = "taskify_sso";
    private static final String COOKIE_PATH = "/api/auth/sso";
    private static final Duration TTL = Duration.ofMinutes(10);
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OidcClient oidc;
    private final UserRepository userRepo;
    private final AuthService authService;
    private final AuditLogService audit;
    private final RateLimiter rateLimiter;
    private final String issuer;
    private final String clientId;
    private final String clientSecret;
    private final String displayName;
    private final String redirectUri;
    private final String emailDomain;
    private final boolean secureCookie;
    private final byte[] signingKey;

    public SsoService(OidcClient oidc, UserRepository userRepo, AuthService authService, AuditLogService audit, RateLimiter rateLimiter,
                      @Value("${app.sso.issuer:}") String issuer,
                      @Value("${app.sso.client-id:}") String clientId,
                      @Value("${app.sso.client-secret:}") String clientSecret,
                      @Value("${app.sso.display-name:Tài khoản trường}") String displayName,
                      @Value("${app.sso.redirect-uri:}") String redirectUri,
                      @Value("${app.sso.email-domain:}") String emailDomain,
                      @Value("${app.cors.allowed-origins:http://localhost:5175}") String origins,
                      @Value("${app.auth.refresh-cookie-secure:true}") boolean secureCookie,
                      @Value("${jwt.secret:}") String jwtSecret) {
        this.oidc = oidc;
        this.userRepo = userRepo;
        this.authService = authService;
        this.audit = audit;
        this.rateLimiter = rateLimiter;
        this.issuer = issuer.trim().replaceAll("/+$", "");
        this.clientId = clientId.trim();
        this.clientSecret = clientSecret.trim();
        this.displayName = displayName.isBlank() ? "Tài khoản trường" : displayName.trim();
        String firstOrigin = origins.split(",")[0].trim();
        this.redirectUri = redirectUri.isBlank() ? firstOrigin + "/login/sso" : redirectUri.trim();
        this.emailDomain = emailDomain.trim().toLowerCase(Locale.ROOT).replaceFirst("^@", "");
        this.secureCookie = secureCookie;
        // Khóa riêng cho cookie SSO, dẫn xuất từ JWT_SECRET (không dùng lại nguyên khóa ký token)
        this.signingKey = hmac(("taskify-sso:" + jwtSecret).getBytes(StandardCharsets.UTF_8), "cookie".getBytes(StandardCharsets.UTF_8));
    }

    public record SsoConfig(boolean enabled, String displayName) {
    }

    public record StartResult(String authorizationUrl) {
    }

    public boolean enabled() {
        return !issuer.isBlank() && issuer.startsWith("https://") && !clientId.isBlank() && !clientSecret.isBlank();
    }

    public SsoConfig config() {
        return new SsoConfig(enabled(), enabled() ? displayName : null);
    }

    public StartResult start(HttpServletRequest request, HttpServletResponse response) {
        requireEnabled();
        rateLimiter.check("sso-start", clientIp(request), 20, Duration.ofMinutes(1));
        OidcClient.Discovery d = discovery();
        String state = random(24);
        String nonce = random(24);
        String verifier = random(48);
        Map<String, Object> pending = new LinkedHashMap<>();
        pending.put("s", state);
        pending.put("n", nonce);
        pending.put("v", verifier);
        pending.put("e", Instant.now().plus(TTL).getEpochSecond());
        writeCookie(response, sign(JSON.writeValueAsBytes(pending)), TTL);

        Map<String, String> q = new LinkedHashMap<>();
        q.put("response_type", "code");
        q.put("client_id", clientId);
        q.put("redirect_uri", redirectUri);
        q.put("scope", "openid email profile");
        q.put("state", state);
        q.put("nonce", nonce);
        q.put("code_challenge", b64(sha256(verifier.getBytes(StandardCharsets.US_ASCII))));
        q.put("code_challenge_method", "S256");
        q.put("prompt", "select_account");
        String sep = d.authorizationEndpoint().contains("?") ? "&" : "?";
        return new StartResult(d.authorizationEndpoint() + sep + query(q));
    }

    public LoginResponse callback(String code, String state, HttpServletRequest request, HttpServletResponse response) {
        requireEnabled();
        String ip = clientIp(request);
        rateLimiter.check("sso-callback", ip, 20, Duration.ofMinutes(1));
        JsonNode pending = readCookie(request).orElseThrow(() -> fail("Phiên đăng nhập bằng tài khoản trường đã hết hạn. Hãy bấm đăng nhập lại."));
        writeCookie(response, "", Duration.ZERO); // dùng một lần
        if (pending.path("e").asLong() < Instant.now().getEpochSecond()
                || !MessageDigest.isEqual(pending.path("s").asString().getBytes(StandardCharsets.UTF_8), String.valueOf(state).getBytes(StandardCharsets.UTF_8))) {
            throw fail("Phiên đăng nhập bằng tài khoản trường không khớp. Hãy bấm đăng nhập lại.");
        }

        Map<String, String> form = new LinkedHashMap<>();
        form.put("grant_type", "authorization_code");
        form.put("code", code);
        form.put("redirect_uri", redirectUri);
        form.put("client_id", clientId);
        form.put("client_secret", clientSecret);
        form.put("code_verifier", pending.path("v").asString());
        JsonNode tokens;
        try {
            tokens = oidc.exchange(discovery().tokenEndpoint(), form);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw unavailable();
        } catch (Exception e) {
            log.warn("Đổi mã đăng nhập tài khoản trường lỗi: {}", e.getMessage());
            throw fail("Máy chủ đăng nhập của trường không chấp nhận. Hãy thử đăng nhập lại.");
        }
        JsonNode claims = idTokenClaims(tokens.path("id_token").asString(), pending.path("n").asString());
        String email = verifiedEmail(claims);
        User user = userRepo.findByEmail(email).orElse(null);
        if (user == null) {
            audit.log("LOGIN_SSO_UNKNOWN", "User", email, "ip=" + ip, email);
            throw fail("Chưa có tài khoản Taskify nào dùng email " + email + ". Hãy nhờ quản trị khoa thêm tài khoản cho bạn.");
        }
        audit.log("LOGIN_SSO", "User", user.getId().toString(), "ip=" + ip, user.getUsername());
        return authService.loginWithSso(user, ip);
    }

    // ------------------------------------------------------------------ id_token

    JsonNode idTokenClaims(String idToken, String nonce) {
        String[] parts = idToken == null ? new String[0] : idToken.split("\\.");
        if (parts.length != 3) throw fail("Máy chủ đăng nhập của trường không trả thông tin tài khoản.");
        JsonNode c;
        try {
            c = JSON.readTree(Base64.getUrlDecoder().decode(parts[1]));
        } catch (RuntimeException e) {
            throw fail("Máy chủ đăng nhập của trường trả thông tin không đọc được.");
        }
        String iss = c.path("iss").asString().replaceAll("/+$", "");
        boolean audOk = c.path("aud").isArray()
                ? java.util.stream.StreamSupport.stream(c.path("aud").spliterator(), false).anyMatch(a -> clientId.equals(a.asString()))
                : clientId.equals(c.path("aud").asString());
        long now = Instant.now().getEpochSecond();
        if (!iss.equals(discovery().issuer().replaceAll("/+$", "")) || !audOk || c.path("exp").asLong() + 60 < now
                || !nonce.equals(c.path("nonce").asString())) {
            throw fail("Thông tin đăng nhập từ trường không hợp lệ. Hãy thử đăng nhập lại.");
        }
        return c;
    }

    /**
     * Email chỉ được tin khi máy chủ đăng nhập xác nhận ({@code email_verified}) hoặc thuộc tên miền của trường đã cấu
     * hình (tên miền do trường quản lý, như tài khoản Microsoft / Google Workspace của trường).
     */
    String verifiedEmail(JsonNode c) {
        String email = c.path("email").asString();
        if (email.isBlank()) email = c.path("preferred_username").asString();
        email = email.trim().toLowerCase(Locale.ROOT);
        if (!email.contains("@")) throw fail("Tài khoản trường không có email, không ghép được với Taskify.");
        boolean inDomain = !emailDomain.isBlank() && email.endsWith("@" + emailDomain);
        if (!emailDomain.isBlank() && !inDomain) {
            throw fail("Chỉ nhận tài khoản có email @" + emailDomain + ".");
        }
        if (!inDomain && !c.path("email_verified").asBoolean(false)) {
            throw fail("Email của tài khoản trường chưa được xác minh.");
        }
        return email;
    }

    // ------------------------------------------------------------------ nội bộ

    private OidcClient.Discovery discovery() {
        try {
            return oidc.discover(issuer);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw unavailable();
        } catch (Exception e) {
            log.warn("Không đọc được cấu hình đăng nhập của trường {}: {}", issuer, e.getMessage());
            throw unavailable();
        }
    }

    private void requireEnabled() {
        if (!enabled()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Chưa bật đăng nhập bằng tài khoản trường.");
    }

    private void writeCookie(HttpServletResponse response, String value, Duration maxAge) {
        response.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(COOKIE, value).httpOnly(true).secure(secureCookie)
                .sameSite("Lax").path(COOKIE_PATH).maxAge(maxAge).build().toString());
    }

    private Optional<JsonNode> readCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return Optional.empty();
        return Arrays.stream(cookies).filter(c -> COOKIE.equals(c.getName())).map(Cookie::getValue).findFirst().flatMap(this::verify);
    }

    String sign(byte[] payload) {
        String body = b64(payload);
        return body + "." + b64(hmac(signingKey, body.getBytes(StandardCharsets.US_ASCII)));
    }

    Optional<JsonNode> verify(String value) {
        int dot = value == null ? -1 : value.indexOf('.');
        if (dot <= 0) return Optional.empty();
        String body = value.substring(0, dot);
        byte[] expected = b64(hmac(signingKey, body.getBytes(StandardCharsets.US_ASCII))).getBytes(StandardCharsets.US_ASCII);
        if (!MessageDigest.isEqual(expected, value.substring(dot + 1).getBytes(StandardCharsets.US_ASCII))) return Optional.empty();
        try {
            return Optional.of(JSON.readTree(Base64.getUrlDecoder().decode(body)));
        } catch (RuntimeException e) {
            return Optional.empty();
        }
    }

    private static ResponseStatusException fail(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static ResponseStatusException unavailable() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Không kết nối được máy chủ đăng nhập của trường. Hãy thử lại sau.");
    }

    private static String clientIp(HttpServletRequest request) {
        return request.getRemoteAddr();
    }

    private static String query(Map<String, String> q) {
        StringBuilder sb = new StringBuilder();
        q.forEach((k, v) -> sb.append(sb.isEmpty() ? "" : "&").append(URLEncoder.encode(k, StandardCharsets.UTF_8))
                .append('=').append(URLEncoder.encode(v, StandardCharsets.UTF_8)));
        return sb.toString();
    }

    private static String random(int bytes) {
        byte[] b = new byte[bytes];
        RANDOM.nextBytes(b);
        return b64(b);
    }

    private static String b64(byte[] b) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    private static byte[] sha256(byte[] b) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(b);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static byte[] hmac(byte[] key, byte[] data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}

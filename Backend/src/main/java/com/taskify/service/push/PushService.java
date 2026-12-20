package com.taskify.service.push;

import com.taskify.entity.Notification;
import com.taskify.entity.PushSubscription;
import com.taskify.entity.User;
import com.taskify.repository.PushSubscriptionRepository;
import com.taskify.service.SecurityScopeService;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Set;

/**
 * P5-C1 — đăng ký / hủy thông báo đẩy của trình duyệt, và xếp hàng gửi đẩy cho mỗi thông báo trong ứng dụng.
 * Chưa cấu hình khóa VAPID thì tính năng tắt: giao diện ẩn nút bật, thông báo vẫn có trong ứng dụng như cũ.
 */
@Service
@SuppressWarnings("null")
public class PushService {

    /** Mỗi người tối đa chừng này thiết bị; đăng ký thêm thì thiết bị cũ nhất bị thay. */
    static final int MAX_DEVICES = 10;

    /**
     * Chỉ gửi tới dịch vụ đẩy của trình duyệt (Chrome/Edge, Firefox, Safari, Windows): endpoint do trình duyệt cấp,
     * nhưng máy chủ sẽ POST tới đó nên không nhận địa chỉ tùy ý (tránh bị dùng để gọi vào mạng nội bộ).
     */
    static final Set<String> ALLOWED_HOST_SUFFIXES = Set.of(
            "fcm.googleapis.com", "android.googleapis.com", "push.services.mozilla.com",
            "push.apple.com", "notify.windows.com");

    private final PushSubscriptionRepository repo;
    private final SecurityScopeService scope;
    private final VapidKeys vapid;
    private final ApplicationEventPublisher events;

    public PushService(PushSubscriptionRepository repo, SecurityScopeService scope, VapidKeys vapid,
                       ApplicationEventPublisher events) {
        this.repo = repo;
        this.scope = scope;
        this.vapid = vapid;
        this.events = events;
    }

    public record PushConfig(boolean enabled, String publicKey, long devices) {
    }

    /** Gửi đi sau khi transaction tạo thông báo commit (xem {@link PushDispatcher}). */
    public record PushRequested(Long userId, String title, String body, String link, String tag) {
    }

    @Transactional(readOnly = true)
    public PushConfig config() {
        if (!vapid.enabled()) return new PushConfig(false, null, 0);
        return new PushConfig(true, vapid.publicKeyB64(), repo.countByUser_Id(scope.requireCurrentUser().getId()));
    }

    @Transactional
    public PushConfig subscribe(String endpoint, String p256dh, String auth) {
        if (!vapid.enabled()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Máy chủ chưa bật thông báo đẩy.");
        }
        requireAllowedEndpoint(endpoint);
        requireKeys(p256dh, auth);
        User me = scope.requireCurrentUser();
        String hash = sha256(endpoint);
        // Cùng một trình duyệt đăng ký lại (hoặc đổi người đăng nhập trên máy dùng chung): cập nhật dòng cũ
        PushSubscription sub = repo.findByEndpointHash(hash).orElseGet(PushSubscription::new);
        if (sub.getId() == null) {
            var mine = repo.findByUser_Id(me.getId());
            if (mine.size() >= MAX_DEVICES) {
                mine.stream().min(java.util.Comparator.comparing(PushSubscription::getCreatedAt))
                        .ifPresent(repo::delete);
            }
            sub.setCreatedAt(LocalDateTime.now());
        }
        sub.setUser(me);
        sub.setEndpoint(endpoint);
        sub.setEndpointHash(hash);
        sub.setP256dh(p256dh);
        sub.setAuth(auth);
        repo.save(sub);
        return config();
    }

    @Transactional
    public void unsubscribe(String endpoint) {
        if (endpoint == null || endpoint.isBlank()) return;
        Long me = scope.requireCurrentUser().getId();
        repo.findByEndpointHash(sha256(endpoint))
                .filter(s -> s.getUser().getId().equals(me))
                .ifPresent(repo::delete);
    }

    /** Gọi từ {@code NotificationService.publish}: chỉ phát sự kiện, việc gửi chạy trên luồng riêng sau commit. */
    public void queue(Notification n) {
        if (!vapid.enabled() || n.getUser() == null) return;
        String link = n.getLinkPath() != null && n.getLinkPath().startsWith("/") ? n.getLinkPath() : "/notifications";
        events.publishEvent(new PushRequested(n.getUser().getId(), shorten(n.getTitle(), 120),
                shorten(n.getContent(), 300), link, n.getId() == null ? null : "notification-" + n.getId()));
    }

    static void requireAllowedEndpoint(String endpoint) {
        URI uri;
        try {
            uri = URI.create(endpoint == null ? "" : endpoint.trim());
        } catch (IllegalArgumentException e) {
            throw badEndpoint();
        }
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
        boolean allowed = ALLOWED_HOST_SUFFIXES.stream().anyMatch(s -> host.equals(s) || host.endsWith("." + s));
        if (!"https".equals(uri.getScheme()) || uri.getUserInfo() != null || uri.getPort() != -1 || !allowed
                || endpoint.length() > 1024) {
            throw badEndpoint();
        }
    }

    private static void requireKeys(String p256dh, String auth) {
        try {
            if (PushCrypto.fromB64(p256dh).length != 65 || PushCrypto.fromB64(auth).length != 16) {
                throw new IllegalArgumentException();
            }
            PushCrypto.publicKey(PushCrypto.fromB64(p256dh));
        } catch (RuntimeException | GeneralSecurityException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Khóa thông báo của trình duyệt không hợp lệ.");
        }
    }

    private static ResponseStatusException badEndpoint() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trình duyệt này không hỗ trợ thông báo đẩy.");
    }

    private static String shorten(String s, int max) {
        if (s == null) return "";
        String t = s.strip();
        return t.length() <= max ? t : t.substring(0, max - 1) + "…";
    }

    static String sha256(String raw) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("SHA-256 không khả dụng", e);
        }
    }
}

package com.taskify.service.push;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Khóa VAPID của máy chủ (định danh máy chủ với dịch vụ đẩy). Tạo một lần bằng {@code scripts/gen-vapid.mjs}, đặt
 * vào PUSH_VAPID_PUBLIC_KEY / PUSH_VAPID_PRIVATE_KEY. Thiếu hoặc sai khóa thì thông báo đẩy tắt.
 */
@Component
public class VapidKeys {

    private static final Logger log = LoggerFactory.getLogger(VapidKeys.class);

    private final byte[] publicKey;
    private final byte[] privateKey;
    private final String subject;

    public VapidKeys(@Value("${app.push.vapid-public-key:}") String publicKey,
                     @Value("${app.push.vapid-private-key:}") String privateKey,
                     @Value("${app.push.subject:mailto:admin@taskify.local}") String subject) {
        byte[] pub = null;
        byte[] priv = null;
        if (!publicKey.isBlank() && !privateKey.isBlank()) {
            try {
                pub = PushCrypto.fromB64(publicKey.trim());
                priv = PushCrypto.fromB64(privateKey.trim());
                PushCrypto.publicKey(pub);
                PushCrypto.privateKey(priv);
                if (pub.length != 65 || priv.length != 32) throw new IllegalArgumentException("độ dài khóa");
            } catch (Exception e) {
                log.error("Khóa VAPID không hợp lệ, tắt thông báo đẩy: {}", e.getMessage());
                pub = null;
                priv = null;
            }
        }
        this.publicKey = pub;
        this.privateKey = priv;
        this.subject = subject;
    }

    public boolean enabled() {
        return publicKey != null;
    }

    public String publicKeyB64() {
        return publicKey == null ? null : PushCrypto.b64(publicKey);
    }

    byte[] publicKey() {
        return publicKey;
    }

    byte[] privateKey() {
        return privateKey;
    }

    String subject() {
        return subject;
    }
}

package com.taskify.service.push;

import com.taskify.config.AsyncConfig;
import com.taskify.entity.PushSubscription;
import com.taskify.repository.PushSubscriptionRepository;
import io.micrometer.core.instrument.Metrics;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * P5-C1 — gửi thông báo đẩy tới mọi thiết bị của người nhận, SAU KHI transaction tạo thông báo commit, trên luồng
 * riêng. Dịch vụ đẩy báo 404/410 (trình duyệt đã hủy) thì xóa thiết bị; lỗi khác chỉ ghi log, không thử lại.
 */
@Component
public class PushDispatcher {

    private static final Logger log = LoggerFactory.getLogger(PushDispatcher.class);
    static final String PUSH_METRIC = "taskify.push.sent";
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final PushSubscriptionRepository repo;
    private final VapidKeys vapid;
    private final PushTransport transport;

    public PushDispatcher(PushSubscriptionRepository repo, VapidKeys vapid, PushTransport transport) {
        this.repo = repo;
        this.vapid = vapid;
        this.transport = transport;
    }

    @Async(AsyncConfig.PUSH_EXECUTOR)
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onPushRequested(PushService.PushRequested push) {
        if (!vapid.enabled()) return;
        List<PushSubscription> devices = repo.findByUser_Id(push.userId());
        if (devices.isEmpty()) return;
        Map<String, String> data = new LinkedHashMap<>();
        data.put("title", push.title());
        data.put("body", push.body());
        data.put("link", push.link());
        if (push.tag() != null) data.put("tag", push.tag());
        byte[] payload = JSON.writeValueAsString(data).getBytes(StandardCharsets.UTF_8);
        for (PushSubscription device : devices) {
            send(device, payload);
        }
    }

    void send(PushSubscription device, byte[] payload) {
        try {
            URI endpoint = URI.create(device.getEndpoint());
            PushService.requireAllowedEndpoint(device.getEndpoint());
            byte[] body = PushCrypto.encrypt(payload, PushCrypto.fromB64(device.getP256dh()), PushCrypto.fromB64(device.getAuth()));
            String audience = endpoint.getScheme() + "://" + endpoint.getHost();
            long exp = Instant.now().plusSeconds(12 * 3600).getEpochSecond();
            Map<String, String> headers = Map.of(
                    "Authorization", PushCrypto.vapidAuthorization(audience, vapid.subject(), vapid.publicKey(), vapid.privateKey(), exp),
                    "Content-Encoding", "aes128gcm",
                    "Content-Type", "application/octet-stream",
                    "TTL", "86400",
                    "Urgency", "normal");
            int status = transport.post(endpoint, headers, body);
            if (status >= 200 && status < 300) {
                repo.markSuccess(device.getId(), LocalDateTime.now());
                Metrics.counter(PUSH_METRIC, "result", "success").increment();
            } else if (status == 404 || status == 410) {
                repo.deleteNow(device.getId());
                Metrics.counter(PUSH_METRIC, "result", "gone").increment();
            } else {
                Metrics.counter(PUSH_METRIC, "result", "failure").increment();
                log.warn("Dịch vụ đẩy trả mã {} cho thiết bị {}", status, device.getId());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (Exception e) {
            Metrics.counter(PUSH_METRIC, "result", "failure").increment();
            log.warn("Gửi thông báo đẩy tới thiết bị {} lỗi: {}", device.getId(), e.getMessage());
        }
    }
}

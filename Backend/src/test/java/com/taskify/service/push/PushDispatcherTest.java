package com.taskify.service.push;

import com.taskify.entity.PushSubscription;
import com.taskify.repository.PushSubscriptionRepository;
import org.junit.jupiter.api.Test;

import java.net.URI;
import java.security.KeyPair;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** P5-C1 — gửi tới mọi thiết bị, đúng các header Web Push; thiết bị đã hủy (410) bị xóa. */
class PushDispatcherTest {

    record Call(URI endpoint, Map<String, String> headers, byte[] body) {
    }

    @Test
    void sendsEncryptedPushAndDropsGoneDevices() throws Exception {
        KeyPair server = PushCrypto.newKeyPair();
        VapidKeys vapid = new VapidKeys(PushCrypto.b64(PushCrypto.rawPublic((ECPublicKey) server.getPublic())),
                PushCrypto.b64(PushCrypto.rawPrivate((ECPrivateKey) server.getPrivate())), "mailto:admin@taskify.test");
        String ua = PushCrypto.b64(PushCrypto.rawPublic((ECPublicKey) PushCrypto.newKeyPair().getPublic()));
        PushSubscriptionRepository repo = mock(PushSubscriptionRepository.class);
        when(repo.findByUser_Id(7L)).thenReturn(List.of(
                device(1L, "https://fcm.googleapis.com/fcm/send/ok", ua),
                device(2L, "https://web.push.apple.com/gone", ua)));
        List<Call> calls = new ArrayList<>();
        PushTransport transport = new PushTransport() {
            @Override
            public int post(URI endpoint, Map<String, String> headers, byte[] body) {
                calls.add(new Call(endpoint, headers, body));
                return endpoint.getPath().contains("gone") ? 410 : 201;
            }
        };

        new PushDispatcher(repo, vapid, transport)
                .onPushRequested(new PushService.PushRequested(7L, "Đã có điểm", "Mốc 1: 8,5", "/project-space", "n-1"));

        assertThat(calls).hasSize(2);
        Call first = calls.get(0);
        assertThat(first.headers()).containsEntry("Content-Encoding", "aes128gcm").containsKey("TTL");
        assertThat(first.headers().get("Authorization")).startsWith("vapid t=").contains("k=" + vapid.publicKeyB64());
        assertThat(first.body().length).isGreaterThan(86); // đầu khối 86 byte + nội dung mã hóa
        verify(repo).markSuccess(eq(1L), any());
        verify(repo).deleteNow(2L);
        verify(repo, never()).deleteNow(1L);
    }

    @Test
    void disabledWithoutKeys() {
        PushSubscriptionRepository repo = mock(PushSubscriptionRepository.class);
        new PushDispatcher(repo, new VapidKeys("", "", "mailto:x@y.z"), new PushTransport())
                .onPushRequested(new PushService.PushRequested(7L, "a", "b", "/", null));
        verify(repo, never()).findByUser_Id(any());
    }

    private static PushSubscription device(Long id, String endpoint, String p256dh) {
        PushSubscription s = new PushSubscription();
        s.setId(id);
        s.setEndpoint(endpoint);
        s.setP256dh(p256dh);
        s.setAuth("BTBZMqHH6r4Tts7J_aSIgg");
        return s;
    }
}

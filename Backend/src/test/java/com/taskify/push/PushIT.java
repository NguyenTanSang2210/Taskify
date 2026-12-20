package com.taskify.push;

import com.taskify.entity.Department;
import com.taskify.entity.User;
import com.taskify.repository.PushSubscriptionRepository;
import com.taskify.security.AbstractSecurityIT;
import com.taskify.service.push.PushCrypto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import java.security.KeyPair;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** P5-C1 — bật / tắt thông báo đẩy: chỉ nhận endpoint của dịch vụ đẩy thật, mỗi người chỉ xóa thiết bị của mình. */
@SuppressWarnings("null")
class PushIT extends AbstractSecurityIT {

    private static final String PUBLIC_KEY;
    private static final String PRIVATE_KEY;
    private static final String UA_KEY;

    static {
        try {
            KeyPair server = PushCrypto.newKeyPair();
            PUBLIC_KEY = PushCrypto.b64(PushCrypto.rawPublic((ECPublicKey) server.getPublic()));
            PRIVATE_KEY = PushCrypto.b64(PushCrypto.rawPrivate((ECPrivateKey) server.getPrivate()));
            UA_KEY = PushCrypto.b64(PushCrypto.rawPublic((ECPublicKey) PushCrypto.newKeyPair().getPublic()));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    @DynamicPropertySource
    static void vapid(DynamicPropertyRegistry registry) {
        registry.add("app.push.vapid-public-key", () -> PUBLIC_KEY);
        registry.add("app.push.vapid-private-key", () -> PRIVATE_KEY);
    }

    @Autowired private PushSubscriptionRepository pushRepo;

    private User alice;
    private User bob;

    @BeforeEach
    void setUp() {
        Department dept = newDepartment("PUSH");
        alice = newUser("pusha", "STUDENT", dept);
        bob = newUser("pushb", "STUDENT", dept);
    }

    private String body(String endpoint) {
        return "{\"endpoint\":\"" + endpoint + "\",\"keys\":{\"p256dh\":\"" + UA_KEY + "\",\"auth\":\"BTBZMqHH6r4Tts7J_aSIgg\"}}";
    }

    @Test
    void configShowsServerKeyAndDeviceCount() throws Exception {
        mvc.perform(get("/api/push/config").header(AUTH, bearer(alice)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(true))
                .andExpect(jsonPath("$.publicKey").value(PUBLIC_KEY))
                .andExpect(jsonPath("$.devices").value(0));
        mvc.perform(get("/api/push/config")).andExpect(status().isUnauthorized());
    }

    @Test
    void subscribeTwiceKeepsOneDeviceAndOwnerCanRemoveIt() throws Exception {
        String endpoint = "https://fcm.googleapis.com/fcm/send/abc123";
        for (int i = 0; i < 2; i++) {
            mvc.perform(post("/api/push/subscriptions").header(AUTH, bearer(alice))
                            .contentType(MediaType.APPLICATION_JSON).content(body(endpoint)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.devices").value(1));
        }
        assertThat(pushRepo.findByUser_Id(alice.getId())).hasSize(1);

        // Người khác không xóa được thiết bị của alice
        mvc.perform(delete("/api/push/subscriptions").header(AUTH, bearer(bob))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"endpoint\":\"" + endpoint + "\"}"))
                .andExpect(status().isNoContent());
        assertThat(pushRepo.findByUser_Id(alice.getId())).hasSize(1);

        mvc.perform(delete("/api/push/subscriptions").header(AUTH, bearer(alice))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"endpoint\":\"" + endpoint + "\"}"))
                .andExpect(status().isNoContent());
        assertThat(pushRepo.findByUser_Id(alice.getId())).isEmpty();
    }

    @Test
    void rejectsEndpointsOutsideBrowserPushServices() throws Exception {
        for (String endpoint : new String[]{
                "http://fcm.googleapis.com/fcm/send/x", "https://evil.example.com/push",
                "https://fcm.googleapis.com.evil.com/x", "https://localhost:8080/api", "https://10.0.0.5/x",
                "https://fcm.googleapis.com:8443/x"}) {
            mvc.perform(post("/api/push/subscriptions").header(AUTH, bearer(alice))
                            .contentType(MediaType.APPLICATION_JSON).content(body(endpoint)))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(post("/api/push/subscriptions").header(AUTH, bearer(alice))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"endpoint\":\"https://updates.push.services.mozilla.com/wpush/v2/x\",\"keys\":{\"p256dh\":\"abc\",\"auth\":\"def\"}}"))
                .andExpect(status().isBadRequest());
        assertThat(pushRepo.findByUser_Id(alice.getId())).isEmpty();
    }
}

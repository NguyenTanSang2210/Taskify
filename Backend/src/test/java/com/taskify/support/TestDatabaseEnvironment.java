package com.taskify.support;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * P3-09 — chạy trước khi Spring đọc cấu hình (đăng ký trong {@code META-INF/spring.factories} của test):
 * không chỉ định profile → dùng {@code dev}; CSDL lấy từ {@link TestDatabase} (DB_URL hoặc Testcontainers).
 * Không đặt JWT_SECRET / APP_SEED_DEMO_PASSWORD → mỗi lượt test tự sinh giá trị ngẫu nhiên (repo không chứa khóa cố định).
 */
public class TestDatabaseEnvironment implements EnvironmentPostProcessor, Ordered {

    /** Sinh một lần cho cả JVM: nhiều ApplicationContext trong cùng lượt test (vd. 2 instance ở RealtimeRelayIT) dùng chung khóa. */
    private static final String GENERATED_JWT_SECRET = randomBase64(48);
    private static final String GENERATED_DEMO_PASSWORD = java.util.UUID.randomUUID().toString();

    private static String randomBase64(int bytes) {
        byte[] key = new byte[bytes];
        new SecureRandom().nextBytes(key);
        return Base64.getEncoder().encodeToString(key);
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        if (environment.getActiveProfiles().length == 0 && !environment.containsProperty("spring.profiles.active")) {
            environment.setDefaultProfiles("dev");
        }
        Map<String, Object> generated = new HashMap<>();
        if (!environment.containsProperty("JWT_SECRET")) {
            generated.put("JWT_SECRET", GENERATED_JWT_SECRET);
        }
        if (!environment.containsProperty("APP_SEED_DEMO_PASSWORD")) {
            generated.put("APP_SEED_DEMO_PASSWORD", GENERATED_DEMO_PASSWORD);
        }
        if (!generated.isEmpty()) {
            environment.getPropertySources().addLast(new MapPropertySource("test-generated-secrets", generated));
        }
        TestDatabase.Info db = TestDatabase.get();
        if (db.containerized()) {
            environment.getPropertySources().addFirst(new MapPropertySource("testcontainers-mysql", Map.of(
                    "spring.datasource.url", db.url(),
                    "spring.datasource.username", db.username(),
                    "spring.datasource.password", db.password())));
        }
    }
}

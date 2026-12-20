package com.taskify.service.sso;

import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Gọi máy chủ đăng nhập của trường theo chuẩn OpenID Connect: đọc cấu hình tự công bố và đổi mã lấy token.
 * Tách riêng để kiểm thử không cần mạng.
 */
@Component
public class OidcClient {

    private static final JsonMapper JSON = JsonMapper.builder().build();
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();
    private final Map<String, Discovery> cache = new ConcurrentHashMap<>();

    public record Discovery(String issuer, String authorizationEndpoint, String tokenEndpoint) {
    }

    public Discovery discover(String issuer) throws IOException, InterruptedException {
        Discovery cached = cache.get(issuer);
        if (cached != null) return cached;
        String url = issuer.replaceAll("/+$", "") + "/.well-known/openid-configuration";
        HttpResponse<String> res = http.send(HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(10)).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() != 200) throw new IOException("Cấu hình đăng nhập của trường trả mã " + res.statusCode());
        JsonNode n = JSON.readTree(res.body());
        Discovery d = new Discovery(n.path("issuer").asString(), n.path("authorization_endpoint").asString(),
                n.path("token_endpoint").asString());
        if (d.authorizationEndpoint().isBlank() || d.tokenEndpoint().isBlank() || !d.tokenEndpoint().startsWith("https://")) {
            throw new IOException("Cấu hình đăng nhập của trường thiếu địa chỉ hoặc không dùng HTTPS");
        }
        cache.put(issuer, d);
        return d;
    }

    /** Đổi mã đăng nhập lấy token (POST form). Trả về JSON của máy chủ đăng nhập. */
    public JsonNode exchange(String tokenEndpoint, Map<String, String> form) throws IOException, InterruptedException {
        String body = form.entrySet().stream()
                .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8) + "=" + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8))
                .collect(Collectors.joining("&"));
        HttpResponse<String> res = http.send(HttpRequest.newBuilder(URI.create(tokenEndpoint)).timeout(Duration.ofSeconds(10))
                .header("Content-Type", "application/x-www-form-urlencoded").header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() != 200) throw new IOException("Máy chủ đăng nhập của trường từ chối mã (" + res.statusCode() + ")");
        return JSON.readTree(res.body());
    }
}

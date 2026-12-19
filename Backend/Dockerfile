FROM maven:3.9.9-eclipse-temurin-21 AS builder
WORKDIR /build

COPY pom.xml .
COPY mvnw .
COPY .mvn .mvn
RUN chmod +x mvnw
RUN ./mvnw -q -DskipTests dependency:go-offline

COPY src src
RUN ./mvnw -q -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app

# User thường cho ứng dụng: lỗi trong Java không có quyền root trong container
RUN groupadd --gid 10001 taskify \
    && useradd --no-create-home --uid 10001 --gid taskify --home-dir /app --shell /usr/sbin/nologin taskify \
    && mkdir -p /app/uploads /app/logs \
    && chown -R taskify:taskify /app

COPY --from=builder --chown=taskify:taskify /build/target/*.jar app.jar
COPY --chmod=0755 docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

EXPOSE 8080
# Entrypoint trao quyền thư mục dữ liệu rồi chạy Java bằng user taskify (xem docker-entrypoint.sh)
ENTRYPOINT ["docker-entrypoint.sh"]

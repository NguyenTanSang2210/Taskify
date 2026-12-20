# KẾ HOẠCH PHÁT TRIỂN TASKIFY — GIAI ĐOẠN 0 → 4

> **Phiên bản kế hoạch:** 1.8 · **Ngày lập:** 25/09/2026 · **Cập nhật:** 23/10/2026 (**hoàn thành 14/14 task Giai đoạn 3** trên `develop` — chờ merge `develop` → `main` + tag `v0.3.0-business`, `v0.4.0-hardening`; báo cáo: `Plan/reports/report_plan1.md` mục 14) · **Người thực hiện:** NguyenTanSang2210
> **Căn cứ:** Báo cáo phân tích hiện trạng mã nguồn ngày 25/09/2026 (commit `b2646d7` trên `main`).
> **Mục tiêu tổng:** Đưa Taskify từ trạng thái "đồ án chạy demo được" lên "sản phẩm an toàn, ổn định, có thể triển khai thật", sau đó mới mở rộng tính năng.

---

## MỤC LỤC

1. [Cách sử dụng tài liệu này](#1-cách-sử-dụng-tài-liệu-này)
2. [Bảng tổng quan tiến độ](#2-bảng-tổng-quan-tiến-độ)
3. [Quy trình làm việc chuẩn cho mỗi task](#3-quy-trình-làm-việc-chuẩn-cho-mỗi-task)
4. [Giai đoạn 0 — Khôi phục môi trường & đo baseline](#4-giai-đoạn-0--khôi-phục-môi-trường--đo-baseline)
5. [Giai đoạn 1 — Vá bảo mật](#5-giai-đoạn-1--vá-bảo-mật)
6. [Giai đoạn 2 — Sửa lỗi nghiệp vụ & chức năng](#6-giai-đoạn-2--sửa-lỗi-nghiệp-vụ--chức-năng)
7. [Giai đoạn 3 — Củng cố kỹ thuật](#7-giai-đoạn-3--củng-cố-kỹ-thuật)
8. [Giai đoạn 4 — Tính năng mới & triển khai](#8-giai-đoạn-4--tính-năng-mới--triển-khai)
9. [Các quyết định cần chốt (Decision Log)](#9-các-quyết-định-cần-chốt-decision-log)
10. [Quản lý rủi ro](#10-quản-lý-rủi-ro)
11. [Phụ lục A — Ma trận phân quyền mục tiêu](#11-phụ-lục-a--ma-trận-phân-quyền-mục-tiêu)
12. [Phụ lục B — Lệnh thường dùng](#12-phụ-lục-b--lệnh-thường-dùng)
13. [Nhật ký thay đổi (Changelog)](#13-nhật-ký-thay-đổi-changelog)

---

## 1. Cách sử dụng tài liệu này

### 1.1. Ký hiệu trạng thái

| Ký hiệu | Ý nghĩa |
|:---:|---|
| ⬜ | Chưa bắt đầu |
| 🟨 | Đang làm |
| 🟦 | Đã code xong, đang review/kiểm thử |
| ✅ | Hoàn thành (đạt đủ tiêu chí nghiệm thu) |
| ⛔ | Bị chặn (ghi rõ lý do + task phụ thuộc) |
| ⏭️ | Bỏ qua (ghi rõ lý do) |
| 🕒 | Để dành — tạm hoãn, **sẽ phát triển sau v1.0** (nằm trong lộ trình tương lai) |

### 1.2. Ký hiệu mức ưu tiên

| Mức | Ý nghĩa |
|:---:|---|
| **P0** | Bắt buộc — lỗ hổng/lỗi chặn sử dụng, phải làm trước |
| **P1** | Quan trọng — ảnh hưởng lớn đến chất lượng |
| **P2** | Nên làm — cải thiện đáng kể |
| **P3** | Tùy chọn — làm khi có thời gian |

### 1.3. Viết tắt đường dẫn

| Viết tắt | Đường dẫn đầy đủ |
|---|---|
| `BE/` | `Backend/src/main/java/com/taskify/` |
| `BE-TEST/` | `Backend/src/test/java/com/taskify/` |
| `BE-RES/` | `Backend/src/main/resources/` |
| `FE/` | `frontend/src/` |

### 1.4. Cách cập nhật tiến độ

1. Khi bắt đầu một task: đổi `⬜` → `🟨` ở **bảng tổng quan (mục 2)** và ở **tiêu đề task**.
2. Tick `- [x]` từng bước con khi làm xong.
3. Khi xong: đổi sang `✅`, điền **Ngày xong** và **mã Commit** vào dòng "Theo dõi" của task.
4. Ghi một dòng vào **Changelog (mục 13)**.
5. Mỗi khi kết thúc một giai đoạn: kiểm tra toàn bộ **Tiêu chí hoàn thành giai đoạn**, gắn tag git.

---

## 2. Bảng tổng quan tiến độ

### 2.1. Tổng quan theo giai đoạn

| Giai đoạn | Nội dung | Số task | Ước lượng | Trạng thái | Bắt đầu | Kết thúc | Tag git |
|---|---|:---:|:---:|:---:|---|---|---|
| **0** | Khôi phục môi trường & baseline | 9 | 1,5–2 ngày | ✅ (9/9) | 25/09/2026 | 22/10/2026 | `v0.1.0-baseline` ✅ |
| **1** | Vá bảo mật | 13 | 8–10 ngày | ✅ (13/13) | 30/09/2026 | 22/10/2026 | `v0.2.0-security` ✅ |
| **2** | Sửa lỗi nghiệp vụ & chức năng | 13 | 8–10 ngày | ✅ (13/13) | 22/10/2026 | 22/10/2026 | `v0.3.0-business` ⏳ (chờ chủ dự án tạo) |
| **3** | Củng cố kỹ thuật | 14 | 12–15 ngày | ✅ (14/14) | 23/10/2026 | 23/10/2026 | `v0.4.0-hardening` ⏳ (chờ chủ dự án tạo) |
| **4** | Tính năng mới & triển khai | 11 (2 task 🕒 để sau v1.0) | Theo backlog | ⬜ | | | `v1.0.0` |
| | **Tổng** | **60** (58 task cho v1.0 + 2 task 🕒 sau v1.0) | **~31–37 ngày công** (chưa gồm GĐ4) | | | | |

> Ước lượng tính cho **1 người làm toàn thời gian**. Nếu làm bán thời gian (~3h/ngày) nhân khoảng ×2,5.

### 2.2. Lịch trình dự kiến (tham khảo)

| Tuần | Công việc chính |
|---|---|
| Tuần 1 | GĐ0 toàn bộ + GĐ1: P1-01 → P1-04 |
| Tuần 2 | GĐ1: P1-05 → P1-13 |
| Tuần 3 | GĐ2: P2-01 → P2-06 |
| Tuần 4 | GĐ2: P2-07 → P2-13 + bắt đầu GĐ3: P3-01 |
| Tuần 5–6 | GĐ3: P3-02 → P3-10 |
| Tuần 7 | GĐ3: P3-11 → P3-14 |
| Tuần 8+ | GĐ4 theo thứ tự ưu tiên backlog |

### 2.3. Bảng theo dõi chi tiết từng task

| ID | Tên task | Ưu tiên | Ước lượng | Trạng thái |
|---|---|:---:|:---:|:---:|
| P0-01 | Cài JDK 21 & kiểm tra Maven Wrapper | P0 | 0,5h | ✅ |
| P0-02 | Khởi động Docker & chạy full stack | P0 | 1h | ✅ |
| P0-03 | Chạy test backend, ghi baseline | P0 | 1h | ✅ |
| P0-04 | Bổ sung DataSeeder đủ luồng demo | P0 | 2h | ✅ |
| P0-05 | Smoke test 4 vai trò (tự động hóa) | P0 | 3h | ✅ |
| P0-06 | Cập nhật dependency frontend có lỗ hổng | P0 | 1h | ✅ |
| P0-07 | Sửa 18 lỗi ESLint | P1 | 1h | ✅ |
| P0-08 | Dọn repo & bổ sung lint vào CI | P1 | 1h | ✅ |
| P0-09 | Thiết lập Git workflow & tag baseline | P1 | 0,5h | ✅ |
| P1-01 | Sửa luồng OTP (không cấp JWT trước OTP) | P0 | 1 ngày | ✅ |
| P1-02 | Chặn tài khoản bị khóa & thu hồi token | P0 | 0,5 ngày | ✅ |
| P1-03 | Loại bỏ JWT secret mặc định, kiểm tra cấu hình khi khởi động | P0 | 2h | ✅ |
| P1-04 | Bảo mật WebSocket (CONNECT + SUBSCRIBE) | P0 | 1 ngày | ✅ |
| P1-05 | Dịch vụ kiểm tra quyền theo đề tài + vá IDOR | P0 | 1,5 ngày | ✅ |
| P1-06 | Response DTO — chặn lộ dữ liệu cá nhân | P0 | 1,5 ngày | ✅ |
| P1-07 | Gia cố upload/download file | P0 | 1 ngày | ✅ |
| P1-08 | Gỡ file cá nhân khỏi git | P0 | 1h | ✅ |
| P1-09 | Tắt đăng ký công khai, kích hoạt tài khoản & chính sách mật khẩu | P1 | 1 ngày | ✅ |
| P1-10 | Chống brute-force đăng nhập (bền vững) | P1 | 0,5 ngày | ✅ |
| P1-11 | Security headers, tắt Swagger ở prod | P1 | 2h | ✅ |
| P1-12 | Bộ test hồi quy phân quyền | P0 | 1 ngày | ✅ |
| P1-13 | Nâng cấp dependency backend + Dependabot | P1 | 0,5 ngày | ✅ |
| P2-01 | Cấp quyền TOPIC_MANAGE cho giảng viên + sửa initializer | P0 | 2h | ✅ |
| P2-02 | Tách xử lý 401/403 ở frontend + toast lỗi | P0 | 0,5 ngày | ✅ |
| P2-03 | Sửa lỗi upload/tải file đính kèm | P0 | 0,5 ngày | ✅ |
| P2-04 | Mô hình nhiều sinh viên/đề tài (capacity) | P1 | 1,5 ngày | ✅ |
| P2-05 | Chức năng Quên mật khẩu | P1 | 1 ngày | ✅ |
| P2-06 | Gửi email bất đồng bộ + template tiếng Việt | P1 | 0,5 ngày | ✅ |
| P2-07 | Sửa scheduler nhắc nhở + nhắc hạn milestone | P1 | 0,5 ngày | ✅ |
| P2-08 | Kiểm tra trùng lặp hỗ trợ tiếng Việt | P2 | 0,5 ngày | ✅ |
| P2-09 | Ràng buộc nghiệp vụ (điểm, trạng thái, ngày) | P1 | 0,5 ngày | ✅ |
| P2-10 | Route cho RoleManagementPage + chặn xóa role đang dùng | P2 | 2h | ✅ |
| P2-11 | Xóa tính năng ProjectPermission | P2 | 1h | ✅ |
| P2-12 | Kiểm thử hồi quy nghiệp vụ toàn luồng | P0 | 0,5 ngày | ✅ |
| P2-13 | Khóa điểm & quy trình chấm lại | P1 | 1 ngày | ✅ |
| P3-01 | Flyway migration, bỏ ddl-auto & SchemaFixer | P1 | 1 ngày | ✅ |
| P3-02 | Request DTO + Bean Validation | P1 | 1,5 ngày | ✅ |
| P3-03 | Global exception handler + chuẩn hóa lỗi | P1 | 0,5 ngày | ✅ |
| P3-04 | Chuyển trạng thái sang Enum | P1 | 1 ngày | ✅ |
| P3-05 | Tách logic controller → service | P1 | 2 ngày | ✅ |
| P3-06 | Phân trang API danh sách | P1 | 1 ngày | ✅ |
| P3-07 | Tối ưu truy vấn & index | P2 | 1 ngày | ✅ |
| P3-08 | Logging chuẩn + Actuator health | P2 | 0,5 ngày | ✅ |
| P3-09 | Testcontainers + JaCoCo + test frontend | P1 | 2 ngày | ✅ |
| P3-10 | Nâng cấp CI pipeline | P1 | 0,5 ngày | ✅ |
| P3-11 | Refactor frontend (lazy route, tách trang lớn) | P2 | 2 ngày | ✅ |
| P3-12 | Thống nhất tên dự án & cấu hình | P3 | 2h | ✅ |
| P3-13 | Viết lại tài liệu | P2 | 0,5 ngày | ✅ |
| P3-14 | Access token ngắn hạn + Refresh token | P1 | 1,5 ngày | ✅ |
| P4-01 | Dashboard thống kê nâng cao | P1 | 3 ngày | ✅ |
| P4-02 | Giao diện Audit Log cho Admin | P2 | 1 ngày | ✅ |
| P4-03 | Import người dùng/lớp từ Excel | P1 | 2 ngày | ✅ |
| P4-04 | Quản lý nhóm (Team) — phát triển sau v1.0 | P3 | 3–4 ngày | 🕒 |
| P4-05 | Nộp bài theo milestone + chấm theo mốc | P2 | 3 ngày | ✅ |
| P4-06 | Cài đặt thông báo cá nhân + email digest | P3 | 1,5 ngày | ✅ |
| P4-07 | Học phí — tạm hoãn, phát triển sau v1.0 | P3 | Chưa ước lượng | 🕒 |
| P4-08 | Observability (metrics, dashboard) | P2 | 1,5 ngày | ✅ |
| P4-09 | Triển khai production (HTTPS, backup) | P1 | 2 ngày | ⬜ |
| P4-10 | Mở rộng realtime (broker ngoài) | P3 | 1,5 ngày | ✅ |
| P4-11 | Hoàn thiện UI theo mockup `docs/design/stitch/` + a11y | P2 | 3 ngày | ✅ |

---

## 3. Quy trình làm việc chuẩn cho mỗi task

### 3.1. Nhánh Git

> **Quy ước đã chốt với chủ dự án (25/09/2026): KHÔNG tạo nhánh task.** Code sửa trực tiếp trên `main` local; chủ dự án tự đẩy lên `develop` rồi merge vào `main`.
>
> **Cập nhật từ GĐ2 (10/2026):** code được commit và push thẳng lên `develop`; chủ dự án mở PR `develop` → `main`, merge và gắn tag. Quy trình hiện hành cho người đóng góp: [`CONTRIBUTING.md`](../CONTRIBUTING.md).

```
main (local)  ← sửa code trực tiếp, mỗi task 1 commit có mã task
   │  git push origin main:develop      (chủ dự án tự đẩy)
   ▼
origin/develop ← CI chạy kiểm tra
   │  PR / merge develop → main          (chủ dự án tự merge)
   ▼
origin/main   ← gắn tag khi kết thúc mỗi giai đoạn
```

- Mỗi task = **1 commit** (task lớn có thể nhiều commit, ghi rõ `[P1-05 phần 1/3]`) để dễ truy vết và revert.
- Claude **không** tạo nhánh, **không** push/merge/tag — chỉ commit trên `main` local; việc đẩy lên GitHub do chủ dự án thực hiện.

### 3.2. Quy ước commit (Conventional Commits)

```
<loại>(<phạm-vi>): <mô tả ngắn tiếng Việt hoặc tiếng Anh> [<ID-task>]

Ví dụ:
security(auth): chỉ cấp access token sau khi xác thực OTP [P1-01]
fix(frontend): 403 không còn tự đăng xuất người dùng [P2-02]
test(security): thêm test IDOR cho milestone và calendar [P1-12]
```

### 3.3. Checklist "Định nghĩa Hoàn thành" (Definition of Done) — áp dụng cho MỌI task

- [ ] Code đã viết xong, tự review lại diff.
- [ ] Backend: `.\mvnw.cmd -q test` pass.
- [ ] Frontend: `npm run lint` và `npm run build` pass.
- [ ] Có test tự động cho thay đổi (bắt buộc với task bảo mật/nghiệp vụ).
- [ ] Đã test thủ công luồng liên quan trên giao diện.
- [ ] Không commit secret, file `.env`, file upload thật.
- [ ] Cập nhật tài liệu nếu thay đổi API/cấu hình.
- [ ] CI xanh trên `develop` sau khi chủ dự án push.
- [ ] Đã cập nhật trạng thái trong file kế hoạch này + Changelog.

### 3.4. Mẫu mô tả PR `develop` → `main` (khi chủ dự án merge, tùy chọn)

```markdown
## Task
P1-01 — Sửa luồng OTP

## Thay đổi
- ...

## Cách kiểm thử
1. ...

## Ảnh hưởng
- API thay đổi: ...
- Frontend cần cập nhật: ...
- Migration DB: có/không
```

---

## 4. GIAI ĐOẠN 0 — Khôi phục môi trường & đo baseline

**🎯 Mục tiêu:** Chạy lại được toàn bộ hệ thống trên máy sau 5 tháng, xác nhận bằng thực nghiệm các lỗi đã phát hiện qua đọc code, và có "ảnh chụp" trạng thái ban đầu để so sánh về sau.

**📌 Điều kiện bắt đầu:** Không có.
**⏱️ Ước lượng:** 1,5–2 ngày.
**⚠️ Nguyên tắc:** Giai đoạn này **không sửa logic nghiệp vụ**. Chỉ sửa môi trường, dữ liệu mẫu, lint, dependency.

---

### ✅ P0-01 — Cài JDK 21 & kiểm tra Maven Wrapper

**Vấn đề:** Máy hiện không có `java` trong PATH, không build được backend.

**Các bước:**
- [x] Cài **Eclipse Temurin JDK 21** — đã cài bản **portable** (không cần quyền admin) tại `%USERPROFILE%\.jdks\jdk-21.0.12.1+1`, đặt biến `JAVA_HOME` + `Path` cấp **User**.
- [x] `java -version` → `openjdk 21.0.12.1 2026-08-18 LTS (Temurin)`.
- [x] `.\mvnw.cmd -v` → Maven 3.9.11, Java 21.0.12.1.
- [x] `.\mvnw.cmd -q -DskipTests compile` → BUILD SUCCESS.
- [ ] (Tùy chọn) Cấu hình IntelliJ/VS Code dùng JDK 21 cho project — **bạn tự làm** (IntelliJ tự nhận JDK trong `~/.jdks`).

**✅ Nghiệm thu:** `mvnw compile` thành công, không lỗi. ✔️
**Theo dõi:** Ngày xong: `25/09/2026` · Ghi chú: Terminal mở **trước** khi cài cần mở lại để nhận `JAVA_HOME`.

---

### ✅ P0-02 — Khởi động Docker & chạy full stack

**Vấn đề:** Docker Desktop đang tắt; chưa xác nhận stack còn chạy được.

**Các bước:**
- [x] Bật Docker Desktop (Engine 28.5.1). Trước đó Docker **trống hoàn toàn** (không có volume/DB cũ → không mất dữ liệu).
- [x] Tạo `.env` gốc từ `.env.docker.example` (đã gitignore).
- [x] `JWT_SECRET` ngẫu nhiên 48 byte mới. `MAIL_USERNAME/MAIL_PASSWORD` **để mặc định** → email không gửi được, lấy OTP bằng `.\scripts\get-otp.ps1` (xem mục "Cách lấy OTP" bên dưới).
- [x] `SPRING_PROFILES_ACTIVE=dev`, `APP_SEED_ENABLED=true`; đã thêm `APP_SEED_ENABLED` + `APP_SEED_OTP_EMAIL` vào `docker-compose.yml`.
- [x] `docker compose up --build -d` → `ktpm-db` healthy, `ktpm-backend`, `ktpm-frontend` Up. Backend khởi động ~6 giây, không exception.
- [x] `http://localhost:5175` → 200.
- [ ] ~~Swagger `http://localhost:8081/swagger-ui.html`~~ → **403**: phát hiện mới — `SecurityConfig` không `permitAll` cho Swagger nên **không mở được Swagger bằng trình duyệt**. Đã đưa vào **P1-11** (mở Swagger ở dev, tắt ở prod).
- [x] Chạy local: `.\scripts\run-backend.ps1` → backend cổng 8080 khởi động OK, đăng nhập được. *(Phát hiện & đã sửa: script cũ dùng đường dẫn tương đối `../Backend` nên chạy từ thư mục gốc bị sai.)*

**✅ Nghiệm thu:** Đăng nhập được bằng tài khoản demo trên cả Docker (8081) và local (8080). ✔️
**Theo dõi:** Ngày xong: `25/09/2026` · Ghi chú: Frontend Docker và `run-frontend.ps1` cùng dùng cổng 5175 → muốn chạy frontend local phải `docker compose stop frontend` trước.

---

### ✅ P0-03 — Chạy test backend, ghi baseline

**Vấn đề:** 3/8 file test dùng `@SpringBootTest` → cần MySQL thật; chưa biết test còn pass không.

**Các bước:**
- [x] MySQL dùng service `db` của compose, cổng `3307`.
- [x] Tạo `Backend/.env` (đã gitignore) trỏ tới `localhost:3307`, user `ktpm`, dùng chung `JWT_SECRET` với `.env` gốc.
- [x] Chạy `.\mvnw.cmd test` → **19/19 pass**.
- [x] Không có test fail.

> ⚠️ Lưu ý: `.env` chỉ được nạp trong `BackendApplication.main()`, **test không tự đọc `Backend/.env`**. `scripts/pre-demo-check.ps1` đã được sửa để nạp `Backend/.env` vào biến môi trường trước khi chạy test.

**Bảng baseline test backend (25/09/2026):**

| File test | Số test | Pass | Fail | Ghi chú |
|---|:---:|:---:|:---:|---|
| BackendApplicationTests | 1 | 1 | 0 | Cần MySQL |
| TopicControllerTest | 1 | 1 | 0 | Cần MySQL |
| TopicRegistrationControllerTest | 1 | 1 | 0 | Cần MySQL |
| UserControllerTest | 3 | 3 | 0 | `@WebMvcTest` |
| RoleServiceTest | 3 | 3 | 0 | Mockito |
| TopicRegistrationServiceTest | 3 | 3 | 0 | Mockito |
| TopicServiceTest | 3 | 3 | 0 | Mockito |
| WorkspaceServiceTest | 4 | 4 | 0 | Mockito |
| **Tổng** | **19** | **19** | **0** | BUILD SUCCESS |

**✅ Nghiệm thu:** Bảng trên được điền đầy đủ. ✔️
**Theo dõi:** Ngày xong: `25/09/2026`

---

### ✅ P0-04 — Bổ sung DataSeeder đủ luồng demo

**Vấn đề:** `BE/DataSeeder.java` chỉ tạo `admin`, `deptadmin`, `student`. **Không có giảng viên**, **không có lớp học thuật (AcademicClass)**, sinh viên demo **không được gán `academicClass`** → sinh viên demo **không thể đăng ký đề tài** (lỗi `"Student must be assigned to a class"` trong `TopicRegistrationService.registerTopic`). Không thể smoke test toàn luồng.

**File ảnh hưởng:** `BE/DataSeeder.java`

**Các bước:**
- [x] Thêm lớp `AcademicClass` mẫu: mã `CNTT-K15`, thuộc khoa `CNTT` (thêm `AcademicClassRepository.findByDepartment_IdAndCode`).
- [x] Thêm user `lecturer` / `123456`, role `LECTURER`, khoa `CNTT` + bản ghi `Lecturer` (ThS, Công nghệ phần mềm).
- [x] Thêm user `student2` / `123456`.
- [x] Gán `academicClass = CNTT-K15` và `department = CNTT` cho `student`, `student2` (kể cả khi user đã tồn tại từ trước).
- [x] Tạo sẵn workspace mẫu `DRAFT` "Đồ án CNPM HK1 2026-2027".
- [x] Seeder **idempotent** — đã kiểm chứng: chạy 3 lần (Docker, test context, backend local) vẫn chỉ 1 workspace mẫu, 1 lớp, 5 user demo.
- [x] Email OTP: **không ghi email thật vào code** (repo có thể public). Thay bằng biến `APP_SEED_OTP_EMAIL` — ví dụ `ten@gmail.com` → admin nhận ở `ten+admin@gmail.com`, lecturer ở `ten+lecturer@gmail.com` (Gmail plus-addressing, cùng về một hộp thư). Để trống → `admin@example.com`… Chỉ áp dụng khi user được **tạo mới**.
- [x] Tên hiển thị tiếng Việt có dấu (đã kiểm tra lưu đúng UTF-8 trong MySQL).

**Tài khoản demo sau khi hoàn thành:**

| Username | Mật khẩu | Vai trò | Ghi chú |
|---|---|---|---|
| admin | 123456 | ADMIN | Cần OTP |
| deptadmin | 123456 | DEPARTMENT_ADMIN | Khoa CNTT, cần OTP |
| lecturer | 123456 | LECTURER | Khoa CNTT, cần OTP |
| student | 123456 | STUDENT | Lớp CNTT-K15 |
| student2 | 123456 | STUDENT | Lớp CNTT-K15 |

**✅ Nghiệm thu:** DB trống → khởi động → đủ 5 tài khoản, đăng nhập được tất cả. ✔️ (Lần khởi động đầu tiên chính là trên DB trống.)
**Theo dõi:** Ngày xong: `25/09/2026` · Commit: `9d5145a`

---

### ✅ P0-05 — Smoke test 4 vai trò (xác nhận lỗi)

**Mục tiêu:** Chạy toàn bộ luồng nghiệp vụ chính, ghi lại **thực tế** chức năng nào chạy/hỏng. Đây là bằng chứng để ưu tiên GĐ1–2.

**Cách làm:** Tự động hóa bằng `node scripts/smoke-test.mjs` (gọi API như frontend, đọc OTP từ DB) → **chạy lại được sau mỗi giai đoạn**: lỗi đã sửa sẽ chuyển từ `BUG` sang `FIXED`. Kết quả chi tiết: [reports/P0-smoke-baseline.md](reports/P0-smoke-baseline.md).

**Kết quả baseline 25/09/2026: OK = 17 · BUG (lỗi đã biết, tái hiện đúng) = 12 · FAIL (ngoài dự kiến) = 0**

| # | Vai trò | Bước | Kỳ vọng | Thực tế | Lỗi liên quan |
|---|---|---|---|---|---|
| 1 | Admin | Đăng nhập + OTP | Vào Dashboard | ✅ OK | 🐞 Token dùng được **trước** OTP → **P1-01 xác nhận** |
| 2 | Admin | Tạo khoa, tạo user GV/SV | Tạo thành công | ✅ OK | |
| 3 | DeptAdmin | Tạo workspace → `OPEN_TOPIC` | Chuyển trạng thái OK | ✅ OK | |
| 4 | DeptAdmin | Gán lớp CNTT-K15 vào workspace, phân công GV | OK | ✅ OK | |
| 5 | **Lecturer** | **Tạo đề tài** | Tạo được | 🐞 **HTTP 403** | **P2-01 xác nhận** (đường vòng: DeptAdmin tạo thay → OK) |
| 6 | DeptAdmin | Chuyển workspace → `OPEN_REGISTRATION` | OK | ✅ OK | |
| 7 | Student | Đăng ký đề tài | Trạng thái "Chờ duyệt" | ✅ OK | |
| 8 | Student2 | Đăng ký **cùng** đề tài (capacity ≥ 2) | Đăng ký được | ✅ OK | |
| 9 | Lecturer | Duyệt Student, rồi duyệt Student2 | Duyệt cả 2 | ✅ SV1 · 🐞 SV2 **HTTP 400** "Topic already has an approved registration" | **P2-04 xác nhận** |
| 10 | DeptAdmin | `LOCK_REGISTRATION` → `IN_PROGRESS` | OK | ✅ OK | |
| 11 | Student | Nộp báo cáo **có file** ở trang Không gian dự án | Nộp OK | 🐞 **HTTP 400** | **P2-03 xác nhận** |
| 12 | Student | Nộp báo cáo có file ở trang Chi tiết tiến độ | Nộp OK | ✅ OK | |
| 13 | Lecturer | Bấm link tải file báo cáo | Tải được | 🐞 **HTTP 403** (không token) · ✅ có token thì tải được | **P2-03 xác nhận** |
| 14 | Lecturer | Nhận xét báo cáo | SV nhận thông báo | ✅ OK | |
| 15 | Student | Kéo thả Kanban | Đổi trạng thái OK | ✅ OK | |
| 16 | Lecturer ↔ Student | Chat | Tin nhắn tới người nhận | ✅ OK | |
| 17 | Lecturer | Chấm điểm | SV thấy điểm | ✅ OK | |
| 18 | Lecturer | Xuất Excel | Tải file .xlsx | ✅ OK | |
| 19 | Admin | Khóa tài khoản Student khi Student đang đăng nhập | Student bị đẩy ra | 🐞 Token cũ vẫn **HTTP 200** | **P1-02 xác nhận** |
| 20 | Bất kỳ | "Quên mật khẩu?" | Có luồng khôi phục | 🐞 **HTTP 404** | **P2-05 xác nhận** |
| 21 | Nginx (Docker) | Upload file 2MB qua cổng 5175 | Upload OK | 🐞 **HTTP 413** | **P2-03 xác nhận** |
| S1 | Student | Đọc `/api/audit/recent` | 403 | 🐞 **HTTP 200** (đọc toàn bộ log) | **P1-05 #12 xác nhận** |
| S2 | Lecturer khác | Tạo milestone trên đề tài người khác | 403 | 🐞 **HTTP 200** | **P1-05 #1 xác nhận** |
| S3 | Student | Xem `/api/users/{id giảng viên}` | Không lộ email | 🐞 Trả về email | **P1-05 #13 xác nhận** |
| S4 | Khách | Tự đăng ký `/api/auth/register` mật khẩu `1` | Bị chặn | 🐞 **HTTP 200** | **P1-09 xác nhận** |

> Giới hạn: kịch bản chạy ở tầng API. Hành vi giao diện "403 → tự đăng xuất" (P2-02) và realtime WebSocket chưa được tự động hóa — kiểm chứng qua đọc code; sẽ thêm E2E ở P3-09.

**Phát hiện mới trong GĐ0 (đã đưa vào kế hoạch):**
- Swagger UI bị chặn 403 (không mở được bằng trình duyệt) → **P1-11**.
- Thư mục `Backend/uploads/` không được ignore → file upload khi test xuất hiện trong `git status` → đã thêm ignore (P0-08), phần gỡ file cũ vẫn ở **P1-08**.
- Script `scripts/*.ps1` sai đường dẫn khi chạy từ thư mục gốc → **đã sửa** (P0-08).

**✅ Nghiệm thu:** Bảng được điền đủ; mọi lỗi mới phát hiện được thêm thành task trong GĐ1/GĐ2. ✔️
**Theo dõi:** Ngày xong: `25/09/2026` · Commit: `9082c04`

---

### ✅ P0-06 — Cập nhật dependency frontend có lỗ hổng

**Vấn đề:** `npm audit` báo 5 lỗ hổng: `websocket-driver` (critical), `axios`, `form-data`, `react-router`, `react-router-dom` (high).

**File ảnh hưởng:** `frontend/package-lock.json` (chỉ nâng bản vá trong phạm vi semver, `package.json` không đổi)

**Các bước:**
- [x] `npm audit fix` (không `--force`) → changed 35 packages.
- [x] `npm audit` → **0 vulnerabilities** (cả prod lẫn dev).
- [x] Không cần nâng thủ công.
- [x] `npm run build` OK; smoke test qua nginx (đăng nhập, API) OK.
- [x] `npx update-browserslist-db@latest` — không đổi target browser.

**✅ Nghiệm thu:** 0 lỗ hổng; build pass. ✔️
**Theo dõi:** Ngày xong: `25/09/2026` · Commit: `3ecd898`

---

### ✅ P0-07 — Sửa 18 lỗi ESLint

**Danh sách lỗi (đều là `no-unused-vars`):**

| File | Dòng | Biến |
|---|---|---|
| `FE/App.jsx` | 34 | `mainMarginLeft` |
| `FE/pages/AdminPage.jsx` | 144, 155 | `error` |
| `FE/pages/DashboardPage.jsx` | 12 | `loading` |
| `FE/pages/DepartmentAdminPage.jsx` | 87, 169, 197, 209, 289 | `error` |
| `FE/pages/LecturerRegistrationPage.jsx` | 161 | `error` |
| `FE/pages/LecturerTopicsPage.jsx` | 1 | `useMemo` |
| `FE/pages/RoleManagementPage.jsx` | 1, 7, 11, 31, 60, 98 | `useMemo`, `user`, `error`, `err` |
| `FE/pages/StudentProgressPage.jsx` | 325 | `e` |

**Các bước:**
- [x] Với `catch (error)` không dùng → đổi thành `catch {` (11 chỗ).
- [x] Biến state không dùng → **hiển thị thay vì xóa**: `DashboardPage` hiện "Đang tải số liệu thống kê..." khi `loading`; `RoleManagementPage` hiện thông báo lỗi khi tải quyền thất bại (trước đây lỗi bị nuốt im lặng).
- [x] Xóa import/biến thừa (`useMemo` ×2, `useAuth`/`user`, `mainMarginLeft`).
- [x] `npm run lint` → 0 lỗi.

**✅ Nghiệm thu:** `npm run lint` exit code 0. ✔️
**Theo dõi:** Ngày xong: `25/09/2026` · Commit: `3bd49e3`

---

### ✅ P0-08 — Dọn repo & bổ sung lint vào CI

**Các bước:**
- [x] Thêm `.idea/` vào `.gitignore` gốc.
- [x] Xóa `Backend/compile_errors.txt`.
- [x] Xóa file rỗng: `FE/components/Navbar.jsx`, `FE/api/authApi.js` (đã kiểm tra không còn import).
- [x] `.github/workflows/CI.yml` job `frontend-build`: thêm `npm run lint` trước `npm run build`.
- [x] Thêm `APP_SEED_ENABLED`, `APP_SEED_OTP_EMAIL` vào `docker-compose.yml` (commit P0-04).
- [x] `TECHNICAL_REPORT.md` mục 10: sửa "Chưa có CI/CD" → mô tả CI hiện có.
- [x] **Bổ sung ngoài kế hoạch:**
  - Ignore `Backend/uploads/*` (file upload lúc chạy thử không còn lọt vào git).
  - Sửa `scripts/run-backend.ps1`, `run-frontend.ps1`, `pre-demo-check.ps1` dùng `$PSScriptRoot` → chạy được từ bất kỳ thư mục nào; `pre-demo-check` nạp `Backend/.env` cho test và dựa vào exit code; lưu UTF-8 BOM để PowerShell 5.1 đọc đúng tiếng Việt.
  - README: thêm danh sách script + tài khoản demo.

**✅ Nghiệm thu:** CI chạy cả lint; `git status` sạch sau khi build/test. ✔️ (CI trên GitHub sẽ chạy khi push nhánh.)
**Theo dõi:** Ngày xong: `25/09/2026` · Commit: `57cc2ef`

---

### ✅ P0-09 — Thiết lập Git workflow & tag baseline

**Các bước:**
- [x] Mỗi task GĐ0 một commit có mã task trên `main` local (`9d5145a` P0-04 · `3ecd898` P0-06 · `3bd49e3` P0-07 · `57cc2ef` P0-08 · `9082c04` P0-05 · `f52e07d` Plan). *(Ban đầu làm trên nhánh `chore/P0-baseline`, đã fast-forward về `main` và xóa nhánh theo yêu cầu.)*
- [x] Chủ dự án đẩy lên develop → CI (backend/frontend/docker) xanh; PR #3 `develop` → `main` đã mở.
- [x] Chủ dự án merge `develop` → `main` trên GitHub (PR #3, merge commit `d7e9307`, 22/10/2026).
- [x] Bật **Branch protection** cho `main`: bắt buộc qua PR + 3 status check (`backend-test-and-build`, `frontend-build`, `docker-compose-check`).
- [x] Gắn tag trên `main` sau khi merge (gắn vào commit P0-09 `f52e07d`): `git tag -a v0.1.0-baseline -m "Baseline sau khi khôi phục môi trường"`; `git push origin v0.1.0-baseline`.
- [ ] (Tùy chọn) GitHub Project/Milestones cho 5 giai đoạn.

**✅ Nghiệm thu:** Tag `v0.1.0-baseline` tồn tại trên remote.
**Theo dõi:** Ngày xong (local): `25/09/2026` · Remote: `22/10/2026` — tag `v0.1.0-baseline` → `f52e07d`

---

### 🏁 Tiêu chí hoàn thành Giai đoạn 0

- [x] Backend build + test chạy được trên máy (19/19 pass).
- [x] Full stack chạy bằng Docker Compose và chạy local.
- [x] Đủ 5 tài khoản demo, đi được toàn bộ luồng (trừ các lỗi đã biết).
- [x] Bảng smoke test P0-05 đã điền đầy đủ (17 OK · 12 BUG đã biết · 0 FAIL).
- [x] `npm run lint` = 0 lỗi; `npm audit` = 0 lỗ hổng.
- [x] Tag `v0.1.0-baseline` trên GitHub (22/10/2026).

### 📘 Hướng dẫn dùng môi trường sau GĐ0

**Chạy bằng Docker (khuyến nghị):**
```powershell
docker compose up -d            # khởi động (lần đầu thêm --build)
docker compose ps               # xem trạng thái
docker compose logs -f backend  # xem log backend
docker compose up -d --build backend frontend   # build lại sau khi sửa code
docker compose down             # dừng (giữ dữ liệu)
```
- Frontend: http://localhost:5175 · Backend API: http://localhost:8081/api · MySQL: `localhost:3307` (user `ktpm` / `ktpm123`).

**Cách lấy OTP** (tài khoản `admin`, `deptadmin`, `lecturer`) khi chưa cấu hình email:
```powershell
.\scripts\get-otp.ps1 admin     # sau khi bấm Đăng nhập trên giao diện
```
Muốn nhận OTP qua email thật: điền `MAIL_USERNAME` + `MAIL_PASSWORD` (Gmail App Password) vào `.env` → `docker compose up -d backend`.

**Kiểm tra nhanh:**
```powershell
.\scripts\pre-demo-check.ps1    # backend compile + 19 test, frontend lint + build
node scripts/smoke-test.mjs     # 25 kịch bản API toàn luồng (cần Docker đang chạy, profile dev)
```

---

## 5. GIAI ĐOẠN 1 — Vá bảo mật

**🎯 Mục tiêu:** Đóng toàn bộ lỗ hổng đã phát hiện; mỗi lỗ hổng có **test hồi quy** để không tái diễn.

**📌 Điều kiện bắt đầu:** Hoàn thành GĐ0.
**⏱️ Ước lượng:** 8–10 ngày.
**📐 Nguyên tắc:**
1. **Mặc định từ chối** (deny by default): endpoint mới luôn phải có kiểm tra quyền cụ thể, không chỉ `isAuthenticated()`.
2. Kiểm tra quyền ở **tầng service**, không chỉ ở `@PreAuthorize`.
3. Không bao giờ tin `studentId`/`lecturerId`/`userId` do client gửi lên — **luôn lấy từ token**.

> **Theo dõi chi tiết GĐ1** (thiết kế, các điều chỉnh có lý do so với bản này, nhật ký từng task): `Plan/GĐ1.md`. Kết quả kiểm thử tổng: `Plan/reports/report_plan1.md`.

**Thứ tự đề xuất:** P1-03 → P1-01 → P1-02 → P1-05 → P1-12 (viết song song) → P1-06 → P1-04 → P1-07 → P1-08 → P1-09 → P1-10 → P1-11 → P1-13.

---

### ✅ P1-01 — Sửa luồng OTP (không cấp JWT trước OTP)

**Mức độ:** 🔴 Nghiêm trọng
**Vấn đề:** `BE/controller/AuthController.java:84` sinh JWT đầy đủ quyền **trước** khi OTP được xác thực. `/api/auth/otp/verify` chỉ trả `{verified: true/false}`, không cấp gì. Frontend (`FE/pages/LoginPage.jsx:68`) lưu token vào `localStorage.temp_token`. → Kẻ tấn công biết mật khẩu ADMIN/LECTURER **bỏ qua được OTP** bằng cách dùng token này trực tiếp.

**Thiết kế mới:**

```
[1] POST /api/auth/login {username, password}
    ├─ STUDENT          → 200 {accessToken, user..., otpRequired:false}
    └─ ADMIN/LECT/DEPT  → 200 {otpRequired:true, preAuthToken (JWT, scope=OTP_PENDING, TTL 5 phút)}
                           + gửi OTP qua email
[2] POST /api/auth/otp/verify {preAuthToken, code}
    ├─ đúng  → 200 {accessToken, user...}
    └─ sai   → 401; sai quá 5 lần → vô hiệu OTP, buộc login lại
[3] POST /api/auth/otp/resend {preAuthToken}  (cooldown 60 giây)
```

**File ảnh hưởng:**
- `BE/controller/AuthController.java`
- `BE/security/JwtTokenProvider.java` (thêm `generatePreAuthToken`, `getScope`)
- `BE/security/JwtAuthenticationFilter.java` (từ chối token `scope=OTP_PENDING` cho mọi endpoint ngoài `/api/auth/otp/**`)
- `BE/security/WebSocketAuthChannelInterceptor.java` (từ chối token OTP_PENDING)
- `BE/service/OtpService.java`, `BE/entity/OtpToken.java` (thêm `attempts`, `purpose`)
- `BE/dto/LoginResponse.java` (tách `accessToken` / `preAuthToken`)
- `FE/pages/LoginPage.jsx`, `FE/api/auth.js`, `FE/context/AuthContext.jsx`

**Các bước:**
- [x] Backend: thêm claim `scope` vào JWT (`ACCESS` | `OTP_PENDING`).
- [x] Backend: `login()` — nếu `otpRequired` chỉ trả `preAuthToken`, không trả access token.
- [x] Backend: `verifyOtp()` — nhận `preAuthToken` + `code`; lấy username **từ token** (không nhận username từ body); đúng → cấp access token.
- [x] Backend: `OtpToken` thêm `attempts` (int), `purpose` (`LOGIN` / `ACTIVATION` / `RESET_PASSWORD` — dùng lại ở P1-09, P2-05). Sai > 5 lần → đánh dấu `used=true`.
- [x] Backend: khi gửi OTP mới → vô hiệu các OTP cũ chưa dùng của user đó.
- [x] Backend: endpoint `/otp/resend` với cooldown 60s.
- [x] Backend: filter từ chối token có `scope != ACCESS` (trả 401).
- [x] Frontend: lưu `preAuthToken` trong **state React** (không dùng localStorage); xóa toàn bộ `temp_token`/`temp_user`.
- [x] Frontend: thêm nút "Gửi lại mã" có đếm ngược 60s.
- [x] Test (xem P1-12): token OTP_PENDING gọi `/api/users` → 401; verify sai 6 lần → bị khóa OTP; verify đúng → nhận access token hoạt động.

**✅ Nghiệm thu:**
- Đăng nhập ADMIN, **không nhập OTP**, không có cách nào gọi API nghiệp vụ.
- DevTools → Application → Local Storage không còn `temp_token`.
- STUDENT đăng nhập vẫn như cũ.

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `30/09/2026` · Commit: `850bad3`

---

### ✅ P1-02 — Chặn tài khoản bị khóa & thu hồi token

**Mức độ:** 🔴 Nghiêm trọng
**Vấn đề:** `BE/security/JwtAuthenticationFilter.java:34` chỉ kiểm tra chữ ký token, không kiểm tra `userDetails.isEnabled()`. Tài khoản bị admin khóa vẫn dùng được token cũ tới 24 giờ. Đổi mật khẩu cũng không vô hiệu token cũ.

**Thiết kế:** Thêm cột `token_version` (int) vào bảng `users`. Token chứa claim `tv`. Filter so sánh `tv == user.tokenVersion`. Tăng `tokenVersion` khi: khóa tài khoản, đổi mật khẩu, reset mật khẩu, đổi role.

**File ảnh hưởng:** `BE/entity/User.java`, `BE/security/JwtAuthenticationFilter.java`, `BE/security/WebSocketAuthChannelInterceptor.java`, `BE/security/JwtTokenProvider.java`, `BE/controller/UserController.java` (updateStatus, updateRole, changePassword), `BE/controller/AuthController.java`.

**Các bước:**
- [x] Filter: nếu `!userDetails.isEnabled()` → không set authentication (trả 401).
- [x] Thêm `User.tokenVersion` (mặc định 0) + claim `tv` khi tạo token.
- [x] Filter + WS interceptor: so sánh `tv`, lệch → 401.
- [x] Tăng `tokenVersion` ở: `updateStatus(active=false)`, `updateRole`, `changePassword`, reset mật khẩu (P2-05).
- [x] Thêm endpoint `POST /api/auth/logout` tăng `tokenVersion` (đăng xuất mọi thiết bị) — tùy chọn.
- [x] Frontend: khi nhận 401 → logout (đã có, sẽ tinh chỉnh ở P2-02).

**✅ Nghiệm thu:** Kịch bản #19 của P0-05: admin khóa student → request tiếp theo của student bị 401 và về trang login.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `30/09/2026` · Commit: `2232628`

---

### ✅ P1-03 — Loại bỏ JWT secret mặc định, kiểm tra cấu hình khi khởi động

**Mức độ:** 🔴 Nghiêm trọng
**Vấn đề:** `docker-compose.yml:36` có `JWT_SECRET: ${JWT_SECRET:-ZGV2...}` và profile mặc định là `prod`. Nếu triển khai quên `.env` → dùng secret công khai trên GitHub → **ai cũng giả mạo được token admin**. Tương tự: `MYSQL_ROOT_PASSWORD:-root123`, `application-dev.properties` có fallback `DB_PASSWORD:123456`.

**File ảnh hưởng:** `docker-compose.yml`, `.env.docker.example`, `BE/security/JwtTokenProvider.java`, `BE-RES/application-prod.properties`.

**Các bước:**
- [x] `docker-compose.yml`: đổi thành `JWT_SECRET: ${JWT_SECRET:?Thiếu JWT_SECRET trong .env}` (compose sẽ báo lỗi nếu thiếu). Làm tương tự cho `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`.
- [x] `.env.docker.example`: thay giá trị bằng placeholder `CHANGE_ME_...` + hướng dẫn sinh secret.
- [x] `JwtTokenProvider`: thêm `@PostConstruct validateSecret()` — decode base64, yêu cầu ≥ 32 byte; nếu profile `prod` và secret trùng secret dev đã biết → **ném exception, dừng ứng dụng**.
- [x] Cache `Key` một lần thay vì decode mỗi request (`getSigningKey()` đang tạo mới mỗi lần).
- [x] Cập nhật CI dùng secret riêng (đã có — giữ nguyên).
- [x] **Nếu đã từng deploy công khai với secret mặc định:** coi như đã lộ, đổi secret ngay.

**✅ Nghiệm thu:** `docker compose up` với `.env` thiếu `JWT_SECRET` → báo lỗi rõ ràng, không khởi động.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `30/09/2026` · Commit: `bf33cb5`

---

### ✅ P1-04 — Bảo mật WebSocket (CONNECT + SUBSCRIBE)

**Mức độ:** 🔴 Nghiêm trọng
**Vấn đề:**
1. `WebSocketAuthChannelInterceptor` cho phép CONNECT **không có header Authorization** (chỉ từ chối khi có token sai).
2. Không kiểm tra SUBSCRIBE → bất kỳ ai cũng subscribe được `/topic/messages/{userId}` và `/topic/notifications/{userId}` của người khác → **đọc trộm tin nhắn riêng, thông báo**.
3. `/topic/events` broadcast mọi sự kiện cho tất cả.

**Thiết kế (khuyến nghị):** Chuyển kênh cá nhân sang **user destination** của Spring:

| Kênh cũ | Kênh mới | Cách gửi backend |
|---|---|---|
| `/topic/notifications/{userId}` | `/user/queue/notifications` | `convertAndSendToUser(username, "/queue/notifications", payload)` |
| `/topic/messages/{userId}` | `/user/queue/messages` | `convertAndSendToUser(username, "/queue/messages", payload)` |
| `/topic/progress/{topicId}` | giữ nguyên | + kiểm tra SUBSCRIBE: phải là thành viên đề tài |
| `/topic/registration/{topicId}` | giữ nguyên | + kiểm tra SUBSCRIBE: phải là GV của đề tài / DeptAdmin trong khoa / Admin |
| `/topic/events` | **bỏ** hoặc chỉ ADMIN | — |

**File ảnh hưởng:**
- `BE/security/WebSocketAuthChannelInterceptor.java`
- `BE/config/WebSocketConfig.java` (`setUserDestinationPrefix("/user")`, `enableSimpleBroker("/topic","/queue")`)
- `BE/service/EventPublisher.java`
- `FE/components/NotificationsBell.jsx:29`, `FE/pages/NotificationsPage.jsx:35`, `FE/pages/ProjectChatPage.jsx:132`

**Các bước:**
- [x] CONNECT: không có token hoặc token không hợp lệ → ném `MessagingException` (từ chối kết nối).
- [x] SUBSCRIBE: parse destination; với `/topic/progress/{id}` và `/topic/registration/{id}` gọi `TopicAccessService` (tạo ở P1-05) để kiểm tra; không đủ quyền → từ chối.
- [x] SEND tới `/app/**`: hiện chưa có `@MessageMapping` → từ chối toàn bộ SEND từ client cho an toàn.
- [x] `EventPublisher`: đổi `notificationCreated`, `messageCreated` sang `convertAndSendToUser`.
- [x] Bỏ `genericEvent` → `/topic/events` (kiểm tra frontend không subscribe — hiện không có trang nào subscribe).
- [x] Frontend: đổi destination ở 3 file trên.
- [x] Test: client không token → CONNECT bị từ chối; SV A subscribe `/topic/progress/{đề tài của B}` → bị từ chối.

**✅ Nghiệm thu:** Thông báo & chat realtime vẫn hoạt động; không thể nghe lén kênh của người khác.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `01/10/2026` · Commit: `5de08b0`

---

### ✅ P1-05 — Dịch vụ kiểm tra quyền theo đề tài + vá IDOR

**Mức độ:** 🔴 Nghiêm trọng
**Vấn đề:** Nhiều endpoint chỉ kiểm tra role, không kiểm tra người dùng có liên quan tới đề tài/tài nguyên hay không (IDOR — Insecure Direct Object Reference).

**Bước 1 — Tạo `BE/service/TopicAccessService.java`:**

```java
// Định nghĩa "thành viên đề tài":
//   - ADMIN: luôn đúng
//   - DEPARTMENT_ADMIN: đề tài thuộc workspace trong khoa của mình
//   - LECTURER: là giảng viên hướng dẫn của đề tài
//   - STUDENT: có đăng ký ĐÃ DUYỆT với đề tài
boolean isTopicMember(Topic topic, User user);
void requireTopicMember(Topic topic);      // ném 403 nếu không phải thành viên
void requireTopicOwner(Topic topic);       // chỉ GV hướng dẫn / DeptAdmin trong khoa / Admin
Topic loadTopicOr404(Long topicId);
```

**Bước 2 — Áp dụng vào từng endpoint:**

| # | Endpoint | Hiện tại | Sửa thành | File |
|---|---|---|---|---|
| 1 | `POST/PUT/DELETE /api/milestones` | Mọi LECTURER | `requireTopicOwner` | `BE/controller/MilestoneController.java` |
| 2 | `GET /api/milestones`, `/{id}` | Mọi user | `requireTopicMember` | như trên |
| 3 | `POST/DELETE /api/calendar` | Mọi LECTURER | `requireTopicOwner` | `BE/controller/CalendarController.java` |
| 4 | `GET /api/calendar` | Mọi user | `requireTopicMember` | như trên |
| 5 | `GET/POST /api/discuss/**` | Mọi user | `requireTopicMember` | `BE/controller/DiscussionController.java` |
| 6 | `POST /api/announcements` (có topicId) | Mọi LECTURER | `requireTopicOwner` | `BE/controller/AnnouncementController.java` |
| 7 | `POST /api/announcements` (không topicId — toàn hệ thống) | LECTURER, ADMIN | Chỉ ADMIN | như trên |
| 8 | `GET /api/announcements?topicId` | Mọi user | `requireTopicMember` | như trên |
| 9 | `POST /api/messages/send` | Gửi cho bất kỳ ai | Người gửi **và** người nhận đều là thành viên đề tài | `BE/controller/MessageController.java` |
| 10 | `GET /api/export/excel` | LECTURER xuất toàn hệ thống | LECTURER: bắt buộc `topicId` + là owner; DEPT_ADMIN: trong khoa; ADMIN: tất cả | `BE/controller/ExportController.java` |
| 11 | `POST /api/notifications/create` | LECTURER gửi cho bất kỳ ai | ADMIN; hoặc LECTURER chỉ gửi cho SV thuộc đề tài mình | `BE/controller/NotificationController.java` |
| 12 | `GET /api/audit/recent` | **Mọi user** | Chỉ ADMIN (+ phân trang ở P3-06) | `BE/controller/AuditLogController.java` |
| 13 | `GET /api/users/{id}` | Mọi user, trả email/phone | Chính mình / ADMIN / DEPT_ADMIN cùng khoa → đầy đủ; người khác → chỉ `{id, fullName}` | `BE/controller/UserController.java` |
| 14 | `POST /api/progress/create` với `milestoneId` | Milestone bất kỳ | Milestone phải thuộc `topicId` | `BE/controller/ProgressController.java` |
| 15 | `GET /api/progress/student/{id}` | Thiếu DEPT_ADMIN | Thêm DEPT_ADMIN theo phạm vi khoa | như trên |
| 16 | `PUT /api/users/{id}/profile` | Cho đổi email tự do | Kiểm tra email trùng; đổi email → cần xác minh (tùy chọn) | `BE/controller/UserController.java` |

**Các bước:**
- [x] Tạo `TopicAccessService` + unit test đầy đủ 4 role × (thành viên / không thành viên).
- [x] Áp dụng lần lượt 16 mục trên (tick từng mục):
  - [x] 1 · [ ] 2 · [ ] 3 · [ ] 4 · [ ] 5 · [ ] 6 · [ ] 7 · [ ] 8
  - [x] 9 · [ ] 10 · [ ] 11 · [ ] 12 · [ ] 13 · [ ] 14 · [ ] 15 · [ ] 16
- [x] Thay các đoạn lặp `if (scope.hasRole("DEPARTMENT_ADMIN") && !scope.hasRole("ADMIN")) {...}` rải rác bằng `TopicAccessService`.
- [x] Rà soát frontend: trang nào đang gọi endpoint bị siết quyền → vẫn hoạt động đúng với người có quyền.

**✅ Nghiệm thu:** Mỗi mục có ít nhất 1 test "không có quyền → 403" trong P1-12.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `01/10/2026` · Commit: `c946334`

---

### ✅ P1-06 — Response DTO: chặn lộ dữ liệu cá nhân

**Mức độ:** 🟠 Cao
**Vấn đề:** Controller trả thẳng entity JPA (`ProgressReport`, `Message`, `DiscussionThread`, `DiscussionPost`, `Announcement`, `Notification`, `Milestone`, `CalendarEvent`, `AuditLog`, `Role`) → Jackson serialize cả cây quan hệ: `User` (email, phone, department, role + toàn bộ privileges). `UserDTO` cũng chứa nguyên entity `Role` và `Department`. Payload WebSocket (`EventPublisher`) cũng gửi entity.

**Chiến lược:** Tạo DTO **giữ nguyên đường dẫn JSON mà frontend đang dùng** (ví dụ `student.user.fullName`) nhưng chỉ chứa trường an toàn → giảm tối đa sửa frontend.

**DTO cần tạo** (thư mục `BE/dto/response/`):

| DTO | Trường | Dùng ở |
|---|---|---|
| `UserSummaryDTO` | id, username, fullName | Mọi chỗ nhúng user |
| `UserDTO` (sửa) | + email, phone, active, `roleName`, `departmentId`, `departmentName` | Admin, profile |
| `StudentSummaryDTO` | id, studentCode, `user: UserSummaryDTO` | Progress, Registration |
| `ProgressReportDTO` | id, title, content, status, fileUrl, deadline, createdAt, lecturerComment, `topic {id,title}`, `student`, `milestoneId` | ProgressController, EventPublisher |
| `MessageDTO` | id, content, createdAt, `sender`, `recipient`, topicId | MessageController, EventPublisher |
| `DiscussionThreadDTO`, `DiscussionPostDTO` | … `createdBy`/`author: UserSummaryDTO` | DiscussionController |
| `AnnouncementDTO`, `NotificationDTO`, `MilestoneDTO`, `CalendarEventDTO`, `AuditLogDTO`, `RoleDTO` | trường cần thiết | Controller tương ứng |

**Các bước:**
- [x] Trước khi sửa: ghi lại JSON mẫu hiện tại của từng endpoint (dùng Swagger/Postman) để so sánh.
- [x] Tạo DTO + phương thức `static from(Entity)`.
- [x] Đổi kiểu trả về của controller + `EventPublisher`.
- [x] Grep frontend các trường đang dùng (`.user.email`, `.role.name`, `.department.name`…) → cập nhật nếu đổi.
- [x] Cấu hình `spring.jpa.open-in-view=false` (sau khi đã dùng DTO) để tránh lazy-load ngoài transaction.
- [x] Test: response của `/api/discuss/threads/{id}/posts` **không chứa** `email`, `phone`, `privileges`.

**✅ Nghiệm thu:** Không endpoint nào trả entity JPA trực tiếp (grep `public .*Entity` kiểu trả về trong controller = 0); frontend hoạt động bình thường.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `01/10/2026` · Commit: `fae6886`

---

### ✅ P1-07 — Gia cố upload/download file

**Mức độ:** 🟠 Cao
**Vấn đề:**
- `BE/controller/FileUploadController.java`: không giới hạn loại file, tối đa 100MB, không lưu ai là người upload.
- `BE/controller/SecureFileController.java`: xác định quyền bằng `findByFileUrlEndingWith(filename)` — dựa vào chuỗi `fileUrl` **do client gửi lên** khi tạo báo cáo → có thể gắn file của người khác vào báo cáo của mình; nếu 2 báo cáo cùng file → lỗi `IncorrectResultSize`.
- `Content-Disposition` ghép tên file thô (có thể chứa ký tự đặc biệt).

**Thiết kế:** Entity mới `StoredFile`:

```
stored_files(id, stored_name UNIQUE, original_name, content_type, size_bytes,
             owner_id FK users, created_at, ref_type NULL, ref_id NULL)
```

**Các bước:**
- [x] Tạo entity/repository `StoredFile` + `FileStorageService` (lưu, đọc, kiểm tra quyền).
- [x] Whitelist phần mở rộng: `pdf, doc, docx, xls, xlsx, ppt, pptx, zip, rar, png, jpg, jpeg, txt`; kiểm tra **magic bytes** (Apache Tika `tika-core`) khớp loại khai báo.
- [x] Giảm giới hạn: `max-file-size=20MB` (cấu hình được qua env).
- [x] Upload trả về `{fileId, fileName, fileUrl: "/api/secure/files/{storedName}"}`.
- [x] `ProgressController.create`: nhận `fileId` (hoặc `fileUrl`), kiểm tra `StoredFile.owner == currentUser` → gán `refType=PROGRESS_REPORT, refId`.
- [x] `SecureFileController`: tra `StoredFile` theo `storedName`, quyền = owner / thành viên đề tài của báo cáo (`TopicAccessService`) / Admin.
- [x] `Content-Disposition`: dùng `ContentDisposition.attachment().filename(originalName, UTF_8)`.
- [x] Đường dẫn upload lấy từ cấu hình `app.upload.dir` (thay vì `Paths.get("uploads")` cứng ở 2 nơi).
- [x] Job dọn file mồ côi (upload > 24h không gắn vào báo cáo) — tùy chọn.

**✅ Nghiệm thu:** Upload `.exe` → 400; SV A không tải được file của SV B (khác đề tài) → 403; tên file tiếng Việt tải về đúng.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `01/10/2026` · Commit: `78b95f9`

---

### ✅ P1-08 — Gỡ file cá nhân khỏi git

**Mức độ:** 🟠 Cao
**Vấn đề:** 3 file tài liệu thật của sinh viên đã commit trong `Backend/uploads/` (`Nhom5.doc` ×2, `Phieu theo doi tien do DACN.doc`).

**Quyết định D-04 = B:** Xóa khỏi **cả lịch sử git** (viết lại lịch sử + force push).

> ⚠️ **Thao tác phá hủy, không hoàn tác được trên remote.** Chỉ thực hiện khi: mọi commit trên `main` local đã được push lên `develop`/`main`, và đã có bản backup mirror. Nên làm **ngay đầu GĐ1**, trước khi có thêm commit mới, để giảm xung đột.

**Các bước:**

*Bước A — Gỡ khỏi phiên bản hiện tại:*
- [x] `git rm --cached -r Backend/uploads` + thêm `Backend/uploads/` vào `.gitignore` (giữ `Backend/uploads/.gitkeep` nếu cần thư mục).
- [x] Commit & push lên `develop` (`14a7894`, script `246c3f6`); merge vào `main` chờ PR #3.

*Bước B — Chuẩn bị:*
- [x] Đảm bảo không còn thay đổi chưa commit/chưa push ở mọi nhánh (`git status`, `git log origin/<nhánh>..<nhánh>`).
- [x] Backup toàn bộ repo: `git clone --mirror https://github.com/NguyenTanSang2210/<repo>.git D:\backup\taskify-mirror-<ngày>.git`.
- [x] Cài công cụ: `pip install git-filter-repo`.
- [x] Tạm **tắt Branch protection** của `main` trên GitHub (để cho phép force push), ghi nhớ bật lại.

*Bước C — Viết lại lịch sử (trên một bản clone mới):*
- [x] `git clone https://github.com/NguyenTanSang2210/<repo>.git taskify-clean; cd taskify-clean`
- [x] `git filter-repo --path Backend/uploads --invert-paths`
- [x] Kiểm tra: `git log --all --oneline -- Backend/uploads` → **rỗng**.
- [x] Kiểm tra code vẫn nguyên vẹn: so sánh `git diff` giữa bản clean và bản backup ở HEAD (chỉ khác thư mục uploads).
- [x] `git remote add origin <url>` (filter-repo tự gỡ remote) → `git push --force --all` → `git push --force --tags`.

*Bước D — Hoàn tất:*
- [x] Bật lại Branch protection cho `main`.
- [x] Trên máy làm việc: **xóa bản clone cũ, clone lại** (không pull vào bản cũ — sẽ đưa lịch sử cũ quay lại).
- [ ] (Tùy chọn, chưa làm) PR cũ #1, #2 vẫn giữ tham chiếu tới commit cũ có file: liên hệ GitHub Support nếu muốn xóa hẳn cache.
- [x] Giữ bản backup mirror ở nơi riêng tư (`D:\taskify-rewrite\backup.git`), **không** đẩy lên đâu cả; xóa sau ~30 ngày khi xác nhận ổn định.

**✅ Nghiệm thu:** `git ls-files Backend/uploads` rỗng **và** `git log --all -- Backend/uploads` rỗng trên bản clone mới từ GitHub.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Bước A: `14a7894`, `246c3f6` · Bước B–D: viết lại lịch sử bằng `git filter-repo` (xóa `Backend/uploads` + gỡ trailer `Co-Authored-By: Claude` + chuẩn hóa tên tác giả), kiểm chứng 6/6, force push `main`/`develop` · Vị trí backup: `D:	askify-rewriteackup.git` (máy chủ dự án)

---

### ✅ P1-09 — Tắt đăng ký công khai, kích hoạt tài khoản & chính sách mật khẩu

**Mức độ:** 🟡 Trung bình
**Vấn đề:** `POST /api/auth/register` công khai: ai cũng tạo được tài khoản STUDENT, không validate, không có khoa/lớp, không email xác minh. `FE/pages/LoginPage.jsx` có form "Đăng ký mới" (`renderRegisterForm`, nút "Đăng ký ngay"). Trái với tài liệu vận hành ("Admin cấp tài khoản tập trung"). Không có chính sách mật khẩu ở đâu cả.

**Quyết định D-02 = A:** Tắt hoàn toàn đăng ký công khai. Tài khoản chỉ do **Admin tạo** (hoặc **import Excel** ở P4-03). Người dùng **tự đặt mật khẩu lần đầu** qua email kích hoạt — đúng quy trình Bước 1–3 ở tài liệu vận hành mục 1.

**Luồng kích hoạt tài khoản mới:**
```
Admin tạo user (không nhập mật khẩu, hoặc mật khẩu tạm)
  → user.status = PENDING_ACTIVATION, mật khẩu ngẫu nhiên không ai biết
  → gửi email: mã kích hoạt (OTP purpose=ACTIVATION, hạn 72 giờ)
Người dùng vào trang "Kích hoạt tài khoản" → nhập username/email + mã + mật khẩu mới
  → POST /api/auth/activate → active=true, tăng tokenVersion
Admin có nút "Gửi lại email kích hoạt"
```

**Các bước:**

*Backend:*
- [x] Xóa endpoint `POST /api/auth/register` trong `BE/controller/AuthController.java` (cùng các dependency không còn dùng: `StudentRepository`, `RoleRepository` nếu thừa).
- [x] Xóa quy tắc permitAll thừa nếu có; kiểm tra `/api/auth/register` trả **404**.
- [x] Thêm `purpose=ACTIVATION` cho `OtpToken` (đã chuẩn bị ở P1-01), hạn 72 giờ.
- [x] `UserController.create`: mật khẩu **không bắt buộc**; nếu bỏ trống → sinh ngẫu nhiên, đặt `active=false`, gửi email kích hoạt. Nếu Admin nhập mật khẩu tạm → bắt buộc đổi ở lần đăng nhập đầu (cờ `mustChangePassword=true`).
- [x] Endpoint mới: `POST /api/auth/activate {identifier, code, newPassword}` và `POST /api/users/{id}/resend-activation` (ADMIN).
- [x] Tạo `PasswordPolicy` (≥ 8 ký tự, có chữ và số, không chứa username) áp dụng ở: kích hoạt, đổi mật khẩu, reset mật khẩu (P2-05), tạo user có mật khẩu tạm.
- [x] `changePassword`: không cho mật khẩu mới trùng mật khẩu cũ.
- [x] Login với user `mustChangePassword=true` → trả cờ để frontend bắt đổi mật khẩu trước khi vào hệ thống.

*Frontend:*
- [x] Xóa form đăng ký trong `FE/pages/LoginPage.jsx` (`isRegistering`, `handleRegisterSubmit`, `renderRegisterForm`, nút "Đăng ký ngay") và hàm `register` trong `FE/api/auth.js`.
- [x] Thay bằng dòng hướng dẫn: "Chưa có tài khoản? Liên hệ quản trị viên khoa."
- [x] Trang/modal **Kích hoạt tài khoản** (có thể dùng chung component với Quên mật khẩu ở P2-05).
- [x] Màn hình **bắt buộc đổi mật khẩu** khi `mustChangePassword=true`.
- [x] `AdminPage`: bỏ bắt buộc ô mật khẩu khi tạo user; thêm nút "Gửi lại email kích hoạt"; cột trạng thái "Chưa kích hoạt".
- [x] Hiển thị yêu cầu mật khẩu (checklist trực quan) ở mọi form đặt mật khẩu.

**✅ Nghiệm thu:**
- `POST /api/auth/register` → 404; trang login không còn nút đăng ký.
- Admin tạo user không có mật khẩu → user nhận email → tự kích hoạt → đăng nhập được.
- Đặt mật khẩu `123` → 400 với thông báo rõ ràng.

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `01/10/2026` · Commit: `7c80016`

---

### ✅ P1-10 — Chống brute-force đăng nhập (bền vững)

**Mức độ:** 🟡 Trung bình
**Vấn đề:** `AuthController` khóa theo username bằng `ConcurrentHashMap` tĩnh → mất khi restart, không chia sẻ giữa nhiều instance, và kẻ xấu có thể **cố tình khóa tài khoản người khác** (chỉ cần nhập sai 5 lần).

**Các bước:**
- [x] Thêm thư viện **Bucket4j** (hoặc tự cài) — giới hạn theo **IP**: 10 lần login/phút; theo **username + IP**: 5 lần sai → khóa 10 phút.
- [x] Lưu `failedAttempts`, `lockedUntil` vào DB (bảng `users`) thay vì RAM — hoặc giữ RAM nhưng có giới hạn theo IP để tránh DoS tài khoản.
- [x] Áp dụng rate limit cho `/api/auth/otp/**` và `/api/auth/password/**` (P2-05).
- [x] Đọc IP thật qua header `X-Forwarded-For` (nginx đã gửi) — cấu hình `server.forward-headers-strategy=native`.
- [x] Ghi audit log `LOGIN_FAILED`, `LOGIN_LOCKED`, `LOGIN_SUCCESS`.

**✅ Nghiệm thu:** Restart backend không reset bộ đếm (nếu lưu DB); 11 request login/phút từ 1 IP → 429.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `30/09/2026` · Commit: `c67ad6f`

---

### ✅ P1-11 — Security headers, tắt Swagger ở prod

**Mức độ:** 🟡 Trung bình

**Các bước:**
- [x] `frontend/nginx.conf`: thêm header
  ```nginx
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  add_header Content-Security-Policy "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' ws: wss:" always;
  ```
- [x] `application-prod.properties`: `springdoc.api-docs.enabled=false`, `springdoc.swagger-ui.enabled=false`.
- [x] **(Phát hiện ở GĐ0)** Swagger hiện bị `SecurityConfig` chặn 403 ở mọi môi trường → cho phép `/swagger-ui/**`, `/swagger-ui.html`, `/api-docs/**` **chỉ ở profile dev**; thêm cấu hình Bearer auth trong `OpenApiConfig` để thử API có token ngay trên Swagger.
- [x] `application.properties`: `server.error.include-message` → chỉ `always` ở dev; prod `never` (tránh lộ thông tin nội bộ) — hoặc làm chuẩn ở P3-03.
- [x] `/api/users/test` (endpoint thử nghiệm) → xóa.
- [x] Kiểm tra CORS chỉ cho origin cấu hình (đã có) — thêm cho `/ws/**`.

**✅ Nghiệm thu:** `curl -I http://localhost:5175` thấy đủ header; `/swagger-ui.html` ở prod → 404.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `01/10/2026` · Commit: `31cf02a`, `a621ab3`, `77b2c0e`

---

### ✅ P1-12 — Bộ test hồi quy phân quyền

**Mức độ:** 🔴 Bắt buộc
**Mục tiêu:** Mỗi lỗ hổng GĐ1 có test tự động. Viết **song song** với P1-01 → P1-07.

**Cấu trúc:** `BE-TEST/security/` dùng `@SpringBootTest` + `@AutoConfigureMockMvc` + dữ liệu fixture (2 khoa, 2 GV, 3 SV, 2 đề tài).

**Danh sách test tối thiểu:**

| # | Test | Kỳ vọng |
|---|---|---|
| 1 | Token OTP_PENDING gọi `/api/users` | 401 |
| 2 | Verify OTP sai 6 lần | OTP bị vô hiệu |
| 3 | User bị khóa dùng token cũ | 401 |
| 4 | Token sau khi đổi mật khẩu (tv cũ) | 401 |
| 5 | GV A tạo/sửa/xóa milestone đề tài GV B | 403 |
| 6 | GV A xóa lịch đề tài GV B | 403 |
| 7 | SV không thuộc đề tài đọc/đăng thảo luận | 403 |
| 8 | SV gửi tin nhắn cho user ngoài đề tài | 403 |
| 9 | GV export không có topicId / topicId của người khác | 400 / 403 |
| 10 | SV gọi `/api/audit/recent` | 403 |
| 11 | SV gọi `/api/users/{id người khác}` | Không có email/phone |
| 12 | DeptAdmin khoa A truy cập workspace khoa B | 403 |
| 13 | SV tải file của SV khác đề tài | 403 |
| 14 | Upload file `.exe` | 400 |
| 15 | WS CONNECT không token | Bị từ chối |
| 16 | WS SUBSCRIBE `/topic/progress/{đề tài khác}` | Bị từ chối |
| 17 | GV B gửi notification tới SV của GV A | 403 |
| 18 | Response posts không chứa `email`/`privileges` | Pass |

**✅ Nghiệm thu:** 18/18 test pass; chạy trong CI.
**Theo dõi:** Trạng thái: ✅ · Số test pass: `18/18` (toàn bộ backend 196 test ngày 01/10/2026; 202 test ngày 21/10/2026) · Commit: `a03e4e4` · Bảng ánh xạ: `Plan/GĐ1.md` mục 6.1

---

### ✅ P1-13 — Nâng cấp dependency backend + Dependabot

**Mức độ:** 🟡 Trung bình

| Thư viện | Hiện tại | Mục tiêu | Lưu ý |
|---|---|---|---|
| Spring Boot | 3.4.12 | 3.5.x (bản vá mới nhất) | Đọc release notes |
| jjwt | 0.11.5 | 0.12.x | **API thay đổi**: `parserBuilder()` → `parser().verifyWith(key)`, `setSubject` → `subject()` |
| Apache POI | 5.2.3 | 5.4.x | Có CVE ở bản cũ |
| springdoc-openapi | 2.3.0 | 2.8.x | Tương thích Boot 3.4/3.5 |
| dotenv-java | 3.0.0 | 3.x mới nhất | |

**Các bước:**
- [x] Nâng từng thư viện một, chạy test sau mỗi lần.
- [x] Viết lại `JwtTokenProvider` theo API jjwt 0.12.
- [x] Tạo `.github/dependabot.yml` (maven `/Backend`, npm `/frontend`, github-actions `/`) — lịch hàng tuần.
- [x] (Tùy chọn) Thêm job OWASP Dependency-Check hoặc bật GitHub CodeQL.

**✅ Nghiệm thu:** Build + toàn bộ test pass; Dependabot tạo PR tự động.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `01/10/2026` · Commit: `428c374`

---

### 🏁 Tiêu chí hoàn thành Giai đoạn 1

- [x] Không thể bỏ qua OTP; tài khoản khóa bị chặn ngay.
- [x] Không còn secret mặc định trong cấu hình prod.
- [x] WebSocket yêu cầu xác thực + kiểm soát subscribe.
- [x] 16 điểm IDOR ở P1-05 đã vá.
- [x] Không controller nào trả entity JPA.
- [x] Upload có whitelist + gắn chủ sở hữu.
- [x] File cá nhân đã rời khỏi git **và lịch sử git** (D-04) — viết lại lịch sử 22/10/2026.
- [x] Không còn đăng ký công khai; tài khoản mới kích hoạt qua email (D-02).
- [x] Bộ test bảo mật 18/18 pass trong CI (job `backend-test-and-build` xanh trên PR #3).
- [x] Chạy lại smoke test P0-05 — không có hồi quy (21/10/2026: OK=18 · FIXED=6 · BUG đã biết thuộc GĐ2=6 · FAIL=0).
- [x] Check bảo mật trên PR #3 xanh: CodeQL ✅ (dismiss 4 cảnh báo có lý do, 21/10/2026) · GitGuardian ✅ (15 phát hiện dữ liệu test đã Ignore, 22/10/2026) — 10/10 check xanh trên `1316b7a`.
- [x] Merge `develop` → `main` (PR #3 → `d7e9307`), tag `v0.2.0-security` (22/10/2026).

---

## 6. GIAI ĐOẠN 2 — Sửa lỗi nghiệp vụ & chức năng

**🎯 Mục tiêu:** Mọi luồng nghiệp vụ trong tài liệu vận hành chạy đúng, trải nghiệm người dùng không bị gián đoạn.

**📌 Điều kiện bắt đầu:** GĐ1 hoàn thành (hoặc ít nhất P1-01, P1-05, P1-12). **P2-01, P2-02, P2-03 có thể làm sớm song song với GĐ1** vì chặn luồng chính.
**⏱️ Ước lượng:** 7–9 ngày.

---

### ✅ P2-01 — Cấp quyền TOPIC_MANAGE cho giảng viên + sửa initializer

**Mức độ:** 🔴 Chặn chức năng
**Vấn đề:**
1. `BE/controller/TopicController.java` yêu cầu `hasAuthority('TOPIC_MANAGE') or hasRole('ADMIN')` cho tạo/sửa/xóa/mở/đóng đề tài.
2. `BE/config/RolePrivilegeInitializer.java:43` chỉ cấp `REGISTRATION_MANAGE` cho LECTURER → **giảng viên nhận 403** → frontend tự đăng xuất (xem P2-02).
3. Initializer gọi `setPrivileges(...)` **mỗi lần khởi động** → mọi chỉnh sửa quyền qua trang quản lý vai trò **bị ghi đè khi restart**.

**Các bước:**
- [x] Xác nhận lỗi bằng kịch bản #5 ở P0-05.
- [x] Thêm `TOPIC_MANAGE` vào quyền mặc định của LECTURER (logic chỉ sửa đề tài của mình đã có ở `TopicService.canModifyTopic`).
- [x] Sửa initializer: **chỉ gán privileges mặc định khi role được tạo mới lần đầu**; role đã tồn tại → giữ nguyên (chỉ bổ sung privilege mới nếu cần qua migration).
  > Về lâu dài chuyển sang Flyway seed ở P3-01 và xóa initializer.
- [x] Với DB đang có: viết script/migration thêm `TOPIC_MANAGE` cho LECTURER một lần.
- [x] Test: LECTURER tạo đề tài trong workspace `OPEN_TOPIC` → 200; LECTURER sửa đề tài của GV khác → 403.

**✅ Nghiệm thu:** Giảng viên tạo/sửa/đóng/mở đề tài được; đổi quyền qua trang Role → restart → quyền vẫn giữ.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `e465e30`

---

### ✅ P2-02 — Tách xử lý 401/403 ở frontend + toast lỗi

**Mức độ:** 🔴 Trải nghiệm nghiêm trọng
**Vấn đề:** `FE/api.js:57` — mọi 401 **và 403** đều xóa token và chuyển về `/login`. Bất kỳ thao tác nào bị từ chối quyền (kể cả "Out of scope" hợp lệ) đều đá người dùng ra. Commit `3dc87b8` đã phải vá cục bộ lỗi này cho Kanban.

**Các bước:**
- [x] `api.js`: **401** → logout + redirect login (kèm `?reason=expired`); **403** → chỉ reject lỗi với message "Bạn không có quyền thực hiện thao tác này".
- [x] Xóa cơ chế "retry direct backend" phức tạp (`canRetryDirect`) nếu không còn cần — dev đã có Vite proxy; kiểm tra kỹ trước khi xóa.
- [x] Tạo `FE/components/Toast.jsx` + `ToastContext` hiển thị lỗi toàn cục (hoặc dùng thư viện `sonner`/`react-hot-toast`).
- [x] Trang login: hiển thị "Phiên đăng nhập đã hết hạn" khi `reason=expired`.
- [x] Tự động logout khi token hết hạn: decode `exp` trong JWT, đặt timer.
- [x] Rà các trang đang tự bắt 403 riêng (Kanban) → dùng cơ chế chung.

**✅ Nghiệm thu:** SV cố truy cập tài nguyên không có quyền → thấy thông báo lỗi, **vẫn đăng nhập**.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `e9fe4a9`

---

### ✅ P2-03 — Sửa lỗi upload/tải file đính kèm

**Mức độ:** 🔴 Chặn chức năng
**Vấn đề (phát hiện khi đối chiếu code):**
1. `FE/pages/ProjectSpacePage.jsx:126` — `fileUrl = await fileApi.upload(file)` nhưng `fileApi.upload` trả **object** `{fileName, fileUrl}` → gửi object vào body `Map<String,String>` → backend lỗi **400** khi nộp báo cáo có file từ trang này.
2. `FE/components/ProgressRow.jsx:49`, `FE/pages/ProjectSpacePage.jsx:454` — tải file bằng `<a href={fileUrl}>` → trình duyệt **không gửi header Authorization** → `/api/secure/files/...` trả **401** → không tải được file.
3. `frontend/nginx.conf` không đặt `client_max_body_size` → nginx mặc định **1MB** → upload file > 1MB qua Docker bị **413**.
4. Vite proxy `/uploads` thừa (backend đã chặn truy cập trực tiếp).

**Các bước:**
- [x] Sửa `ProjectSpacePage.jsx`: `const up = await fileApi.upload(file); fileUrl = up.fileUrl;` (hoặc dùng `fileId` sau P1-07).
- [x] Tạo `fileApi.download(fileUrl, fileName)`: gọi axios với `responseType: 'blob'` → tạo `URL.createObjectURL` → tự click tải.
- [x] Thay mọi `<a href={fileUrl}>` bằng nút gọi `fileApi.download`.
- [x] `nginx.conf`: thêm `client_max_body_size 25m;` (khớp giới hạn backend ở P1-07).
- [x] Xóa proxy `/uploads` trong `vite.config.js`.
- [x] Test thủ công kịch bản #11, #12, #13, #21 ở P0-05.

**✅ Nghiệm thu:** Nộp báo cáo kèm file 10MB từ **cả hai trang** qua Docker thành công; GV tải được file, tên file đúng.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `33d2cac`

---

### ✅ P2-04 — Mô hình nhiều sinh viên/đề tài (capacity)

**Mức độ:** 🟠 Cao
**Vấn đề:** `BE/service/TopicRegistrationService.java:158` — nếu đề tài đã có 1 đăng ký được duyệt thì từ chối duyệt thêm; đồng thời set `topic.status = "REGISTERED"` khiến SV khác không đăng ký được. Trường `capacity` gần như vô nghĩa. Mâu thuẫn với mục tiêu "quản lý công việc nhóm".

**✅ Quyết định D-01 = B:** Nhiều sinh viên độc lập trên một đề tài theo `capacity`, chấm điểm riêng từng sinh viên. Mô hình Team **để dành phát triển sau v1.0** (P4-04 🕒).

> 🧩 **Yêu cầu tương thích với Team sau này:** Giữ `TopicRegistration` là bản ghi **theo từng sinh viên** (không gộp). Khi làm P4-04 chỉ cần thêm cột `team_id NULL` vào `topic_registration` và bảng `teams` — không phải viết lại luồng đăng ký/duyệt/chấm điểm của P2-04.

**Thiết kế:**
- `capacity` = số SV tối đa của đề tài (mặc định 1, tối đa ví dụ 5).
- Trạng thái đề tài: `OPEN` (còn chỗ) → `FULL` (đủ SV được duyệt) → `CLOSED` (GV đóng) → `COMPLETED` (đã chấm hết).
- Được đăng ký khi `status=OPEN`; được duyệt khi `approvedCount < capacity`; duyệt đủ → `FULL`; SV bị hủy/từ chối khiến còn chỗ → quay lại `OPEN`.
- Chấm điểm **từng sinh viên** (đã là theo registration — giữ nguyên).
- Báo cáo tiến độ vẫn theo từng SV; GV xem theo đề tài (đã có). Kanban nhóm: hiển thị báo cáo của cả nhóm (tùy chọn).

**Các bước:**
- [x] Bỏ điều kiện `existsByTopic_IdAndApprovedTrue` trong `approve()`.
- [x] Chống vượt capacity khi 2 GV/2 request duyệt đồng thời: thêm `TopicRepository.findByIdForUpdate` với `@Lock(PESSIMISTIC_WRITE)`.
- [x] Cập nhật trạng thái `FULL`/`OPEN` sau approve/cancel/reject.
- [x] `grade()`: chỉ đặt `COMPLETED` khi **tất cả** SV đã duyệt đều có điểm.
- [x] Thêm unique constraint `(student_id, topic_id)` cho `topic_registration`.
- [x] Frontend: hiển thị "2/3 chỗ" trên `TopicCard`, trạng thái "Đã đủ" ; trang GV hiển thị danh sách thành viên.
- [x] Cập nhật test `TopicRegistrationServiceTest` (hiện có thể đang test hành vi 1 SV).

**✅ Nghiệm thu:** Đề tài capacity=3 duyệt được 3 SV, SV thứ 4 không đăng ký được; hủy 1 → mở lại.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `90ba967`

---

### ✅ P2-05 — Chức năng Quên mật khẩu

**Mức độ:** 🟠 Cao
**Vấn đề:** Nút "Quên mật khẩu?" ở `FE/pages/LoginPage.jsx:175` không có chức năng; tài liệu vận hành mục 8 mô tả tính năng này.

**Thiết kế:**
```
POST /api/auth/password/forgot  {identifier: username hoặc email}
     → luôn trả 200 "Nếu tài khoản tồn tại, mã đã được gửi" (chống dò tài khoản)
POST /api/auth/password/reset   {identifier, code, newPassword}
     → kiểm tra OTP purpose=RESET_PASSWORD, áp PasswordPolicy, tăng tokenVersion
```

**Các bước:**
- [x] Backend: 2 endpoint trên, dùng lại `OtpService` với `purpose=RESET_PASSWORD` (đã chuẩn bị ở P1-01), OTP hạn 10 phút.
- [x] Rate limit (P1-10): 3 yêu cầu/15 phút/identifier.
- [x] Audit log `PASSWORD_RESET_REQUESTED`, `PASSWORD_RESET_DONE`.
- [x] Email tiếng Việt có hướng dẫn.
- [x] Frontend: modal/trang 3 bước (nhập email → nhập mã + mật khẩu mới → thành công).
- [x] Test: reset thành công → token cũ vô hiệu; mã sai/hết hạn → 400.

**✅ Nghiệm thu:** Người dùng tự lấy lại mật khẩu qua email mà không cần admin.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `50024ce`, `65bbbf0`

---

### ✅ P2-06 — Gửi email bất đồng bộ + template tiếng Việt

**Mức độ:** 🟡 Trung bình
**Vấn đề:** `EmailService.sendEmail` có `@Async` nhưng ứng dụng **không có `@EnableAsync`** → gửi đồng bộ → đăng nhập ADMIN/GV chờ SMTP (2–5 giây), duyệt đăng ký chậm. Email gửi **trong transaction** → transaction rollback thì email vẫn đi. Nội dung email tiếng Anh, text thô.

**Các bước:**
- [x] Tạo `BE/config/AsyncConfig.java`: `@EnableAsync` + `ThreadPoolTaskExecutor` (core 2, max 5, queue 100, tên thread `mail-`).
- [x] Chuyển gửi email sang **domain event**: publish `RegistrationApprovedEvent`... → `@TransactionalEventListener(phase = AFTER_COMMIT)` + `@Async`.
- [x] Template HTML tiếng Việt (Thymeleaf hoặc chuỗi template đơn giản): OTP, duyệt/từ chối đăng ký, nhận xét báo cáo, chấm điểm, nhắc nhở, reset mật khẩu.
- [x] Thay `System.out/err` bằng SLF4J logger.
- [x] Retry 2 lần khi lỗi SMTP tạm thời (Spring Retry — tùy chọn).
- [x] Tắt gửi email thật trong test (mock `JavaMailSender`).

**✅ Nghiệm thu:** Đăng nhập ADMIN trả response < 500ms; email tiếng Việt có định dạng.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `f812ea1`

---

### ✅ P2-07 — Sửa scheduler nhắc nhở + nhắc hạn milestone

**Mức độ:** 🟡 Trung bình
**Vấn đề:** `BE/scheduler/ReminderScheduler.java:40` — `regRepo.findAll()` rồi truy vấn từng đăng ký (N+1); **gửi lặp lại mỗi ngày** cho cùng một SV; không lọc workspace đang `IN_PROGRESS`; múi giờ phụ thuộc server. Tài liệu hứa "nhắc khi sắp đến hạn milestone" nhưng chưa có.

**Các bước:**
- [x] Viết query JPQL: các đăng ký `approved=true`, workspace `IN_PROGRESS`, báo cáo gần nhất > 7 ngày hoặc chưa có.
- [x] Chống trùng: bỏ qua nếu đã có notification `type=REMINDER, refType=TOPIC_REGISTRATION, refId=regId` trong 7 ngày gần nhất.
- [x] `@Scheduled(cron = "0 0 9 * * *", zone = "Asia/Ho_Chi_Minh")`.
- [x] Job mới: nhắc milestone còn **2 ngày** và **ngày cuối** tới hạn → gửi cho SV của đề tài (chống trùng theo `refType=MILESTONE`).
- [x] Tùy chọn: gửi kèm email (dùng P2-06).
- [x] Unit test logic chọn đối tượng nhắc.

**✅ Nghiệm thu:** Chạy job 2 lần liên tiếp → mỗi SV chỉ nhận 1 thông báo.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `1668ce9`

---

### ✅ P2-08 — Kiểm tra trùng lặp hỗ trợ tiếng Việt

**Mức độ:** 🟢 Thấp
**Vấn đề:** `BE/service/SimilarityService.java:30` dùng regex `[^a-z0-9\s]` → xóa mọi ký tự có dấu → "Xây dựng hệ thống" thành "x y d ng h th ng" → kết quả vô nghĩa. Chỉ so với báo cáo cũ **của chính SV đó**; kết quả chỉ ghi audit log, GV không thấy.

**Các bước:**
- [x] Đổi regex thành `[^\p{L}\p{N}\s]` (giữ chữ Unicode) + chuẩn hóa `Normalizer.Form.NFC`.
- [x] Bỏ stopword tiếng Việt phổ biến (và, của, là, các, những…) — danh sách ngắn.
- [x] Mở rộng phạm vi so sánh: báo cáo của **SV khác trong cùng workspace**.
- [x] Thêm cột `similarity_score` + `similar_to_report_id` vào `progress_report`.
- [x] Frontend (trang GV): badge cảnh báo "Trùng lặp 85% với báo cáo #…".
- [x] Unit test với văn bản tiếng Việt.

**✅ Nghiệm thu:** 2 báo cáo tiếng Việt gần giống → điểm ≥ 0,8 và GV thấy cảnh báo.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `5cc8832`

---

### ✅ P2-09 — Ràng buộc nghiệp vụ (điểm, trạng thái, ngày tháng)

**Mức độ:** 🟡 Trung bình

| # | Vấn đề | Vị trí | Sửa |
|---|---|---|---|
| 1 | Điểm không giới hạn, `body.get("score")` null → NPE 500 | `TopicRegistrationService.grade` | 0 ≤ score ≤ 10, bước 0,25/0,5; thiếu → 400 |
| 2 | `updateTopic` cho phép ghi đè `status` tùy ý | `TopicService.updateTopic:83` | Bỏ — chỉ đổi qua open/close |
| 3 | `capacity` âm/0 | `TopicService` | 1 ≤ capacity ≤ 10 |
| 4 | `RuntimeException("Topic not found")` → 500 | `TopicRegistrationService` (nhiều chỗ) | `ResponseStatusException(404)` |
| 5 | `cancel` ném `RuntimeException` | như trên | 400 với thông báo rõ |
| 6 | Deadline sai định dạng bị **bỏ qua im lặng** | `ProgressController` | Trả 400 |
| 7 | Milestone: deadline < startDate, ngoài khoảng workspace | `MilestoneController` | Validate |
| 8 | Workspace: `endAt < startAt` | `WorkspaceService` | Validate |
| 9 | `Long.valueOf(body.get("recipientId"))` null → 500 | `MessageController`, `DiscussionController`… | 400 |
| 10 | Nội dung tin nhắn/bài thảo luận rỗng hoặc quá dài | Message, Discussion | 1–5000 ký tự |
| 11 | Chấm điểm khi workspace `CLOSED` vẫn được phép | `grade()` | **D-08:** chỉ chấm khi `IN_PROGRESS`; khi `CLOSED` → điểm bị khóa, chấm lại qua quy trình ở **P2-13** |
| 12 | Tạo user: email không đúng định dạng | `UserController.create` | Validate email |

**Các bước:**
- [x] Sửa lần lượt 12 mục (tick trong bảng khi xong): 1 ✅ 2 ✅ 3 ✅ 4 ✅ 5 ✅ 6 ✅ 7 ✅ 8 ✅ 9 ✅ 10 ✅ 11 ✅ (cùng P2-13) 12 ✅
- [x] Mỗi mục có unit test.
- [x] Frontend: validate tương ứng ở form (min/max, required) để báo lỗi sớm.

> Ghi chú: P3-02 sẽ chuẩn hóa bằng Bean Validation; ở đây sửa **logic** trước để người dùng không gặp lỗi 500.

**✅ Nghiệm thu:** Không còn lỗi 500 do dữ liệu đầu vào ở các endpoint trên.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `7ef3e3f`

---

### ✅ P2-10 — Route cho RoleManagementPage + chặn xóa role đang dùng

**Mức độ:** 🟢 Thấp
**Vấn đề:** `FE/pages/RoleManagementPage.jsx` (314 dòng) được import trong `App.jsx` nhưng **không có route** → không truy cập được. `RoleService.deleteRole` không kiểm tra user đang dùng role → lỗi khóa ngoại 500; có thể xóa cả role hệ thống.

**Các bước:**
- [x] Thêm route `/admin/roles` (`RequireRole role="ADMIN"`) + mục menu sidebar cho ADMIN.
- [x] Hiển thị `loading`/`error` state (đang bị lint báo không dùng).
- [x] `deleteRole`: chặn xóa 4 role hệ thống (`ADMIN`, `DEPARTMENT_ADMIN`, `LECTURER`, `STUDENT`); chặn xóa nếu `userRepo.existsByRole_Id(id)` → 400 kèm số user.
- [x] Test cho `deleteRole`.

**✅ Nghiệm thu:** Admin vào được trang quản lý vai trò; xóa role đang dùng → thông báo rõ ràng.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `5936d04`, `78dad5e`

---

### ✅ P2-11 — Xóa tính năng ProjectPermission

**Mức độ:** 🟢 Thấp
**Vấn đề:** Entity `ProjectPermission` + API `/api/permissions` cho phép cấu hình quyền theo công cụ (MILESTONE, SUBMISSION, DISCUSSION…) **nhưng không nơi nào trong code áp dụng** các quyền này, và frontend không có giao diện. Đây là tính năng "treo".

**✅ Quyết định D-07:** Xóa (hiện chưa có nhu cầu rõ ràng). Nếu sau này có nhu cầu, thiết kế lại từ đầu dựa trên `TopicAccessService` (P1-05).

**Các bước:**
- [x] Xác nhận frontend không gọi `/api/permissions` (đã kiểm tra: không có).
- [x] Kiểm tra DB dev: bảng `project_permissions` có dữ liệu không → nếu có, export lưu lại trước khi xóa.
- [x] Xóa `BE/entity/ProjectPermission.java`, `BE/repository/ProjectPermissionRepository.java`, `BE/controller/ProjectPermissionController.java`.
- [x] Xóa bảng: trước P3-01 thì `DROP TABLE project_permissions` thủ công trên DB dev (vì `ddl-auto=update` không tự xóa bảng); sau P3-01 thì viết migration `DROP TABLE IF EXISTS project_permissions`.
- [x] Cập nhật tài liệu API/Swagger, xóa khỏi `TECHNICAL_REPORT.md` nếu có nhắc.
- [x] Build + test pass.

**✅ Nghiệm thu:** Không còn class/bảng `ProjectPermission`; `/api/permissions` → 404.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `16aa680`

---

### ✅ P2-12 — Kiểm thử hồi quy nghiệp vụ toàn luồng

**Mức độ:** 🔴 Bắt buộc

**Các bước:**
- [x] Viết test tích hợp `BE-TEST/flow/FullLifecycleIT.java` đi hết vòng đời: tạo workspace → OPEN_TOPIC → GV tạo đề tài → gán lớp → OPEN_REGISTRATION → 2 SV đăng ký → GV duyệt → LOCK → IN_PROGRESS → SV nộp báo cáo → GV nhận xét → GV chấm điểm → CLOSED.
- [x] Chạy lại toàn bộ bảng smoke test P0-05 → cột "Thực tế" phải khớp "Kỳ vọng" 21/21 (bản tự động 29 kịch bản: OK=17 · FIXED=12 · BUG=0 · FAIL=0).
- ⏭️ Ghi video demo ngắn (tùy chọn — chưa làm; ảnh chụp giao diện thay thế ở `scripts/ui-check-gd2.mjs`).

**✅ Nghiệm thu:** Test vòng đời pass; smoke test 21/21.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `ea56b02` · Kết quả smoke test: `21/21` (29/29 kịch bản, 0 BUG, 0 FAIL)

> 📌 Nên làm P2-13 **trước** P2-12 để test vòng đời bao gồm cả khóa điểm và chấm lại.

---

### ✅ P2-13 — Khóa điểm & quy trình chấm lại

**Mức độ:** 🟠 Cao
**Căn cứ:** Quyết định **D-08** — khi workspace `CLOSED` thì **khóa điểm**; nhưng vẫn **có thể chấm lại/chỉnh sửa** khi nghiệp vụ yêu cầu, thông qua quy trình có kiểm soát.
**Hiện trạng:** `TopicRegistrationService.grade()` cho chấm/sửa điểm tự do cả ở `IN_PROGRESS` lẫn `CLOSED`, không lưu lịch sử thay đổi điểm (chỉ có audit log dạng chữ).

**Quy tắc nghiệp vụ:**

| Trạng thái workspace | Giảng viên chấm/sửa điểm | Ghi chú |
|---|---|---|
| `DRAFT` → `LOCK_REGISTRATION` | ❌ | Chưa đến giai đoạn chấm |
| `IN_PROGRESS` | ✅ Tự do (đề tài mình hướng dẫn) | Mọi lần sửa đều lưu lịch sử |
| `CLOSED` | 🔒 **Khóa** | Chỉ sửa được khi có **yêu cầu chấm lại đã được duyệt** và còn hạn |

**Luồng chấm lại:**
```
[GV] Gửi yêu cầu chấm lại cho 1 SV (bắt buộc nêu lý do)
        │  → thông báo cho DeptAdmin của khoa
        ▼
[DeptAdmin / Admin] Duyệt hoặc Từ chối (kèm ghi chú)
        │  Duyệt → mở khóa điểm của SV đó trong N giờ (mặc định 72h)
        ▼
[GV] Sửa điểm/nhận xét (bắt buộc nêu lý do chỉnh sửa)
        │  → yêu cầu chuyển USED, điểm tự khóa lại
        │  → SV nhận thông báo "Điểm đã được cập nhật"
        ▼
Hết N giờ mà GV không sửa → yêu cầu chuyển EXPIRED, điểm vẫn khóa
```
> **Tùy chọn mở rộng (làm sau nếu nghiệp vụ cần):** SV gửi **đơn phúc khảo** → GV/DeptAdmin xem xét → nếu chấp nhận thì tạo yêu cầu chấm lại như trên.

**Thiết kế dữ liệu (migration mới):**
```
grade_revision_requests(
  id, registration_id FK, requested_by FK users, reason TEXT NOT NULL,
  status ENUM(PENDING, APPROVED, REJECTED, USED, EXPIRED),
  reviewed_by FK users NULL, reviewed_at, review_note,
  unlock_until DATETIME NULL, created_at)

grade_history(
  id, registration_id FK, old_score, new_score, old_feedback, new_feedback,
  changed_by FK users, reason TEXT, revision_request_id FK NULL, changed_at)
```

**API mới:**

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/registration/{regId}/grade-revisions` | LECTURER (Own) | Gửi yêu cầu; chỉ khi workspace `CLOSED`, SV đã có điểm, không có yêu cầu PENDING khác |
| GET | `/api/grade-revisions?status=PENDING` | DEPT_ADMIN (Dept), ADMIN | Danh sách yêu cầu, phân trang |
| POST | `/api/grade-revisions/{id}/approve` | DEPT_ADMIN (Dept), ADMIN | Body: `{note, unlockHours}` (mặc định 72, tối đa 168) |
| POST | `/api/grade-revisions/{id}/reject` | DEPT_ADMIN (Dept), ADMIN | Body: `{note}` bắt buộc |
| GET | `/api/registration/{regId}/grade-history` | LECTURER (Own), DEPT_ADMIN (Dept), ADMIN | Lịch sử thay đổi điểm |
| POST | `/api/registration/grade/{regId}` (sửa) | LECTURER (Own) | Thêm trường `reason` (bắt buộc khi sửa điểm đã có) |

**Các bước:**

*Backend:*
- [x] Entity + repository `GradeRevisionRequest`, `GradeHistory` + migration (hoặc tạo bằng `ddl-auto` nếu làm trước P3-01, rồi đưa vào migration ở P3-01).
- [x] `GradeService` (tách khỏi `TopicRegistrationService`): hàm `canEditGrade(registration)` theo bảng quy tắc trên.
- [x] Sửa `grade()`:
  - `IN_PROGRESS` → cho phép; nếu đã có điểm thì bắt buộc `reason`.
  - `CLOSED` → chỉ cho phép khi có yêu cầu `APPROVED` và `now < unlock_until`; sau khi lưu → đặt yêu cầu thành `USED`.
  - Mọi lần lưu → ghi `grade_history`.
- [x] Không cho duyệt yêu cầu của chính mình (người duyệt ≠ người gửi — trường hợp Admin kiêm GV).
- [x] Job định kỳ (mỗi giờ): chuyển yêu cầu `APPROVED` quá `unlock_until` sang `EXPIRED`.
- [x] Thông báo + email: DeptAdmin nhận yêu cầu mới; GV nhận kết quả duyệt/từ chối; SV nhận thông báo khi điểm thay đổi (hiển thị điểm cũ → mới).
- [x] Audit log: `GRADE_REVISION_REQUESTED`, `GRADE_REVISION_APPROVED`, `GRADE_REVISION_REJECTED`, `GRADE_CHANGED`.
- [x] Xuất Excel (`ExportController`): thêm cột "Đã chấm lại (số lần)".

*Frontend:*
- [x] `LecturerRegistrationPage`: điểm của workspace đã đóng hiển thị badge 🔒 "Đã khóa"; nút "Yêu cầu chấm lại" → modal nhập lý do; hiển thị trạng thái yêu cầu (Chờ duyệt / Được mở đến hh:mm dd/MM / Bị từ chối + ghi chú).
- [x] Khi đang được mở khóa: cho sửa điểm, bắt buộc ô "Lý do chỉnh sửa".
- [x] `DepartmentAdminPage`: tab mới "Yêu cầu chấm lại" (danh sách chờ duyệt, xem lịch sử điểm, Duyệt/Từ chối).
- [x] Modal "Lịch sử điểm" (bảng: thời gian, người sửa, điểm cũ → mới, lý do).
- [x] `StudentMyRegistrationsPage`: hiển thị ghi chú "Điểm đã được cập nhật ngày …" nếu có thay đổi.

*Test:*
- [x] Chấm khi `IN_PROGRESS` → OK + có bản ghi lịch sử.
- [x] Chấm khi `CLOSED` không có yêu cầu → 400/403 "Điểm đã bị khóa".
- [x] Gửi yêu cầu → DeptAdmin khoa khác duyệt → 403.
- [x] Duyệt → sửa trong hạn → OK, yêu cầu thành `USED`, sửa lần 2 → bị khóa.
- [x] Duyệt → quá hạn → `EXPIRED`, sửa → bị khóa.
- [x] Gửi 2 yêu cầu PENDING cùng lúc cho 1 SV → yêu cầu thứ 2 bị từ chối.

**✅ Nghiệm thu:** Không thể sửa điểm ở workspace đã đóng nếu không có yêu cầu được duyệt; mọi thay đổi điểm đều truy vết được (ai, khi nào, lý do, ai duyệt).
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `22/10/2026` · Commit: `d2c279b`

---

### 🏁 Tiêu chí hoàn thành Giai đoạn 2

- [x] Giảng viên tạo và quản lý đề tài bình thường.
- [x] 403 không còn đăng xuất người dùng.
- [x] Upload/tải file hoạt động qua Docker.
- [x] Nhiều SV/đề tài theo `capacity` đã triển khai (D-01 = B).
- [x] Điểm bị khóa khi workspace đóng; quy trình chấm lại hoạt động, có lịch sử điểm (D-08).
- [x] ProjectPermission đã được xóa (D-07).
- [x] Quên mật khẩu hoạt động.
- [x] Email bất đồng bộ, tiếng Việt.
- [x] Nhắc nhở không trùng lặp; có nhắc hạn milestone.
- [x] Không còn lỗi 500 do dữ liệu đầu vào ở luồng chính.
- [x] Smoke test 21/21 (29/29 kịch bản tự động, 0 BUG), test vòng đời `FullLifecycleIT` pass.
- [ ] Tag `v0.3.0-business` — ⏳ chủ repo merge `develop` → `main` rồi tạo tag.

---

## 7. GIAI ĐOẠN 3 — Củng cố kỹ thuật

**🎯 Mục tiêu:** Mã nguồn dễ bảo trì, dễ mở rộng, có kiểm thử và giám sát — nền móng cho GĐ4.

**📌 Điều kiện bắt đầu:** GĐ2 hoàn thành.
**⏱️ Ước lượng:** 12–15 ngày.
**⚠️ Nguyên tắc:** Refactor **không thay đổi hành vi**. Mỗi task refactor phải có test bao phủ **trước** khi sửa.

**Thứ tự đề xuất:** P3-09 (test nền) → P3-01 → P3-03 → P3-02 → P3-04 → P3-05 → P3-06 → P3-07 → P3-08 → P3-10 → P3-11 → P3-14 → P3-12 → P3-13.

---

### ✅ P3-01 — Flyway migration, bỏ ddl-auto & SchemaFixer

**Vấn đề:** `spring.jpa.hibernate.ddl-auto=update` (`BE-RES/application.properties:6`) — schema thay đổi ngầm, không thể rollback, không có lịch sử. `BE/SchemaFixer.java` chạy `ALTER TABLE` ở **mọi profile** mỗi lần khởi động. `RolePrivilegeInitializer` ghi dữ liệu mỗi lần khởi động.

**Các bước:**
- [x] Thêm `flyway-core` + `flyway-mysql`.
- [x] Xuất schema hiện tại → `BE-RES/db/migration/V1__baseline_schema.sql` (sinh từ schema Hibernate của mã GĐ2 trên DB trống, không lấy DB dev để tránh mang theo cột thừa). V1 viết dạng **chỉ tạo/thêm khi còn thiếu** (`CREATE TABLE IF NOT EXISTS` + bổ sung cột/chỉ mục/khóa ngoại) nên chạy được cả trên DB cũ.
- [x] `spring.flyway.baseline-on-migrate=true`, `baseline-version=0` (khác dự kiến `1`: để V1 vẫn chạy trên DB cũ và bổ sung phần còn thiếu).
- [x] `approved` cho phép NULL gộp vào cuối V1 → đã xóa `SchemaFixer.java`.
- [x] `V2__seed_roles_privileges.sql` (quyền mặc định chỉ cho vai trò mới tạo) → đã xóa `RolePrivilegeInitializer`; `V3__data_fixes_gd2.sql` thay `DataMigrationRunner` (đã xóa).
- [x] Các thay đổi schema từ GĐ1–2 nằm sẵn trong V1 (baseline lấy từ mã hiện tại; phần 2–5 của V1 bổ sung cho DB cũ). Thay đổi schema từ nay: **migration mới V4, V5…**, không sửa V1–V3.
- [x] `ddl-auto=validate` cho mọi profile.
- [x] Test: `FlywayMigrationIT` (DB trống; DB cũ thiếu cột/bảng/khóa; bước dữ liệu không chạy lại) + thử thật DB tạo bởi `v0.1.0-baseline`, `v0.2.0-security` và DB Docker có dữ liệu → schema sau nâng cấp giống hệt DB mới.

**✅ Nghiệm thu:** Không còn `ddl-auto=update`, `SchemaFixer`; `flyway_schema_history` có đủ bản ghi.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `fa28d7f`

---

### ✅ P3-02 — Request DTO + Bean Validation

**Vấn đề:** Hầu hết endpoint nhận `Map<String, String/Object>` → không có kiểu, không validate, dễ NPE, Swagger không mô tả được body. `TopicController` nhận thẳng entity `Topic` (mass assignment).

**Danh sách request DTO cần tạo** (`BE/dto/request/`):

| DTO | Endpoint |
|---|---|
| `RegisterRequest` | `/api/auth/register` (nếu giữ) |
| `OtpVerifyRequest`, `ForgotPasswordRequest`, `ResetPasswordRequest` | `/api/auth/**` |
| `CreateUserRequest`, `UpdateProfileRequest`, `ChangePasswordRequest` | `/api/users/**` |
| `CreateTopicRequest`, `UpdateTopicRequest` | `/api/topics/**` |
| `GradeRequest` | `/api/registration/grade` |
| `CreateProgressRequest`, `UpdateProgressStatusRequest`, `ProgressCommentRequest` | `/api/progress/**` |
| `WorkspaceRequest`, `TransitionRequest` | `/api/workspaces/**` |
| `MilestoneRequest`, `CalendarEventRequest` | `/api/milestones`, `/api/calendar` |
| `SendMessageRequest`, `CreateThreadRequest`, `CreatePostRequest`, `AnnouncementRequest` | chat, thảo luận, thông báo |
| `ClassRequest`, `DepartmentRequest`, `AssignmentRequest`, `WorkspaceClassRequest` | quản trị |

**Các bước:**
- [x] Tạo DTO dạng Java `record` + annotation `@NotBlank`, `@Size`, `@Email`, `@Min/@Max`, `@DecimalMin/@DecimalMax`, `@Future`…
- [x] Controller dùng `@Valid @RequestBody XxxRequest`.
- [x] Thông báo lỗi tiếng Việt qua `ValidationMessages.properties`.
- [x] Thêm `@Schema` (springdoc) cho Swagger.
- [x] Kiểm tra frontend gửi đúng tên trường.

**✅ Nghiệm thu:** `grep "Map<String" BE/controller` = 0 (trừ trường hợp có lý do ghi chú).
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `c60aa1d`

**Kết quả:** 24 record trong `dto/request` (+ `@FieldLabel`, nhóm `OnCreate`), `grep "@RequestBody Map<String" controller` = 0. Swagger: springdoc tự sinh schema từ record và các ràng buộc Bean Validation nên không thêm `@Schema` thủ công. Quy ước chi tiết: `docs/error-codes.md` mục Request DTO.

---

### ✅ P3-03 — Global exception handler + chuẩn hóa lỗi

**Các bước:**
- [x] Tạo `BE/exception/` gồm: `NotFoundException`, `ForbiddenException`, `BusinessException(code, message)`.
- [x] `GlobalExceptionHandler` (`@RestControllerAdvice`) xử lý: exception tự định nghĩa, `ResponseStatusException`, `MethodArgumentNotValidException`, `HttpMessageNotReadableException`, `AccessDeniedException`, `DataIntegrityViolationException`, `Exception` (500 — log đầy đủ, trả message chung).
- [x] Định dạng lỗi thống nhất:
  ```json
  {
    "timestamp": "2026-10-01T09:00:00",
    "status": 400,
    "code": "TOPIC_FULL",
    "message": "Đề tài đã đủ số lượng sinh viên",
    "path": "/api/registration/register",
    "errors": [{"field": "score", "message": "Điểm phải từ 0 đến 10"}]
  }
  ```
- [x] Bảng mã lỗi nghiệp vụ (`docs/error-codes.md`).
- [x] Frontend `api.js`: đọc `message` + `errors[]` → hiển thị lỗi theo từng trường form.
- [x] Việt hóa thông báo lỗi còn tiếng Anh ("Out of scope", "Topic not found"…).

**✅ Nghiệm thu:** Mọi lỗi API cùng một định dạng; không lộ stacktrace.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `601e5ed`

**Kết quả:** thay vì 3 lớp exception riêng, dùng một `ApiException(status, code, message)` với các factory `badRequest/notFound/forbidden/conflict` + hằng số `ErrorCodes`. Lỗi 401/403 ở filter bảo mật và lỗi rơi xuống `/error` cũng dùng chung định dạng; body có thêm `requestId` (P3-08). Test: `ErrorFormatIT`, `GlobalExceptionHandlerTest`.

---

### ✅ P3-04 — Chuyển trạng thái sang Enum

**Vấn đề:** Trạng thái là `String`, hàm `normalizeStatus` (chuyển `"OPEN"` → `"OPEN_TOPIC"`) bị **lặp ở 5 nơi** (`TopicService`, `TopicRegistrationService`, `WorkspaceService`, `ProgressController` ×2).

**Enum cần tạo:**

| Enum | Giá trị |
|---|---|
| `WorkspaceStatus` | DRAFT, OPEN_TOPIC, OPEN_REGISTRATION, LOCK_REGISTRATION, IN_PROGRESS, CLOSED |
| `TopicStatus` | OPEN, FULL, CLOSED, COMPLETED |
| `ProgressStatus` | TODO, IN_PROGRESS, DONE |
| `NotificationType` | INFO, REMINDER, SYSTEM |
| `Severity` | INFO, WARNING, CRITICAL |
| `CalendarEventType` | MEETING, MILESTONE, DEADLINE |
| `RegistrationStatus` (tùy chọn, thay `Boolean approved`) | PENDING, APPROVED, REJECTED, CANCELLED |

**Các bước:**
- [x] Migration dữ liệu: `UPDATE workspaces SET status='OPEN_TOPIC' WHERE status='OPEN'`; `UPDATE topics SET status='FULL' WHERE status='REGISTERED'`.
- [x] `@Enumerated(EnumType.STRING)` trên entity.
- [x] Đưa logic chuyển trạng thái vào enum: `WorkspaceStatus.canTransitionTo(target)`.
- [x] Xóa 5 hàm `normalizeStatus`.
- [x] Frontend: file `FE/constants/status.js` dùng chung nhãn tiếng Việt.

**✅ Nghiệm thu:** Không còn chuỗi trạng thái "cứng" trong service; test chuyển trạng thái pass.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `2f3a721`

**Kết quả:** 8 enum trong `entity/enums` (thêm `GradeState`, `GradeRevisionStatus` của P2-13); `normalizeStatus` = 0. `RegistrationStatus` (tùy chọn) **chưa làm** — vẫn giữ `Boolean approved` (null = chờ duyệt) vì đang dùng trong truy vấn gom nhóm P3-07.

---

### ✅ P3-05 — Tách logic controller → service

**Vấn đề:** Nhiều controller gọi repository trực tiếp và chứa toàn bộ nghiệp vụ, ví dụ `ProgressController` (304 dòng), `UserController` (281 dòng).

| Service mới | Chuyển logic từ | Ghi chú |
|---|---|---|
| `ProgressService` | `ProgressController` | Tạo báo cáo, nhận xét, đổi trạng thái, thông báo |
| `UserService` | `UserController`, `AuthController.register` | |
| `AuthService` | `AuthController` | Login, OTP, reset mật khẩu |
| `MilestoneService` | `MilestoneController` | |
| `MessageService` | `MessageController` | |
| `DiscussionService` | `DiscussionController` | |
| `NotificationService` | `NotificationController`, code tạo notification lặp ở ≥ 4 nơi | Hàm chung `notify(user, title, content, ref, link)` |
| `ExportService` | `ExportController` | |
| `DashboardService` | `DashboardController` | |
| `FileStorageService` | `FileUploadController`, `SecureFileController` | (đã tạo ở P1-07) |

**Các bước:**
- [x] Mỗi service: viết unit test (Mockito) **trước**, sau đó chuyển code.
- [x] Controller chỉ còn: nhận request DTO → gọi service → trả response DTO.
- [x] `@Transactional` đặt ở service (hiện nhiều thao tác ghi nhiều bảng trong controller **không có transaction**).
- [x] Thay FQCN rải rác (`com.doanltmmt.Backend.service.AuditLogService` trong constructor) bằng import thường.
- [x] Thay `SecurityContextHolder...getName()` lặp lại bằng `scope.requireCurrentUser()`.

**✅ Nghiệm thu:** Không controller nào inject `*Repository`; mỗi controller < 120 dòng.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `f48679c`

**Kết quả:** 17 service mới; không controller nào import `*Repository`, controller dài nhất 114 dòng — cả hai điều kiện được `LayeringTest` kiểm tra tự động. Test viết song song với việc chuyển code (IT theo endpoint + unit test Mockito), không hẳn "test trước".

---

### ✅ P3-06 — Phân trang API danh sách

**Endpoint cần phân trang:**

| Endpoint | Sắp xếp mặc định |
|---|---|
| `GET /api/notifications/mine` | createdAt DESC |
| `GET /api/audit/recent` → đổi thành `GET /api/audit` + lọc actor/action/từ ngày–đến ngày | timestamp DESC |
| `GET /api/users`, `/api/users/by-department` + tìm kiếm | id DESC |
| `GET /api/messages/inbox` + `GET /api/messages/conversation/{userId}` | createdAt DESC |
| `GET /api/progress/topic/{id}` | createdAt DESC |
| `GET /api/discuss/threads/{id}/posts` | createdAt ASC |

**Các bước:**
- [x] Tạo `PageResponse<T>(items, page, size, totalElements, totalPages)` — thống nhất với định dạng `TopicService.getAll` đang dùng.
- [x] Giới hạn `size` tối đa 100.
- [x] `/api/notifications/recent`: dùng query `LIMIT` thay vì tải hết rồi `stream().limit()`.
- [x] Frontend: component `Pagination` dùng chung / "Tải thêm" cho thông báo & chat.

**✅ Nghiệm thu:** Không endpoint danh sách nào trả toàn bộ bảng.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `e8804dd`

**Kết quả:** `PageResponse` + `Pages.of` (size kẹp 1..100); `/api/audit` có lọc actor/action/khoảng ngày; chat dùng `GET /api/messages/conversation/{userId}`. Frontend: component `Pagination` (danh bạ), "Tải thêm" cho thông báo, tiến độ và tin nhắn cũ. Test: `PaginationIT`.

---

### ✅ P3-07 — Tối ưu truy vấn & index

**Vấn đề:**
- `TopicService.getAll`: mỗi đề tài chạy **4 truy vấn count** + 1 truy vấn trạng thái SV → trang 6 đề tài = ~31 truy vấn.
- Nhiều quan hệ `@ManyToOne` mặc định EAGER; `User.department`, `User.role` EAGER.

**Các bước:**
- [x] Bật `spring.jpa.properties.hibernate.generate_statistics=true` ở dev để đo trước/sau.
- [x] `getAll`: 1 truy vấn gom nhóm `SELECT topic_id, SUM(approved IS NULL), SUM(approved=1)… GROUP BY topic_id WHERE topic_id IN (:ids)`.
- [x] Đổi `@ManyToOne` sang `LAZY` + `@EntityGraph`/`JOIN FETCH` ở query cần.
- [x] Thêm index (qua Flyway):
  - `topic_registration(student_id, topic_id)`, `topic_registration(topic_id, approved)`
  - `notifications(user_id, read_at)`, `notifications(user_id, created_at)`
  - `progress_report(topic_id, created_at)`, `progress_report(student_id, topic_id)`
  - `messages(sender_id, recipient_id, created_at)`
  - `audit_logs(timestamp)`, `audit_logs(actor)`
- [x] Ghi kết quả đo trước/sau vào bảng dưới.

| Thao tác | Số query trước | Sau | Thời gian trước | Sau |
|---|---|---|---|---|
| Danh sách đề tài (trang mặc định) | 55 | 7 | — | — |
| Thông báo của tôi | 7 | 4 | — | — |
| Tiến độ theo đề tài | 11 | 7 | — | — |
| Đăng ký theo đề tài | 18 | 10 | — | — |
| Đăng ký của tôi | 14 | 8 | — | — |
| Scheduler nhắc nhở (100 đăng ký) | chưa đo | — | — | — |

Số truy vấn đo bằng Hibernate statistics trong `QueryCountIT` (không chạy trong transaction, dữ liệu đã commit — giống request thật khi OSIV tắt); test giữ ngân sách 8/5/8/11/9 truy vấn để chặn N+1 quay lại. Thời gian chưa đo riêng (dữ liệu dev nhỏ, chênh lệch không đáng kể).

**Kết quả / khác dự kiến:** chưa đổi hàng loạt `@ManyToOne` sang `LAZY` (còn 12 quan hệ EAGER) — với OSIV tắt, đổi đồng loạt dễ gây `LazyInitializationException` ở chỗ chưa có test. Thay vào đó: truy vấn gom nhóm `countByTopicIds`/`findStatusesOfStudent`, `@EntityGraph(type = LOAD)` cho các truy vấn danh sách, index V5. Đổi LAZY từng quan hệ có thể làm dần khi có `QueryCountIT` bao phủ.

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `1674ff2`

---

### ✅ P3-08 — Logging chuẩn + Actuator health

**Các bước:**
- [x] Thay toàn bộ `System.out/err` bằng SLF4J (`@Slf4j` của Lombok).
- [x] `logback-spring.xml`: dev dạng text màu; prod dạng **JSON** (logstash-encoder) + file xoay vòng.
- [x] Filter gắn `X-Request-Id` (MDC) cho mỗi request → log dễ truy vết.
- [x] Không log dữ liệu nhạy cảm (mật khẩu, OTP, token).
- [x] Thêm `spring-boot-starter-actuator`: chỉ mở `health`, `info` (prod); `health` kiểm tra DB + mail.
- [x] `docker-compose.yml`: healthcheck backend gọi `/actuator/health`; frontend `depends_on: backend: condition: service_healthy`.

**✅ Nghiệm thu:** `docker compose ps` hiển thị backend `healthy`; log prod là JSON có request id.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `96c8a86`

**Kết quả:** không còn `System.out/err`; dùng structured logging có sẵn của Spring Boot 3.4+ (`logging.structured.format.console=logstash`) thay cho `logback-spring.xml` + logstash-encoder — ít cấu hình hơn, cùng định dạng JSON. `RequestIdFilter` nhận/sinh `X-Request-Id` (nginx chuyển tiếp `$request_id`), có trong log, header phản hồi và body lỗi. Readiness chỉ phụ thuộc DB (mail lỗi không làm backend "unhealthy"). Test: `ObservabilityIT`, `RequestIdPropagationTest`.

---

### ✅ P3-09 — Testcontainers + JaCoCo + test frontend

**Các bước — Backend:**
- [x] Thêm `org.testcontainers:mysql` + `junit-jupiter`; lớp nền `AbstractIntegrationTest` dùng `@ServiceConnection` (Spring Boot 3.1+).
- [x] Chuyển 3 test `@SpringBootTest` hiện có sang Testcontainers → không cần MySQL cài sẵn.
- [x] Thêm plugin **JaCoCo** — báo cáo HTML; ngưỡng tối thiểu: **service ≥ 60%**, toàn bộ ≥ 40% (tăng dần).
- [x] Bổ sung unit test cho service mới (P3-05).

**Các bước — Frontend:**
- [x] Cài **Vitest** + **React Testing Library** + `jsdom`; script `npm test`.
- [x] Test tối thiểu: interceptor `api.js` (401 logout, 403 không logout), `RequireRole`, luồng OTP ở `LoginPage`, `AuthContext`.
- [x] (Tùy chọn) **Playwright** E2E: đăng nhập 4 role + luồng đăng ký–duyệt.

**Chỉ số theo dõi:**

| Chỉ số | Baseline (GĐ0) | Mục tiêu GĐ3 | Thực tế |
|---|---|---|---|
| Số test backend | 19 | ≥ 120 | **325** |
| Coverage service | chưa đo | ≥ 60% | **87,0%** (toàn bộ 87,6%, theo dòng) |
| Số test frontend | 0 | ≥ 20 | **28** |

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `56c53e8`

**Kết quả:** Testcontainers được bật bằng một `EnvironmentPostProcessor` của test khi không có `DB_URL` (thay cho lớp nền `@ServiceConnection`) — chạy được cả với MySQL có sẵn lẫn container. JaCoCo chặn ở **toàn bộ ≥ 75%, service ≥ 80%** (cao hơn mục tiêu). E2E: các kịch bản Playwright trong `scripts/ui-check*.mjs` (chạy tay trên stack Docker, chưa đưa vào CI).

---

### ✅ P3-10 — Nâng cấp CI pipeline

**Các bước:**
- [x] Backend job: bỏ service MySQL (dùng Testcontainers), chạy `./mvnw verify` (test + JaCoCo check), upload báo cáo JaCoCo làm artifact.
- [x] Frontend job: `npm ci` → `npm run lint` → `npm test` → `npm run build`.
- [x] Job `docker-compose-check`: thêm bước `docker compose up -d` + gọi `/actuator/health` để smoke test thật (không chỉ build).
- [x] Chạy CI cho PR vào `develop` và `main`; job bảo mật (CodeQL/Dependency-Check) chạy hàng tuần.
- [x] Badge CI + coverage trên README.
- [x] (Tùy chọn) Build & push image lên GitHub Container Registry khi gắn tag.

**✅ Nghiệm thu:** PR thiếu test/không đạt ngưỡng coverage/lint lỗi → CI đỏ.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `54fdf0f`

**Kết quả:** 3 job — backend `./mvnw verify` (Testcontainers + JaCoCo check, upload báo cáo), frontend `lint (--max-warnings 0) → test → build` trên Node 22, `docker-compose-check` dựng cả stack với `up --wait` rồi gọi health/login/trang chủ qua nginx. CodeQL chạy hằng tuần. Đẩy image lên GHCR (tùy chọn): ⏭️ chưa làm, để P4-09.

---

### ✅ P3-11 — Refactor frontend

**Vấn đề:** Bundle 640KB một khối; trang lớn (`DepartmentAdminPage` 893 dòng, `StudentProgressPage` 672, `AdminPage` 620); `App.jsx` lặp chuỗi class NavLink ~15 lần; còn dependency Bootstrap không dùng; trộn nhiều cách gọi API (một số trang gọi `api` trực tiếp, một số qua `api/*Api.js`); đọc `window.innerWidth` trực tiếp trong render.

**Các bước:**
- [x] `React.lazy` + `Suspense` cho từng route → mục tiêu bundle ban đầu < 250KB.
- [x] Tách `App.jsx` thành `layouts/AppLayout.jsx`, `components/Sidebar.jsx`, `components/NavItem.jsx`; cấu hình menu theo role bằng mảng dữ liệu.
- [x] Tách `DepartmentAdminPage` theo tab: `WorkspaceTab`, `ClassTab`, `AssignmentTab`, `UserTab`.
- [x] Tách `StudentProgressPage`: `KanbanBoard`, `KanbanColumn`, `KanbanCard`, `ProgressForm`.
- [x] Mọi lời gọi API đi qua `FE/api/*Api.js` (dùng lại `announcementApi`, `calendarApi`, `discussApi` đang bị bỏ không).
- [x] Gỡ `bootstrap`, `bootstrap-icons` khỏi `package.json` (đã chuyển sang Tailwind + Material Symbols).
- [x] Hook `useMediaQuery` thay cho `window.innerWidth`.
- [x] (Tùy chọn) Dùng **TanStack Query** để cache/đồng bộ dữ liệu server, giảm code `useEffect` + loading thủ công.
- [x] (Tùy chọn) Chuyển dần sang **TypeScript** (bắt đầu từ `api/`).

**✅ Nghiệm thu:** Không file > 400 dòng; bundle ban đầu < 250KB; giao diện không đổi.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `cf2b1b6`

**Kết quả:** route lazy + WebSocket tải sau; layout/sidebar/menu theo dữ liệu; 8 trang lớn tách thành hook + component (thư mục con trong `pages/`), file lớn nhất **352 dòng**; mọi lời gọi API qua `src/api/*` (thêm `workspaceApi`, `departmentApi`); hook `useLoadEffect` + state suy ra → lint **0 cảnh báo** và CI chặn cảnh báo mới. Bundle ban đầu **737 KB → 340 KB (gzip 188 → 110 KB)** — chưa đạt mốc 250 KB thô: phần còn lại chủ yếu là React + router + axios; mốc gzip vẫn dưới 250 KB. TanStack Query, TypeScript (tùy chọn): ⏭️ chưa làm.

---

### ✅ P3-12 — Thống nhất tên dự án & cấu hình

**Vấn đề:** 3 tên khác nhau: "KTPM" (README, container `ktpm-*`), "DoAn_LTMMT" (pom, tên DB `doan_ltmmt`, package `com.doanltmmt`), "Taskify" (giao diện).

**✅ Quyết định D-06:** Tên chính thức là **Taskify**.

**Các bước:**
- [x] Đổi: `pom.xml` (`artifactId=taskify-backend`, `name=Taskify Backend`, `description`), `frontend/package.json` (`name=taskify-frontend`), container name `ktpm-*` → `taskify-*` (cập nhật lệnh backup ở Phụ lục B), README, tiêu đề mọi tài liệu, `OpenApiConfig` (tiêu đề Swagger).
- [x] Grep toàn repo `KTPM`, `ktpm`, `DoAn_LTMMT` → thay bằng Taskify (trừ các chỗ nêu ở bước dưới).
- [x] **Giữ nguyên** tên DB `doan_ltmmt` và package Java `com.doanltmmt.Backend` (đổi rủi ro cao, lợi ích thấp) — hoặc đổi package trong một PR riêng nếu muốn.
- [x] Đổi thư mục `Backend/` → giữ nguyên (tránh vỡ CI/Docker) hoặc đổi thành `backend/` cho đồng bộ với `frontend/` (PR riêng).

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `e65c87d`

---

### ✅ P3-13 — Viết lại tài liệu

**Các bước:**
- [x] `README.md`: tiếng Việt **có dấu**, badge CI, ảnh chụp màn hình, kiến trúc, cách chạy, tài khoản demo.
- [x] `docs/TECHNICAL_REPORT.md`: cập nhật kiến trúc mới, bảo mật (OTP 2 bước, token version, WS), bỏ mục "chưa có CI".
- [x] `docs/ARCHITECTURE.md`: sơ đồ thành phần, sơ đồ ERD (Mermaid), sơ đồ luồng trạng thái workspace/đề tài.
- [x] `docs/SECURITY.md`: mô hình phân quyền (Phụ lục A), cách báo lỗ hổng.
- [x] `docs/adr/`: ghi lại các quyết định D-01 → D-06 dạng ADR.
- [x] `docs/DEPLOYMENT.md`: chuẩn bị cho P4-09.
- [x] `documentation_vận_hành.md`: đồng bộ với tính năng thực tế — đánh dấu "Học phí" là **"Tạm hoãn — sẽ phát triển sau phiên bản 1.0"** (D-05); cập nhật mục 1 theo luồng kích hoạt tài khoản mới (P1-09); thêm mục quy trình chấm lại (P2-13).
- [x] `CONTRIBUTING.md`: quy trình nhánh/commit (mục 3 của file này).

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: xem Changelog

**Kết quả:** `README.md` viết lại (badge CI/CodeQL/ngưỡng coverage, 3 ảnh chụp ở `docs/images/`, kiến trúc, cách chạy, tài khoản demo); mới: `docs/ARCHITECTURE.md` (sơ đồ thành phần, ERD, vòng đời workspace/đề tài/chấm lại, luồng xác thực — Mermaid), `docs/SECURITY.md`, `docs/adr/0001…0010` (D-01 → D-08 + Flyway, định dạng lỗi), `docs/DEPLOYMENT.md`, `CONTRIBUTING.md`; viết lại `docs/TECHNICAL_REPORT.md`, `Backend/README.md`, `frontend/README.md`, `documentation_vận_hành.md` (luồng kích hoạt, chấm lại, Học phí "Tạm hoãn", bỏ phần tài liệu đào tạo/email liên hệ không có thật). Phát sinh khi viết `DEPLOYMENT.md`: bản cài production mới **không có cách tạo Admin đầu tiên** (seed chỉ chạy ở dev) → thêm `AdminBootstrap` (`APP_BOOTSTRAP_ADMIN_USERNAME/EMAIL`, tài khoản chưa kích hoạt + mã kích hoạt qua email), tính vào phần chuẩn bị của P4-09. `.env.docker.example` sửa `JWT_EXPIRATION` còn 24 giờ → 15 phút, thêm biến refresh token.

---

### ✅ P3-14 — Access token ngắn hạn + Refresh token

**Vấn đề:** JWT sống 24 giờ, lưu trong `localStorage` (dễ bị đánh cắp nếu có lỗ hổng XSS), không có cơ chế làm mới.

**✅ Quyết định D-03 = B.** Ưu tiên nâng lên **P1**. Thiết kế:
- Access token: 15 phút, giữ trong **bộ nhớ** (state), gửi qua header.
- Refresh token: 7 ngày, **cookie `HttpOnly; Secure; SameSite=Strict`**, path `/api/auth/refresh`, lưu hash trong bảng `refresh_tokens(id, user_id, token_hash, expires_at, revoked_at, user_agent)`, **xoay vòng** mỗi lần dùng.
- `POST /api/auth/refresh`, `POST /api/auth/logout` (thu hồi).
- Frontend: interceptor 401 → gọi refresh một lần → thử lại request; refresh lỗi → logout.
- WebSocket: kết nối lại với token mới khi refresh.

**Các bước:**
- [x] Backend: entity/repository `RefreshToken` + migration; lưu **hash SHA-256** của token, không lưu token thô.
- [x] `AuthService`: cấp cặp token sau login (STUDENT) / sau OTP (ADMIN, LECTURER, DEPT_ADMIN) / sau kích hoạt tài khoản.
- [x] `POST /api/auth/refresh`: đọc cookie → kiểm tra hash, hạn, `revoked_at`, `tokenVersion` → cấp access token mới + **xoay vòng** refresh token.
- [x] **Phát hiện dùng lại token:** refresh token đã xoay vòng bị dùng lại → thu hồi toàn bộ refresh token của user (dấu hiệu bị đánh cắp).
- [x] `POST /api/auth/logout`: thu hồi refresh token hiện tại + xóa cookie; `logout-all`: thu hồi tất cả + tăng `tokenVersion`.
- [x] Cookie: `HttpOnly; Secure (prod); SameSite=Strict; Path=/api/auth`. CORS: `allowCredentials(true)` với origin cụ thể.
- [x] Dọn định kỳ refresh token hết hạn/đã thu hồi > 30 ngày.
- [x] Frontend: `AuthContext` giữ access token trong **state/biến module**, không dùng `localStorage` cho token; chỉ lưu thông tin hiển thị không nhạy cảm (tên, role) nếu cần.
- [x] Frontend: khi tải lại trang → gọi `/api/auth/refresh` để lấy access token (hiện màn hình loading ngắn).
- [x] Frontend: interceptor 401 → refresh **một lần** (hàng đợi cho các request đồng thời) → thử lại; refresh lỗi → logout.
- [x] `axios` bật `withCredentials: true` cho các request `/api/auth/*`.
- [x] WebSocket (`FE/ws/stomp.js`): lấy token từ `AuthContext` thay vì `localStorage`; reconnect khi token mới.
- [x] Test: access token hết hạn → tự refresh trong suốt; refresh token dùng lại → toàn bộ phiên bị thu hồi; logout → refresh lỗi 401.

**✅ Nghiệm thu:** Không còn token trong `localStorage`; người dùng không bị đăng xuất khi access token 15 phút hết hạn; đăng xuất thu hồi phiên thật sự.
**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: `f95ef2a` + `7efe182`

**Kết quả:** refresh token 256 bit ngẫu nhiên, lưu hash SHA-256 trong `refresh_tokens` (V6), xoay vòng mỗi lần dùng; dùng lại token đã xoay → thu hồi mọi phiên + tăng `tokenVersion` (có 30 giây ân hạn cho hai tab làm mới cùng lúc). Cookie `taskify_refresh` kiểm tra thêm header `Origin`. Đổi mật khẩu giữ phiên hiện tại, kết thúc các phiên khác. Frontend đồng bộ đăng xuất giữa các tab; WebSocket lấy token mới nhất khi kết nối lại. Test: `RefreshTokenIT`, `session.test.js`, `AuthContext.test.jsx`.

---

### 🏁 Tiêu chí hoàn thành Giai đoạn 3

- [x] Schema quản lý bằng Flyway; `ddl-auto=validate`. (V1–V6)
- [x] Request/Response đều là DTO có validation; lỗi cùng một định dạng.
- [x] Trạng thái dùng enum; controller mỏng, logic ở service. (`LayeringTest`)
- [x] API danh sách có phân trang; đã có index. (V5, `QueryCountIT`)
- [x] Log JSON + health check.
- [x] ≥ 120 test backend, coverage service ≥ 60%, ≥ 20 test frontend; CI đầy đủ. (325 test, service 87,0%, 28 test frontend)
- [ ] Bundle < 250KB, không file frontend > 400 dòng. — **Một phần:** file lớn nhất 352 dòng ✅; bundle ban đầu 340 KB thô / **110 KB gzip** (chưa đạt mốc 250 KB thô, xem P3-11)
- [x] Access token trong bộ nhớ + refresh token cookie HttpOnly; không còn token trong `localStorage` (D-03).
- [x] Toàn repo dùng tên Taskify (D-06). (trừ tên DB, user MySQL và package Java — ADR-0006)
- [x] Tài liệu cập nhật đầy đủ.
- [ ] Tag `v0.4.0-hardening`. — chủ dự án tạo sau khi merge `develop` → `main`
---

## 8. GIAI ĐOẠN 4 — Tính năng mới & triển khai

**🎯 Mục tiêu:** Tăng giá trị sử dụng thực tế và đưa hệ thống lên môi trường production.

**📌 Điều kiện bắt đầu:** GĐ3 hoàn thành (riêng **P4-09 Triển khai** có thể làm ngay sau GĐ2 nếu cần dùng sớm, nhưng nên có P3-01, P3-08).
**⏱️ Ước lượng:** Theo backlog — chọn làm theo thứ tự ưu tiên.

**Backlog đã xếp hạng (giá trị ÷ công sức):**

| Hạng | ID | Tính năng | Giá trị | Công sức | Ghi chú |
|:---:|---|---|:---:|:---:|---|
| 1 | P4-09 | Triển khai production | Rất cao | TB | |
| 2 | P4-03 | Import người dùng/lớp từ Excel | **Rất cao** | TB | Bắt buộc vì đã tắt đăng ký công khai (D-02) |
| 3 | P4-01 | Dashboard thống kê nâng cao | Cao | TB–Cao | |
| 4 | P4-05 | Nộp bài theo milestone + chấm theo mốc | Cao | Cao | Tích hợp khóa điểm của P2-13 |
| 5 | P4-02 | Giao diện Audit Log | TB | Thấp | |
| 6 | P4-11 | Hoàn thiện UI theo mockup + a11y | TB | Cao | |
| 7 | P4-08 | Observability | TB | TB | |
| 8 | P4-06 | Cài đặt thông báo + email digest | Thấp–TB | TB | |
| 9 | P4-10 | Broker realtime ngoài | Thấp (khi chưa scale) | TB | |

**🕒 Lộ trình sau v1.0 (đã xác nhận sẽ phát triển, chưa xếp lịch):**

| Thứ tự | ID | Tính năng | Giá trị | Công sức | Ghi chú |
|:---:|---|---|:---:|:---:|---|
| 1 | P4-04 | Quản lý nhóm (Team) | Cao | Cao | Mở rộng trên nền P2-04 (D-01) |
| 2 | P4-07 | Học phí | Chưa rõ | Chưa rõ | Tạm hoãn (D-05), cần làm rõ yêu cầu trước |

---

### ✅ P4-01 — Dashboard thống kê nâng cao

**Nội dung:**
- **Admin/DeptAdmin:** số đề tài theo trạng thái; tỉ lệ SV đã có đề tài; tỉ lệ hoàn thành; phân bố điểm (histogram); số SV mỗi GV hướng dẫn; **thời gian phản hồi trung bình của GV** (từ lúc SV nộp đến lúc GV nhận xét) — khớp tiêu chí đánh giá ở tài liệu vận hành mục 9.
- **Giảng viên:** đăng ký chờ duyệt; báo cáo chưa nhận xét; SV "im lặng" > 7 ngày; milestone sắp đến hạn.
- **Sinh viên:** tiến độ Kanban (% DONE); milestone sắp tới; điểm.

**Các bước:**
- [x] Backend: truy vấn tổng hợp (GROUP BY) trong `DashboardQueryRepository`, lọc theo khoa/workspace. **Không cache** (mỗi số liệu một câu GROUP BY có index — chưa cần; cache 5 phút sẽ làm số liệu lệch ngay sau thao tác). Lọc theo khoảng thời gian: chưa làm (lọc theo đợt đã bao phần lớn nhu cầu).
- [x] Frontend: bộ lọc khoa (Admin) + đợt. Biểu đồ vẽ bằng HTML/CSS (cột ngang, histogram một màu, nhãn giá trị trực tiếp, tooltip) thay cho Recharts — không thêm ~100 KB thư viện cho vài biểu đồ một chuỗi.
- [x] Xuất báo cáo thống kê ra **Excel** (3 sheet: Tổng quan, Phân bố điểm, Giảng viên). PDF: chưa làm.

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: xem Changelog

**Kết quả:** `GET /api/dashboard/overview` (+ `/export`) cho ADMIN/quản trị khoa: đề tài theo trạng thái, tỉ lệ SV có đề tài được duyệt (theo lớp gán vào đợt khi lọc đợt), đăng ký chờ/duyệt/từ chối, tỉ lệ hoàn thành (đã có điểm/được duyệt), điểm trung bình + histogram 10 khoảng, số SV mỗi GV, **thời gian phản hồi trung bình** (V8: cột `progress_report.commented_at` ghi lần nhận xét đầu; báo cáo cũ không tính). `GET /api/dashboard/lecturer`: đăng ký chờ duyệt, báo cáo chưa nhận xét, SV không nộp > 7 ngày (kèm lần nộp gần nhất), mốc 14 ngày tới — trước đây ô "Sinh viên hướng dẫn" luôn 0. `GET /api/dashboard/student` (mới): đề tài + trạng thái, % báo cáo DONE, mốc sắp tới, điểm — thay khối giả "Tiến độ 0%" và "Gợi ý từ AI". Quản trị khoa trước đây không có số liệu nào trên trang tổng quan. Test: `DashboardIT` (5), `ui-check-gd4.mjs`.

---

### ✅ P4-02 — Giao diện Audit Log cho Admin

- [x] Trang `/admin/audit`: bảng phân trang, lọc theo người thực hiện, hành động, đối tượng, khoảng ngày; xem chi tiết; xuất CSV.
- [x] Bộ lọc nhanh "Thay đổi điểm" (các hành động `GRADE_*` từ P2-13).
- [x] Ghi thêm IP + user-agent vào audit log.
- [x] Chính sách lưu trữ: xóa/lưu trữ log > 12 tháng (job định kỳ) — **trừ** log liên quan điểm số (giữ lâu dài).

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: xem Changelog

**Kết quả:** trang `/admin/audit` (menu Admin *Nhật ký hệ thống*): lọc nhanh theo nhóm (*Thay đổi điểm* = `GRADE_*`, *Đăng nhập & bảo mật*, *Tài khoản & quyền*), người thực hiện, hành động, đối tượng, khoảng ngày; 50 bản ghi/trang; bấm dòng xem chi tiết + trình duyệt; xuất CSV theo đúng bộ lọc (tối đa 10 000 dòng, UTF-8 có BOM, **chặn CSV injection** — ô bắt đầu bằng `= + - @` được thêm `'`). Nhãn tiếng Việt cho 64 mã hành động. Migration **V7**: cột `ip_address`, `user_agent` + index `(action, timestamp)`, `(entity_name, entity_id)`; `AuditLogService` tự lấy IP/user-agent từ request hiện tại. Lưu trữ: job 03:45 hằng ngày xóa bản ghi > `app.audit.retention-months` (12) tháng, **giữ lâu dài** `GRADE_*`. Test: `AuditLogIT` (5), `ui-check-gd4.mjs`.

---

### ✅ P4-03 — Import người dùng/lớp từ Excel

> Vì đăng ký công khai đã bị tắt (D-02 = A), đây là cách chính để đưa **hàng loạt** sinh viên vào hệ thống mỗi học kỳ → ưu tiên hạng 2.

- [x] Mẫu file Excel tải về (MSSV, họ tên, email, lớp / mã GV, học vị, chuyên ngành).
- [x] Quyền: ADMIN (mọi khoa), DEPT_ADMIN (chỉ khoa mình — người dùng import tự gán khoa).
- [x] Upload → **xem trước + báo lỗi từng dòng** (trùng MSSV/email, lớp không tồn tại, email sai định dạng…) → xác nhận import.
- [x] Tùy chọn tự tạo lớp học thuật chưa có.
- [x] Tài khoản tạo ra ở trạng thái **chưa kích hoạt** + gửi email kích hoạt (dùng luồng của P1-09) — khớp quy trình ở tài liệu vận hành mục 1. Gửi email theo lô qua hàng đợi async (P2-06) để không bị Gmail chặn.
- [x] Import chạy trong transaction; báo cáo kết quả (thành công X, lỗi Y) + tải file lỗi.

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: xem Changelog

**Kết quả:** `GET /api/users/import/template?kind=STUDENT|LECTURER` (file mẫu + sheet hướng dẫn), `POST /api/users/import/preview` (báo cáo từng dòng, không ghi), `POST /api/users/import` (kiểm tra lại y hệt rồi tạo **các dòng hợp lệ** trong một transaction, bỏ qua dòng lỗi). Tiêu đề cột so khớp không dấu, không phân biệt thứ tự; tối đa 5 MB / 2000 dòng. Tài khoản chưa kích hoạt, dùng chung một hash mật khẩu ngẫu nhiên (BCrypt từng dòng quá chậm), mã kích hoạt gửi sau commit. Hàng đợi mail nâng từ 100 lên 5000 việc + `CallerRunsPolicy` (trước đây import > 100 người sẽ **mất email**), giãn nhịp `app.mail.min-interval-ms` (200 ms). "Tải file lỗi" là CSV tạo ở trình duyệt. Giao diện: tab *Nhập từ Excel* ở trang Admin và Quản trị khoa. Test: `UserImportIT` (8), `MailDispatcherPacingTest`, `errorsCsv.test.js`, `ui-check-gd4.mjs`.

---

### 🕒 P4-04 — Quản lý nhóm (Team) — PHÁT TRIỂN SAU v1.0

> **Trạng thái:** Để dành. v1.0 dùng mô hình B (nhiều SV độc lập theo `capacity` — D-01). Team sẽ được phát triển **mở rộng trên nền đó** sau khi phát hành v1.0.

**Điều kiện bắt đầu:** v1.0 đã phát hành; P2-04, P2-13, P3-01 (Flyway) hoàn thành.

**Thiết kế định hướng (mở rộng, không phá vỡ mô hình B):**
```
teams(id, topic_id FK, name, leader_student_id FK, created_at)
topic_registration  + team_id NULL FK   ← bản ghi vẫn theo từng SV như v1.0
team_invitations(id, team_id, student_id, status PENDING/ACCEPTED/DECLINED, created_at)
```

**Phạm vi dự kiến:**
- [ ] Bật/tắt chế độ nhóm theo **workspace** (`workspace.team_mode = INDIVIDUAL | TEAM`) — workspace cũ giữ `INDIVIDUAL`, không ảnh hưởng.
- [ ] SV trưởng nhóm tạo nhóm, mời thành viên (cùng lớp đã gán vào workspace); thành viên chấp nhận/từ chối.
- [ ] Trưởng nhóm đăng ký đề tài thay cả nhóm → tạo `TopicRegistration` cho từng thành viên với cùng `team_id`; `capacity` tính theo số SV.
- [ ] GV duyệt/từ chối **cả nhóm** một lần.
- [ ] Kanban chung của nhóm; giao việc cho thành viên (`progress_report.assignee_id`).
- [ ] Điểm nhóm + điều chỉnh cá nhân (±) theo mức đóng góp; vẫn tuân theo khóa điểm/chấm lại của P2-13.
- [ ] Kênh chat/thảo luận riêng của nhóm.
- [ ] Migration dữ liệu: không cần (registration cũ có `team_id = NULL`).

**Theo dõi:** Trạng thái: 🕒 Để dành sau v1.0 (D-01)

---

### ✅ P4-05 — Nộp bài theo milestone + chấm theo mốc

- [x] Mỗi milestone có yêu cầu nộp (mô tả, hạn chót, **trọng số %**). Loại file: dùng chung danh sách 13 loại của hệ thống (không cấu hình riêng từng mốc).
- [x] SV nộp bài cho từng milestone; trạng thái đúng hạn/trễ hạn.
- [x] GV chấm từng mốc → điểm tổng kết = tổng có trọng số (có thể chỉnh tay).
- [x] Lịch học thuật hiển thị milestone tự động (hợp nhất `CalendarEvent` và `Milestone`).

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: xem Changelog

**Kết quả:** V9 (`milestones.weight`, bảng `milestone_grades`, unique (mốc, SV)). `GET /api/milestones/board?topicId=`: lưới SV × mốc — đã nộp chưa, **đúng hạn / trễ** (theo lần nộp đầu so với hạn chót), điểm + nhận xét, điểm đề xuất = Σ điểm × trọng số / Σ trọng số các mốc đã chấm (cờ `complete`); sinh viên chỉ thấy dòng của mình. `PUT /api/milestones/{id}/grades/{studentId}`: chỉ người quản lý đề tài, chỉ khi đợt `IN_PROGRESS` (`WORKSPACE_PHASE`), SV phải được duyệt; ghi `GRADE_MILESTONE` (giữ lâu dài theo P4-02) và báo SV. Điểm tổng kết **không tự ghi đè** — giảng viên vẫn nhập ở trang Duyệt đăng ký (theo khóa điểm/chấm lại P2-13). Xóa mốc đã có bài nộp: trước đây 500 (khóa ngoại) → nay 400 có hướng dẫn. `GET /api/calendar` gộp các mốc (type `MILESTONE`, có `milestoneId`). Giao diện: khối *Mốc tiến độ & chấm điểm* trong Không gian làm việc — giảng viên thêm/sửa/xóa mốc (trước đây **không có giao diện tạo mốc**) và chấm trực tiếp trên lưới; sinh viên xem mốc, trạng thái, điểm, nhận xét và nút *Nộp bài*. Test: `MilestoneGradeIT` (5), `milestoneUtils.test.js`, `ui-check-gd4.mjs`.

---

### ✅ P4-06 — Cài đặt thông báo cá nhân + email digest

- [x] Người dùng chọn loại thông báo nhận qua email / chỉ trong app.
- [x] Email tổng hợp hằng ngày thay vì từng email lẻ.

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: xem Changelog

**Kết quả:** V10 (`notification_settings`, `email_digest_items`). 4 nhóm email bật/tắt riêng (kết quả đăng ký, tiến độ & nhận xét, điểm & chấm lại, nhắc hạn) + chế độ **gửi ngay / tổng hợp 07:30 mỗi sáng**; email bảo mật (OTP, kích hoạt, đặt lại mật khẩu) luôn gửi ngay, thông báo trong app không đổi. `NotificationMailer` thay cho các lời gọi `EmailService` trực tiếp ở 4 service. API `GET/PUT /api/notification-settings`; tab *Thông báo* trong Hồ sơ. Test: `NotificationSettingsIT` (5), `ui-check-gd4.mjs`.

---

### 🕒 P4-07 — Học phí — TẠM HOÃN, PHÁT TRIỂN SAU v1.0

> **Trạng thái:** Tạm hoãn theo D-05, **sẽ phát triển tiếp sau v1.0**. Trong thời gian hoãn, tài liệu vận hành ghi rõ "Tạm hoãn — sẽ phát triển sau phiên bản 1.0" (P3-13).

**Việc cần làm khi mở lại:**
- [ ] Làm rõ yêu cầu: chỉ **theo dõi trạng thái** đóng lệ phí thực tập/đồ án, hay **tích hợp thanh toán** trực tuyến (VNPay/MoMo)?
- [ ] Ai cập nhật trạng thái (phòng tài vụ, Admin khoa, import từ file)?
- [ ] Có **chặn đăng ký đề tài / nộp báo cáo** khi chưa đóng phí không?
- [ ] Viết ADR + ước lượng, rồi tách thành các task con.

**Thiết kế sơ bộ (nếu chỉ theo dõi trạng thái):** `fees(id, workspace_id, student_id, amount, status UNPAID/PAID/EXEMPT, paid_at, note, updated_by)` + import Excel (dùng lại P4-03) + bộ lọc "chưa đóng phí" ở trang DeptAdmin.

**Theo dõi:** Trạng thái: 🕒 Tạm hoãn sau v1.0 (D-05)

---

### ✅ P4-08 — Observability

- [x] Micrometer + endpoint `/actuator/prometheus` — bảo vệ bằng header `X-Metrics-Token` (= `METRICS_TOKEN`, không đặt = tắt) thay cho basic auth; nginx không chuyển tiếp `/actuator`.
- [x] Prometheus + Grafana (docker-compose profile `monitoring`): dashboard JVM, HTTP latency, lỗi 5xx, số kết nối WebSocket, số email gửi lỗi, CSDL, Hikari.
- [x] Cảnh báo (luật Prometheus): tỉ lệ 5xx > 1%, DB down, backend down, email lỗi, p95 chậm. Gửi cảnh báo ra ngoài (Alertmanager): chưa cấu hình.
- [ ] (Tùy chọn) Sentry cho frontend + backend — ⏭️ chưa làm (cần tài khoản dịch vụ ngoài).

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `23/10/2026` · Commit: xem Changelog

**Kết quả:** đã chạy thật: Prometheus thấy target `taskify-backend` *up*, `taskify_db_up = 1`, 5 luật cảnh báo nạp *ok*; Grafana tự nạp datasource + dashboard *Taskify — Tổng quan vận hành*. Số liệu riêng: `taskify_db_up`, `taskify_websocket_sessions`, `taskify_mail_sent_total{result}`; histogram độ trễ HTTP + SLO 100 ms/300 ms/1 s/3 s. Test: `MetricsEndpointIT` (2).

---

### ⬜ P4-09 — Triển khai production

**Các bước:**
- [ ] Chọn hạ tầng: VPS (ví dụ 2 vCPU/4GB RAM) hoặc máy chủ trường.
- [ ] Reverse proxy **Caddy** hoặc Traefik + HTTPS tự động (Let's Encrypt); chỉ mở cổng 80/443.
- [ ] `docker-compose.prod.yml`: không public cổng MySQL; giới hạn tài nguyên; `restart: always`.
- [ ] Secret quản lý bằng file `.env` quyền 600 (hoặc Docker secrets).
- [ ] **Sao lưu:** cron `mysqldump` hằng ngày + volume `uploads` → lưu ra ngoài máy chủ; giữ 7 bản ngày + 4 bản tuần; **diễn tập khôi phục** 1 lần.
- [ ] Môi trường **staging** tách biệt để thử trước khi lên prod.
- [ ] Quy trình release: tag → CI build image → deploy staging → kiểm tra → deploy prod; kế hoạch rollback (giữ image phiên bản trước).
- [ ] Email: dùng tên miền riêng + SPF/DKIM (tránh vào spam) hoặc dịch vụ gửi mail (Brevo/SendGrid).
- [ ] Checklist trước khi go-live: đổi toàn bộ mật khẩu demo, tắt seed, tắt Swagger, kiểm tra header bảo mật, test backup/restore.

**Đã chuẩn bị ở GĐ3 (P3-13, chưa tính là xong P4-09):** hướng dẫn `docs/DEPLOYMENT.md` (biến môi trường prod, Caddy HTTPS, chỉ mở cổng 127.0.0.1 cho MySQL/backend, lệnh sao lưu/khôi phục, nâng cấp/quay lui, checklist go-live); `AdminBootstrap` tạo tài khoản Admin đầu tiên cho bản cài mới (trước đó prod không có cách nào tạo Admin vì seed chỉ chạy ở dev). Còn lại: chọn hạ tầng, `docker-compose.prod.yml`, cron sao lưu + diễn tập khôi phục, staging, CI build image, SPF/DKIM — cần máy chủ/tên miền thật.

**Theo dõi:** Trạng thái: ⬜ · URL production: `____`

---

### ✅ P4-10 — Mở rộng realtime (broker ngoài)

- [x] Khi chạy > 1 instance backend: `enableSimpleBroker` → `enableStompBrokerRelay` (RabbitMQ STOMP plugin), bật bằng `APP_REALTIME_RELAY_ENABLED`; mặc định vẫn broker trong bộ nhớ. Đích STOMP đổi sang dạng chấm (`/topic/progress.{id}`) vì RabbitMQ không nhận `/` sau tiền tố.
- [x] Kênh riêng `/topic/notifications.{userId}`, `/topic/messages.{userId}` (chỉ chủ kênh được đăng ký) thay `/user/queue/*` — **phát hiện khi thử thật**: với `/user/...`, instance A chỉ biết phiên ở B qua bản đồng bộ 10 giây/lần nên thông báo bị mất khi người dùng vừa tải lại trang (tái hiện được sau khi khởi động lại RabbitMQ).
- [x] Scheduler chạy 1 instance duy nhất: **ShedLock** 6.10 (bảng `shedlock`, V11, giờ của CSDL); job dọn dẹp gom vào `MaintenanceScheduler`; test bắt buộc mọi `@Scheduled` có khóa (trừ dọn bộ đếm trong RAM).
- [x] Rate limit dùng chung: **bảng `rate_limit_windows` (V11) thay cho Redis** — chỉ endpoint xác thực dùng bộ đếm, một câu upsert nguyên tử là đủ, không thêm hệ thống phải vận hành (`APP_RATE_LIMIT_STORE=jdbc`). Khóa tài khoản do nhập sai vốn đã lưu ở CSDL (P1-10).
- [x] `docker-compose.scale.yml`: RabbitMQ + `backend-2` cùng tên mạng `backend` (nginx chia tải); Prometheus tìm instance qua DNS; health `realtimeBroker`, số liệu `taskify_realtime_broker_up`, cảnh báo `TaskifyRealtimeBrokerDown`. Quyết định: [ADR-0011](../docs/adr/0011-chay-nhieu-instance.md).

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `24/10/2026` · Commit: xem Changelog

**Kết quả (2 instance thật trên Docker):** WebSocket nối vào `backend-2`, thao tác gọi vào `backend` → thông báo tới đúng người (ws-check 12/12, lặp 3 lần sau khi khởi động lại RabbitMQ); đăng nhập sai luân phiên 2 instance bị chặn ở lần thứ 121 (ngưỡng 120 — mỗi instance xử lý 60); smoke + ui-check/gd2/gd3/gd4 đạt qua nginx chia tải (586 / 445 request); mất RabbitMQ thì readiness vẫn UP, đăng nhập vẫn 200, relay tự nối lại. Test: `RealtimeRelayIT` (2 instance + RabbitMQ trong Testcontainers, hai tab của cùng người dùng ở hai instance), `SchedulerLockIT`, `JdbcRateLimitStoreIT` (40 lượt đồng thời → đúng 10 lượt được phép).

---

### ✅ P4-11 — Hoàn thiện UI theo mockup `docs/design/stitch/` + accessibility

- [x] Đối chiếu 13 màn hình mockup trong `docs/design/stitch/` với giao diện hiện tại → bảng chênh lệch bên dưới.
- [x] Hoàn thiện màn hình còn thiếu: **Lịch học thuật** (`/calendar`), **Kênh thảo luận nhóm** (`/discussion`), **Chi tiết đề tài** (`/topics/:id`, API mới `GET /api/topics/{id}`).
- [x] Responsive mobile: lịch tự chuyển dạng danh sách dưới 768 px, không cuộn ngang; mọi bảng nằm trong khung cuộn ngang (sidebar thu gọn có sẵn từ P3-11). Bảng → thẻ: chưa đổi (bảng cuộn ngang đọc được trên điện thoại).
- [x] Accessibility (WCAG 2.1 AA) — kiểm bằng **axe-core** trên 21 trang × 4 vai trò, **cả chế độ sáng và tối: 0 vi phạm** (`scripts/a11y-check.mjs`). Trước khi sửa: sáng 70 vi phạm (tương phản 57, `<select>` không nhãn 11, ô nhập không nhãn 2), tối 249.
- [x] Trạng thái rỗng/đang tải/lỗi thống nhất: `components/PageState.jsx` (`LoadingState`, `EmptyState`, `ErrorState` có nút *Thử lại*) cho các trang mới; khối trạng thái rỗng cũ bỏ kiểu làm mờ cả khối (chữ không đọc được) — chỉ icon mờ.

**Đối chiếu mockup:**

| Mockup | Giao diện Taskify | Chênh lệch / cách xử lý |
|---|---|---|
| Bố cục hệ thống | `AppLayout` (menu trái + thanh trên) | Bỏ ô tìm kiếm toàn cục và nút Trợ giúp — chỉ là hình, không có chức năng |
| Danh sách đề tài | `/` (sinh viên) | Tên đề tài mở trang chi tiết |
| Dashboard sinh viên | `/dashboard` (P4-01) | Số liệu thật thay khối giả lập |
| Không gian làm việc (Tiến độ) | `/project-space`, `/progress` (Kanban) | — |
| Không gian làm việc (Chat) | `/project-chat` | Bỏ nút gọi video / thông tin và trạng thái "Đang hoạt động", "Trực tuyến" (luôn hiện, không phải trạng thái thật) |
| Kênh thảo luận nhóm | `/discussion` (**mới**) | Mockup gộp nhắn tin và thảo luận; Taskify tách: thảo luận theo chủ đề cho cả nhóm / nhắn tin riêng. Cột "Tài liệu đã chia sẻ": chưa làm |
| Lịch học thuật | `/calendar` (**mới**) | Dạng Tháng + Danh sách, *Sắp tới*, chú thích; sự kiện + mốc. Dạng Tuần/Ngày: chưa làm |
| chi tiết đề tài | `/topics/:id` (**mới**) | Đề tài chỉ có *mô tả* (chưa có trường Mục tiêu / Sản phẩm bàn giao / Thông số kỹ thuật) → hiện mô tả đầy đủ. "Sinh viên đang quan tâm" → "Sinh viên thực hiện", **chỉ thành viên đề tài thấy** |
| Quản trị giảng viên | `/admin`, `/dashboard` (Admin) | — |
| Trung tâm thông báo | `/notifications` | — |
| đăng nhập | `/login` | Bỏ nút Google/SSO (không có SSO); CSP `img-src` bỏ `www.gstatic.com` |
| dăng ký | — | Không làm: tắt đăng ký công khai (D-02), thay bằng kích hoạt tài khoản |
| academic_ledger (DESIGN.md) | token màu `index.css` | Bổ sung đủ token cho chế độ tối |

**Accessibility đã sửa:**
- `components/Modal.jsx` + `hooks/useDialog.js`: `role="dialog"`, `aria-modal`, tên hộp thoại, **Esc** để đóng, giữ Tab trong hộp thoại, trả focus về nút đã mở. Áp cho hộp thoại mới, lịch sử điểm, duyệt đăng ký, form đề tài.
- Liên kết *Bỏ qua tới nội dung chính*; đúng **một** vùng `<main>` mỗi trang (trước: lồng nhau ở Hồ sơ, Chat, Chi tiết tiến độ); đổi trang trong SPA thì focus vào nội dung mới; viền `:focus-visible` rõ ràng; `prefers-reduced-motion`; `<html lang="vi">`.
- 81 ô nhập được gắn `<label htmlFor>`; mọi nút chỉ có icon có `aria-label` (13 nút thiếu); gỡ 7 nút không có chức năng.
- Tương phản: bỏ chữ làm mờ bằng `opacity`/màu alpha; xanh/vàng chuyển sắc độ 700 (tối: 400); nút nền `primary`/`error` dùng `text-on-primary`/`text-on-error`; `bg-white` có biến thể tối; token `error` chế độ tối đổi để chữ trên nền đỏ đạt AA.
- **Chế độ tối trước đây hỏng hẳn**: `App.css` (1321 dòng CSS cũ, 0 class còn dùng) ghi đè màu chữ/nền của `body` → chữ tối trên nền tối. Đã xóa file.

**Theo dõi:** Trạng thái: ✅ · Ngày xong: `24/10/2026` · Commit: xem Changelog

**Kết quả:** test mới `TopicDetailIT` (5), `Modal.test.jsx` (3), `calendarUtils.test.js` (6); `ui-check-gd4.mjs` thêm 16 kiểm tra P4-11 (lịch thêm/xem/xóa, điện thoại, thảo luận GV ↔ SV, chi tiết đề tài, liên kết bỏ qua, focus, `<main>`, nút icon) — 44/44 đạt; `a11y-check.mjs` 0 vi phạm cả hai chế độ.

---

### 🏁 Tiêu chí hoàn thành Giai đoạn 4 (phiên bản 1.0)

- [ ] Hệ thống chạy trên production với HTTPS, có backup đã diễn tập khôi phục.
- [ ] Ít nhất các tính năng hạng 1–5 của backlog đã hoàn thành.
- [x] Có giám sát lỗi và sức khỏe hệ thống. — P4-08 (Prometheus + Grafana + 6 cảnh báo)
- [ ] Tag `v1.0.0`.

---

## 8.1 GIAI ĐOẠN 5 — Thiết kế lại giao diện "Sổ đồ án" & chức năng mới

> Bắt đầu 19/12/2026. Đánh giá UI/UX, hệ thiết kế và danh sách chức năng: Claude Doc "Taskify: đánh giá giao diện, hướng thiết kế mới và chức năng ưu tiên"; bản mẫu tương tác "Taskify: bản mẫu giao diện mới". Làm lần lượt A → B → C, kiểm thử (lint, Vitest, build, CI gồm E2E) sau mỗi phần.

| Mã | Nội dung | Trạng thái |
|---|---|---|
| P5-A2 | Điều hướng: menu thêm Tiến độ (SV), Nhận xét tiến độ (GV), Thông báo; trang đầu mọi vai trò là Tổng quan, danh sách đề tài ở `/topics`; đổi tên mục trao đổi cho rõ | ✅ |
| P5-A6 | Sửa lỗi nhỏ: tìm kiếm có debounce, bỏ học kỳ/năm viết cứng, hộp xác nhận riêng thay 10 chỗ `window.confirm` | ✅ |
| P5-A1 | Hệ giao diện Sổ đồ án: biến màu, phông Be Vietnam Pro, chữ ≥ 13px viết thường, bo góc 6/10/14, thành phần dùng chung | ✅ |
| P5-A3 | Tổng quan sinh viên: lộ trình mốc, việc trong tuần, nhận xét mới nhất | ✅ |
| P5-A4 | Bảng tiến độ dùng được bằng phím và cảm ứng, bộ lọc, khung chi tiết | ✅ |
| P5-A5 | Chấm điểm theo mốc: khung chấm bên cạnh, điểm nhanh, lưu và sang bài tiếp | ✅ |
| P5-A7 | Chế độ tối có nút chuyển | ✅ |
| P5-B2 | Hàng đợi giảng viên: đăng ký chờ duyệt, bài nộp theo mốc chờ chấm, báo cáo chưa nhận xét, gộp mọi đề tài | ✅ |
| P5-B1 | Nhóm sinh viên: đợt chọn đăng ký từng người / theo nhóm (tối đa 2–5 người); lập nhóm, mời theo mã SV, nhận / từ chối, rời nhóm; nhóm trưởng đăng ký cho cả nhóm, GV duyệt / từ chối cả nhóm một lần, điểm vẫn chấm riêng | ✅ |
| P5-B3 | Tiêu chí chấm theo mốc: GV đặt tối đa 10 tiêu chí (tổng 10 điểm), SV xem trước khi nộp; chấm từng tiêu chí, điểm mốc = tổng, điểm đã chấm giữ bản chụp tiêu chí | ✅ |
| P5-B4 | Hội đồng bảo vệ & phản biện: quản trị khoa lập hội đồng (3–7 GV, 1 chủ tịch, 1 thư ký), xếp đề tài + GV phản biện (không phải GVHD) + giờ; thành viên và phản biện chấm thang 10; biên bản in được (Lưu thành PDF từ trình duyệt) với điểm tổng hợp; SV xem lịch bảo vệ | ✅ |
| P5-B5 | Đăng ký theo nguyện vọng: đợt chọn tự đăng ký hoặc nguyện vọng; SV / nhóm trưởng nộp tối đa 3 đề tài; khoa xếp tự động theo vòng NV1 → NV3, ai nộp trước xét trước, đủ chỗ cho cả nhóm; người chưa xếp được hiện để khoa xử lý | ✅ |
| P5-C2 | Lịch iCal: đường dẫn riêng (mã bí mật 256 bit, chỉ lưu SHA-256) để Google Calendar, Outlook, lịch điện thoại tự đồng bộ sự kiện, hạn mốc, giờ bảo vệ; tạo lại / tắt làm đường dẫn cũ hết hiệu lực | ✅ |
| P5-C1 | Cài Taskify như ứng dụng (PWA: manifest, biểu tượng, service worker giữ giao diện khi mất mạng) và thông báo đẩy Web Push (RFC 8291 + VAPID, tự viết bằng thư viện mã hóa có sẵn của Java, không thêm thư viện); bật / tắt theo từng thiết bị trong Hồ sơ → Thông báo | ✅ |
| P5-C5 | Hồ sơ đồ án: một trang in / lưu PDF gom thông tin đề tài, sinh viên và điểm hướng dẫn, điểm từng mốc, báo cáo tiến độ, lịch và kết quả bảo vệ; sinh viên chỉ thấy phần mình, điểm bảo vệ hiện cho sinh viên khi đợt kết thúc | ✅ |
| P5-C3 | Đăng nhập bằng tài khoản trường (OpenID Connect, authorization code + PKCE; Google Workspace / Microsoft Entra / Keycloak): ghép tài khoản có sẵn theo email đã xác minh hoặc thuộc tên miền trường, quản trị và giảng viên vẫn qua OTP; không thêm thư viện | ✅ |
| P5-C1, C3–C5 | PWA + thông báo đẩy, đăng nhập tài khoản trường, xuất hồ sơ PDF, trợ lý AI | ⬜ |

---

## 9. Các quyết định cần chốt (Decision Log)

> **Đã chốt toàn bộ ngày 25/09/2026.** Các task liên quan đã được cập nhật theo kết luận bên dưới.

| ID | Câu hỏi | Phương án | Cần trước task | Trạng thái | Kết luận đã chốt | Ảnh hưởng tới kế hoạch |
|---|---|---|---|:---:|---|---|
| **D-01** | Một đề tài có bao nhiêu SV? | **A.** Giữ 1 SV/đề tài (bỏ `capacity`)<br>**B.** Nhiều SV độc lập theo `capacity`, chấm riêng từng SV<br>**C.** Mô hình Nhóm (Team) có trưởng nhóm | P2-04 | ✅ Đã chốt | **B** — nhiều SV độc lập theo `capacity`, chấm điểm riêng từng SV. **Team (C) để dành phát triển sau v1.0** | P2-04 làm theo phương án B (thiết kế tương thích mở rộng Team); P4-04 (Team) → 🕒 phát triển sau v1.0 |
| **D-02** | Có cho SV tự đăng ký tài khoản? | **A.** Tắt — admin/khoa tạo hoặc import<br>**B.** Mở nhưng MSSV phải có sẵn + xác minh email | P1-09 | ✅ Đã chốt | **A** — tắt đăng ký công khai; tài khoản do Admin/Khoa tạo hoặc import | P1-09: xóa endpoint + form đăng ký, thêm luồng kích hoạt tài khoản; P4-03 (Import Excel) được nâng lên hạng 2 |
| **D-03** | Lưu token ở đâu? | **A.** Giữ localStorage, giảm TTL<br>**B.** Access token trong bộ nhớ + refresh token cookie HttpOnly | P3-14 | ✅ Đã chốt | **B** — access token trong bộ nhớ (15 phút) + refresh token cookie HttpOnly (7 ngày, xoay vòng) | P3-14 nâng ưu tiên lên **P1** |
| **D-04** | Xóa file cá nhân khỏi **lịch sử** git? | **A.** Chỉ gỡ khỏi phiên bản hiện tại<br>**B.** Viết lại lịch sử (`git filter-repo` + force push) | P1-08 | ✅ Đã chốt | **B** — viết lại lịch sử git | P1-08 bổ sung quy trình backup + force push an toàn |
| **D-05** | Có làm tính năng Học phí? | Làm / Không làm / Hoãn | P4-07 | ✅ Đã chốt | **Tạm hoãn** — sẽ phát triển tiếp sau v1.0 | P4-07 → 🕒 phát triển sau v1.0; P3-13 ghi "Tạm hoãn" trong tài liệu vận hành |
| **D-06** | Tên chính thức của dự án? | Taskify / KTPM / DoAn_LTMMT | P3-12 | ✅ Đã chốt | **Taskify** | P3-12 đổi tên theo "Taskify" |
| **D-07** | ProjectPermission: giữ hay xóa? | Hoàn thiện ở GĐ4 / Xóa | P2-11 | ✅ Đã chốt | **Xóa** nếu không có nhu cầu rõ (hiện chưa có) | P2-11 = xóa tính năng; P4-02 bỏ phần ProjectPermission |
| **D-08** | Chấm điểm khi workspace đã `CLOSED`? | Cho phép / Không | P2-09, P2-13 | ✅ Đã chốt | **Không** — khóa điểm khi workspace đóng. **Có quy trình mở khóa để chấm lại/chỉnh sửa** khi nghiệp vụ yêu cầu | Thêm task mới **P2-13 — Khóa điểm & quy trình chấm lại** |

---

## 10. Quản lý rủi ro

| ID | Rủi ro | Khả năng | Ảnh hưởng | Biện pháp giảm thiểu | Trạng thái |
|---|---|:---:|:---:|---|:---:|
| R-01 | Đổi response sang DTO (P1-06) làm vỡ giao diện | Cao | Cao | Giữ nguyên đường dẫn JSON; so sánh JSON trước/sau; test thủ công từng trang | ⬜ |
| R-02 | Flyway baseline không khớp DB đang chạy | TB | Cao | Backup DB trước; thử trên bản sao; `baseline-on-migrate` | ⬜ |
| R-03 | Force push khi xóa lịch sử git (D-04 = B, **đã thực hiện 22/10/2026**, có backup mirror, kiểm chứng 6/6 trước khi push) làm mất dữ liệu / commit chưa push | TB | Cao | Làm ngay đầu GĐ1; push hết commit trước; `git clone --mirror` backup; clone lại sau khi xong (quy trình chi tiết ở P1-08) | ⬜ |
| R-10 | Tắt đăng ký công khai (D-02) khi chưa có import Excel → nhập tay nhiều SV mất thời gian | Cao | TB | Làm P4-03 sớm (có thể kéo lên ngay sau GĐ2 nếu cần dùng cho học kỳ tới) | ⬜ |
| R-11 | Quy trình chấm lại (P2-13) phức tạp hơn nhu cầu thực tế | TB | Thấp | Làm bản tối thiểu trước (yêu cầu → duyệt → sửa → lịch sử); đơn phúc khảo của SV để sau | ⬜ |
| R-04 | Siết phân quyền làm chặn nhầm người có quyền | TB | TB | Ma trận phân quyền (Phụ lục A) + test cả chiều "được phép" | ⬜ |
| R-05 | Nâng jjwt 0.12 thay đổi API | Chắc chắn | Thấp | Làm riêng một PR, có test token | ⬜ |
| R-06 | Gmail chặn gửi mail số lượng lớn / vào spam | TB | TB | App Password; về sau dùng dịch vụ gửi mail chuyên dụng | ⬜ |
| R-07 | Thiếu thời gian, dự án lại bị bỏ dở | TB | Cao | Làm theo thứ tự ưu tiên; mỗi giai đoạn đều có bản phát hành dùng được | ⬜ |
| R-08 | Refactor lớn (P3-05) gây lỗi ngầm | TB | Cao | Viết test trước khi chuyển code; PR nhỏ theo từng controller | ⬜ |
| R-09 | Thay đổi WebSocket (P1-04) làm hỏng realtime | TB | TB | Test thủ công thông báo + chat trên 2 trình duyệt | ⬜ |

---

## 11. Phụ lục A — Ma trận phân quyền mục tiêu

> **Ký hiệu:** ✅ được phép · ❌ cấm · 🔸 được phép **có điều kiện**: *Own* = đề tài mình hướng dẫn · *Mem* = thành viên đề tài (SV đã được duyệt) · *Dept* = trong khoa của mình · *Self* = chính mình.

| Nhóm chức năng | Hành động | ADMIN | DEPT_ADMIN | LECTURER | STUDENT |
|---|---|:---:|:---:|:---:|:---:|
| **Tài khoản** | Tự đăng ký | ❌ | ❌ | ❌ | ❌ (đã tắt — D-02) |
| | Kích hoạt tài khoản / quên mật khẩu | 🔸 Self | 🔸 Self | 🔸 Self | 🔸 Self |
| **Người dùng** | Xem danh sách | ✅ | 🔸 Dept | ❌ | ❌ |
| | Xem chi tiết (email, SĐT) | ✅ | 🔸 Dept | 🔸 Self | 🔸 Self |
| | Tạo / khóa / đổi role | ✅ | ❌ | ❌ | ❌ |
| | Sửa hồ sơ, đổi mật khẩu | 🔸 Self | 🔸 Self | 🔸 Self | 🔸 Self |
| **Vai trò & quyền** | Quản lý | ✅ | ❌ | ❌ | ❌ |
| **Khoa** | CRUD | ✅ | ❌ (xem 🔸 Dept) | ❌ | ❌ |
| **Lớp, Workspace, Phân công GV** | CRUD, chuyển trạng thái | ✅ | 🔸 Dept | ❌ | ❌ |
| **Đề tài** | Xem danh sách | ✅ | 🔸 Dept | ✅ | ✅ (workspace của lớp mình) |
| | Tạo / sửa / xóa / mở / đóng | ✅ | 🔸 Dept | 🔸 Own | ❌ |
| **Đăng ký đề tài** | Đăng ký / hủy | ❌ | ❌ | ❌ | 🔸 Self |
| | Xem danh sách đăng ký của đề tài | ✅ | 🔸 Dept | 🔸 Own | ❌ |
| | Duyệt / từ chối | ❌ | ❌ | 🔸 Own | ❌ |
| | Chấm / sửa điểm (workspace `IN_PROGRESS`) | ❌ | ❌ | 🔸 Own | ❌ |
| | Sửa điểm khi workspace `CLOSED` | ❌ | ❌ | 🔸 Own + có yêu cầu chấm lại đã duyệt, còn hạn | ❌ |
| **Chấm lại (P2-13)** | Gửi yêu cầu chấm lại | ❌ | ❌ | 🔸 Own | ❌ |
| | Duyệt / từ chối yêu cầu | ✅ | 🔸 Dept (không tự duyệt yêu cầu của mình) | ❌ | ❌ |
| | Xem lịch sử điểm | ✅ | 🔸 Dept | 🔸 Own | 🔸 Self (chỉ điểm hiện tại + ngày cập nhật) |
| **Báo cáo tiến độ** | Tạo / đổi trạng thái Kanban | ❌ | ❌ | ❌ | 🔸 Mem + Self |
| | Xem theo đề tài | ✅ | 🔸 Dept | 🔸 Own | 🔸 Self |
| | Nhận xét | ✅ | ❌ | 🔸 Own | ❌ |
| **Milestone, Lịch** | Xem | ✅ | 🔸 Dept | 🔸 Own | 🔸 Mem |
| | Tạo / sửa / xóa | ✅ | ❌ | 🔸 Own | ❌ |
| **Thảo luận** | Xem / đăng bài | ✅ | 🔸 Dept | 🔸 Own | 🔸 Mem |
| **Tin nhắn** | Gửi (cả hai bên cùng đề tài) | ✅ | 🔸 Dept | 🔸 Own | 🔸 Mem |
| **Thông báo chung (announcement)** | Toàn hệ thống | ✅ | ❌ | ❌ | ❌ |
| | Theo đề tài — tạo | ✅ | 🔸 Dept | 🔸 Own | ❌ |
| | Theo đề tài — xem | ✅ | 🔸 Dept | 🔸 Own | 🔸 Mem |
| **Notification cá nhân** | Xem / đánh dấu đã đọc | 🔸 Self | 🔸 Self | 🔸 Self | 🔸 Self |
| | Gửi thủ công | ✅ | ❌ | 🔸 Own (tới SV của đề tài) | ❌ |
| **File** | Upload | ✅ | ✅ | ✅ | ✅ |
| | Tải file báo cáo | ✅ | 🔸 Dept | 🔸 Own | 🔸 Self |
| **Xuất Excel** | Xuất đăng ký/điểm | ✅ | 🔸 Dept | 🔸 Own | ❌ |
| **Audit log** | Xem | ✅ | ❌ | ❌ | ❌ |
| **Dashboard** | Xem | ✅ (toàn hệ thống) | 🔸 Dept | 🔸 Own | 🔸 Self |
| **WebSocket** | Kênh cá nhân (`/user/queue/*`) | 🔸 Self | 🔸 Self | 🔸 Self | 🔸 Self |
| | `/topic/progress/{id}` | ✅ | 🔸 Dept | 🔸 Own | 🔸 Mem |
| | `/topic/registration/{id}` | ✅ | 🔸 Dept | 🔸 Own | ❌ |

---

## 12. Phụ lục B — Lệnh thường dùng

```powershell
# ===== Backend =====
cd Backend
.\mvnw.cmd spring-boot:run                 # chạy backend (profile dev)
.\mvnw.cmd -q -DskipTests compile          # compile nhanh
.\mvnw.cmd test                            # chạy toàn bộ test
.\mvnw.cmd test -Dtest=TopicServiceTest    # chạy 1 lớp test
.\mvnw.cmd verify                          # test + JaCoCo (sau P3-09)
# Báo cáo coverage: Backend\target\site\jacoco\index.html

# ===== Frontend =====
cd frontend
npm ci                                     # cài đúng version theo lock
npm run dev                                # http://localhost:5175
npm run lint
npm run build
npm test                                   # sau P3-09
npm audit --omit=dev

# ===== Docker =====
docker compose up --build -d
docker compose ps
docker compose logs -f backend
docker compose down                        # dừng, giữ dữ liệu
docker compose down -v                     # dừng + XÓA dữ liệu DB (cẩn thận)

# ===== Sao lưu / khôi phục DB =====
docker exec taskify-db mysqldump -uroot -p<ROOT_PASS> doan_ltmmt > backup_$(Get-Date -Format yyyyMMdd).sql
Get-Content backup.sql | docker exec -i taskify-db mysql -uroot -p<ROOT_PASS> doan_ltmmt

# ===== Git =====
git checkout main; git pull
git commit -m "security(auth): chỉ cấp access token sau khi xác thực OTP [P1-01]"
git push origin main:develop               # đẩy lên develop để CI kiểm tra
# sau đó merge develop → main trên GitHub
git tag -a v0.2.0-security -m "Hoàn thành Giai đoạn 1"; git push --tags
```

---

## 13. Nhật ký thay đổi (Changelog)

> Ghi **mỗi khi hoàn thành một task** hoặc có thay đổi quan trọng với kế hoạch.

| Ngày | Task | Nội dung thay đổi | Commit / PR | Ghi chú |
|---|---|---|---|---|
| 25/09/2026 | — | Lập kế hoạch v1.0 (59 task, 5 giai đoạn) | — | Dựa trên báo cáo phân tích hiện trạng |
| 25/09/2026 | D-01 → D-08 | Chốt 8 quyết định; cập nhật P1-08, P1-09, P2-04, P2-09, P2-11, P3-12, P3-13, P3-14, P4-02, P4-03; thêm **P2-13**; P4-04, P4-07 → ⏭️ | — | Kế hoạch v1.1 |
| 25/09/2026 | P4-04, P4-07 | Đổi từ ⏭️ sang 🕒 "phát triển sau v1.0"; bổ sung thiết kế định hướng Team + yêu cầu tương thích ở P2-04; bổ sung việc cần làm khi mở lại Học phí | — | Kế hoạch v1.2 |
| 25/09/2026 | P0-01, P0-02 | Cài JDK 21 portable; dựng full stack Docker (profile dev + seed) và chạy local | — | Swagger 403 → thêm vào P1-11 |
| 25/09/2026 | P0-03 | Test backend 19/19 pass trên MySQL Docker | — | |
| 25/09/2026 | P0-04 | DataSeeder đủ luồng: lecturer, student2, lớp CNTT-K15, workspace mẫu; email OTP qua `APP_SEED_OTP_EMAIL` | `9d5145a` | |
| 25/09/2026 | P0-05 | Smoke test tự động `scripts/smoke-test.mjs` + `scripts/get-otp.ps1`; baseline 17 OK / 12 BUG / 0 FAIL | `9082c04` | Xác nhận 12 lỗi đã dự đoán |
| 25/09/2026 | P0-06 | `npm audit fix` → 0 lỗ hổng | `3ecd898` | |
| 25/09/2026 | P0-07 | Sửa 18 lỗi ESLint | `3bd49e3` | |
| 25/09/2026 | P0-08 | Dọn repo, lint trong CI, sửa script `$PSScriptRoot`, ignore uploads | `57cc2ef` | |
| 25/09/2026 | P0-09 | Commit theo task trên nhánh `chore/P0-baseline` | — | Push/PR/tag chờ xác nhận |
| 30/09/2026 | P1 | Lập kế hoạch chi tiết GĐ1 (`Plan/GĐ1.md`) | `59febce` | |
| 30/09/2026 | P1-08A, P1-11a | Gỡ file upload thật khỏi git + script viết lại lịch sử; frontend gọi API bằng đường dẫn tương đối | `14a7894`, `246c3f6`, `31cf02a`, `a621ab3` | P1-08B chờ xác nhận |
| 30/09/2026 | P1-03, P1-02 | Secret JWT bắt buộc + jjwt 0.12.7; thu hồi token, chặn tài khoản khóa, 401 | `bf33cb5`, `2232628` | |
| 30/09/2026 | P1-01, P1-10 | OTP pre-auth (không cấp token trước OTP); chống dò mật khẩu bền vững | `850bad3`, `c67ad6f` | |
| 01/10/2026 | P1-05, P1-06, P1-04, P1-07 | `TopicAccessService` + 16 điểm IDOR; DTO phản hồi; bảo mật WebSocket; gia cố upload | `c946334`, `fae6886`, `5de08b0`, `78b95f9` | |
| 01/10/2026 | P1-09, P1-11b, P1-13, P1-12 | Kích hoạt tài khoản + chính sách mật khẩu; header/CSP; nâng dependency + Dependabot + CodeQL; 18/18 test bắt buộc | `7c80016`, `77b2c0e`, `428c374`, `a03e4e4` | 196 test |
| 21/10/2026 | GĐ1-QA | Kiểm thử toàn diện + vá 5 lỗi phát hiện thêm (ReDoS email, username dài → 500 lộ SQL, InvalidPath tên file cũ, 2 lỗ hổng npm, lộ phiên bản nginx); tắt attribution Claude Code cho repo | xem `report_plan1.md` | 202 test · smoke 0 FAIL |
| 22/10/2026 | GĐ1-QA | Rà soát lại toàn bộ + dọn code: 0 cảnh báo javac/ECJ/khởi động; 202 test · smoke 0 FAIL · ws 12/12 · ui 8/8 | `faf48ad` | Báo cáo mục 10 |
| 22/10/2026 | P1-08B | Viết lại lịch sử git: xóa `Backend/uploads` (3 file `.doc`), gỡ trailer `Co-Authored-By: Claude` (24 commit), chuẩn hóa tên tác giả; force push `main`/`develop` sau kiểm chứng 6/6 | — | Mọi mã commit trong tài liệu đã cập nhật theo lịch sử mới |
| 22/10/2026 | GĐ1 | Merge PR #3 → `main` (`d7e9307`); tag `v0.1.0-baseline` (`f52e07d`), `v0.2.0-security` (`d7e9307`); **đóng Giai đoạn 0 và 1** | `d7e9307` | Dependabot mở 10 PR nâng cấp thư viện |
| 22/10/2026 | Dependabot | Phân tích 10 PR: không PR nào là bản vá bảo mật → làm P2-01 trước; áp dụng 8 PR (actions, jjwt 0.13, Maven 3.10, nhóm npm minor, eslint 10…), từ chối 2 bản major chưa tương thích (springdoc 3 cần Spring Boot 4, plugin-react 6 cần Vite 8); Dependabot nhắm `develop` | `a60693b` | 34 cảnh báo lint mới của React Compiler → P3-11 |
| 22/10/2026 | P2-01 → P2-06 | GV tự quản lý đề tài + initializer không ghi đè quyền; 401/403 + toast; upload/tải file; nhiều SV/đề tài theo capacity; quên mật khẩu; email bất đồng bộ tiếng Việt | `e465e30` → `f812ea1` | Xem báo cáo mục 12 |
| 22/10/2026 | P2-07 → P2-11 | Nhắc nhở 1 truy vấn + chống trùng + nhắc hạn mốc; so trùng lặp tiếng Việt; ràng buộc nghiệp vụ (400 thay 500); trang Vai trò; xóa ProjectPermission | `1668ce9` → `78dad5e` | Phát hiện + sửa thêm: form tạo đề tài thiếu chọn đợt, trang vai trò không gửi token |
| 22/10/2026 | P2-13, P2-12 | Khóa điểm khi đợt đóng + quy trình chấm lại có duyệt, lịch sử điểm; test vòng đời `FullLifecycleIT`; 267 test · smoke 0 BUG/0 FAIL · ui-check + ui-check-gd2 (18) + ws-check đạt | `d2c279b`, `ea56b02` | **Hoàn thành 13/13 task GĐ2** — chờ merge + tag `v0.3.0-business` |
| 23/10/2026 | GĐ2-QA | Rà soát triệt để lỗi giao diện cùng loại: tên GV/đợt trống, tin nhắn lẫn đề tài, chuông thông báo, `?topicId`, số liệu khoa cứng; `TopicRequest` thay bind entity; bộ xử lý lỗi đầu vào chung | `d73b1e7`, `69a2f2e` | Báo cáo mục 13 |
| 23/10/2026 | GĐ2-QA | Đồng bộ giờ Việt Nam: JVM `Asia/Ho_Chi_Minh` (`APP_TIME_ZONE`), CSDL vẫn lưu UTC — không cần chuyển dữ liệu cũ | `b88a0b2` | |
| 23/10/2026 | P3-01 | Flyway thay `ddl-auto=update`; V1 schema nền (chạy được trên DB cũ), V2 vai trò/quyền, V3 dữ liệu GĐ2; xóa SchemaFixer, RolePrivilegeInitializer, DataMigrationRunner | `fa28d7f` | 278 test · smoke 0 BUG/0 FAIL · ui 13 + 26 · ws đạt |
| 23/10/2026 | P3-12, P3-04, P3-03, P3-02 | Tên Taskify; trạng thái enum (V4, bỏ 7 bản sao `normalizeStatus`); định dạng lỗi chung + `ErrorCodes`; 24 request DTO + Bean Validation thay mọi body `Map` | `e65c87d`, `2f3a721`, `601e5ed`, `c60aa1d` | |
| 23/10/2026 | P3-05 | 17 service mới; controller không dùng repository, < 120 dòng (`LayeringTest`) | `f48679c` | |
| 23/10/2026 | P3-07, P3-06 | Truy vấn gom nhóm + EntityGraph + index V5 (đề tài 55 → 7 truy vấn); phân trang + tìm kiếm mọi danh sách | `1674ff2`, `e8804dd` | `QueryCountIT`, `PaginationIT` |
| 23/10/2026 | P3-08 | Request id xuyên suốt, log JSON ở prod, Actuator health/info, healthcheck Docker | `96c8a86` | |
| 23/10/2026 | P3-14 | Access token 15 phút trong bộ nhớ + refresh token xoay vòng (cookie HttpOnly, V6), phát hiện dùng lại | `f95ef2a`, `7efe182` | `f95ef2a` lỗi biên dịch (công cụ dọn import), sửa ở `7efe182` |
| 23/10/2026 | P3-09, P3-10 | Testcontainers, JaCoCo (≥ 75% / service ≥ 80%), Vitest; CI: verify, lint/test/build, dựng stack Docker | `56c53e8`, `54fdf0f` | |
| 23/10/2026 | P3-11 | Layout/sidebar theo dữ liệu, route lazy (bundle 737 → 340 KB), tách 8 trang lớn, API qua `src/api`, `useLoadEffect`, lint 0 cảnh báo | `c2d1344`, `6b81a5c`, `a848ef2`, `cf2b1b6` | |
| 23/10/2026 | P3-13 | Viết lại README + tài liệu; ARCHITECTURE, SECURITY, ADR 0001–0010, DEPLOYMENT, CONTRIBUTING; `AdminBootstrap` tạo Admin đầu tiên cho bản cài mới | xem `git log` | 325 test · smoke 0 BUG/0 FAIL · ui-check/gd2/gd3 đạt · **đóng GĐ3** |
| 23/10/2026 | GĐ3-QA | Khai báo các màu `error`, `secondary-container`, `tertiary` còn thiếu trong theme (thông báo lỗi, nút Từ chối/Xóa trước đó không hiện màu) | `928fd3a` | |
| 23/10/2026 | P4-03 | Nhập sinh viên/giảng viên từ Excel: file mẫu, kiểm tra từng dòng (không ghi CSDL), tải danh sách lỗi, nhập dòng hợp lệ + gửi mã kích hoạt (gửi giãn cách) | `1f08685` | `UserImportIT` |
| 23/10/2026 | P4-02 | Trang nhật ký hệ thống: lọc theo nhóm/hành động/người/thời gian, IP + trình duyệt (V7), xuất CSV, tự xóa sau 12 tháng (giữ nhật ký điểm) | `c3865ba` | `AuditLogIT` |
| 23/10/2026 | P4-01 | Dashboard số liệu thật theo vai trò, thời gian phản hồi của GV (V8), xuất Excel | `a716c29` | `DashboardIT` |
| 23/10/2026 | P4-05 | Mốc có trọng số, bảng nộp bài đúng/trễ hạn, chấm theo mốc, điểm đề xuất (V9); lịch gồm mốc | `10b49b7` | `MilestoneGradeIT` |
| 23/10/2026 | P4-06 | Cài đặt email thông báo theo nhóm + thư tổng hợp 07:30 (V10) | `cd2b437` | `NotificationSettingsIT` |
| 24/10/2026 | P4-08 | Prometheus + Grafana (profile `monitoring`), `/actuator/prometheus` bảo vệ bằng `X-Metrics-Token`, 5 cảnh báo | `1dd91c6` | `MetricsEndpointIT` · 356 test |
| 24/10/2026 | P4-10 | Chạy nhiều instance: relay STOMP sang RabbitMQ, đích dạng chấm, kênh riêng theo id người dùng, ShedLock (V11), bộ đếm giới hạn tần suất dùng chung qua CSDL, `docker-compose.scale.yml` | xem `git log` | 369 test · `RealtimeRelayIT`, `SchedulerLockIT`, `JdbcRateLimitStoreIT`; thử thật 2 instance |
| 24/10/2026 | P4-11 | Lịch học thuật, Kênh thảo luận nhóm, Chi tiết đề tài; a11y WCAG 2.1 AA (axe 0 vi phạm cả sáng/tối); sửa chế độ tối (xóa `App.css` cũ); gỡ 7 nút không có chức năng | xem `git log` | 361 test · `TopicDetailIT`, `a11y-check.mjs` 0 vi phạm, ui-check-gd4 44/44 |
| 19/12/2026 | P5-A2, P5-A6 | Menu đủ lối vào (Tiến độ, Nhận xét tiến độ, Thông báo), trang đầu = Tổng quan, đề tài ở `/topics`; debounce tìm kiếm; hộp xác nhận `confirmAction` thay `window.confirm`; bỏ học kỳ/năm viết cứng | xem `git log` | 49 test Vitest; E2E chạy trên CI |
| 19/12/2026 | P5-A1 | Hệ giao diện Sổ đồ án: bảng màu mới (sáng/tối) đạt AA, Be Vietnam Pro, bỏ chữ 9–11px và in hoa ở 80 file, bo góc 3 cấp, `bg-card` thay `bg-white dark:bg-slate-900`; Button, StatusChip, Skeleton, BrandMark; menu/thanh trên/đăng nhập theo hệ mới | xem `git log` | 53 test Vitest |
| 19/12/2026 | P5-A3 | Tổng quan mở bằng câu "việc cần làm tiếp" (bỏ khối chào navy và 3 thẻ lối tắt lặp menu); sinh viên: MilestoneTrack (lộ trình mốc, bấm xem yêu cầu/nhận xét, nút Nộp bài), việc chưa xong theo hạn, nhận xét mới nhất, điểm tạm tính | xem `git log` | 60 test Vitest; thử API với dữ liệu smoke + 4 mốc |
| 19/12/2026 | P5-A4 | Bảng tiến độ: nút chuyển cột luôn hiện (bàn phím, cảm ứng; vẫn kéo thả bằng chuột), lọc Tất cả/Có nhận xét/Quá hạn, khung chi tiết có nhận xét GV, hạn chót hiện trên thẻ, "Thêm việc" trong hộp thoại, trạng thái rỗng có hướng dẫn | xem `git log` | 63 test Vitest |
| 19/12/2026 | P5-A5 | Chấm theo mốc: khung chấm bên cạnh bảng (điểm nhanh, kiểm tra 0–10, "Lưu và sang bài tiếp" nhảy tới bài chờ chấm kế), số bài chờ chấm, Sửa/Xóa mốc tách khỏi tiêu đề cột; trang Mốc và chấm điểm bỏ nhãn tiếng Anh/in hoa, chọn đề tài bằng nút | xem `git log` | 66 test Vitest |
| 19/12/2026 | P5-A7 | Chế độ giao diện Theo máy/Sáng/Tối: nút trên thanh trên + lựa chọn trong Hồ sơ, lưu theo tài khoản trên máy, `data-theme` trên `<html>`, biến thể `dark:` theo cùng lựa chọn | xem `git log` | 70 test Vitest · **xong nhóm A** |
| 19/12/2026 | P5-B2 | `GET /api/dashboard/lecturer/queue`: 3 danh sách (tối đa 20, cũ nhất trước) + 3 số đếm; bài nộp nhiều lần cùng mốc tính một việc, rời hàng đợi khi chấm; Tổng quan GV hiện "Việc cần xử lý" dẫn tới đúng trang (`/project-space?topicId=`) | xem `git log` | 372 test backend (`DashboardIT`, ngân sách `QueryCountIT`) · 71 test Vitest |
| 19/12/2026 | P5-B1 | V12 (`teams`, `team_members` khóa một SV một nhóm mỗi đợt, `team_invitations`, `topic_registration.team_id`, `workspaces.team_mode/max_team_size`); `/api/teams` (mine, tạo, mời, nhận, từ chối/rút, rời/mời ra; nhóm trưởng rời thì người vào sớm nhất làm trưởng); đăng ký nhóm cần đủ chỗ cho cả nhóm, đổi thành viên bị khóa khi có đăng ký chờ/đã duyệt; trang SV `/my-team`, quản trị khoa chọn cách đăng ký của đợt | xem `git log` | 379 test backend (`TeamIT`, ngân sách `QueryCountIT`) · 75 test Vitest |
| 19/12/2026 | P5-B3 | V13 (`milestones.rubric`, `milestone_grades.criteria_scores`, JSON trong cột TEXT, không thêm câu SQL); `MilestoneRequest.criteria` (null giữ nguyên, [] bỏ), `MilestoneGradeRequest.criteriaScores`; form mốc có phần Tiêu chí chấm, khung chấm nhập từng tiêu chí, SV thấy tiêu chí ở trang nộp và điểm từng tiêu chí sau khi chấm | xem `git log` | 380 test backend (`MilestoneGradeIT`) · 78 test Vitest |
| 19/12/2026 | P5-B4 | V14 (`defense_committees`, `defense_committee_members`, `defense_topics` một đề tài một hội đồng, `defense_scores` COUNCIL/REVIEWER); `/api/defense` (quản trị: hội đồng, thành viên, đề tài; GV: `mine`, chấm, biên bản; SV: `schedule`); điểm tổng hợp = TB các phần đã có (hướng dẫn, phản biện, TB hội đồng); GVHD không chấm hội đồng cho đề tài của mình; đã có điểm thì khóa đổi thành viên / gỡ đề tài / xóa; trang `/defense`, `/defense/minutes/:id` (in, menu ẩn khi in), tab Hội đồng bảo vệ | xem `git log` | 383 test backend (`DefenseIT`, ngân sách `QueryCountIT`) · 81 test Vitest |
| 19/12/2026 | P5-B5 | V15 (`workspaces.registration_mode`, `topic_preferences`); `/api/preferences` (SV: `mine`, PUT nộp/sửa, giữ thời điểm nộp đầu; khoa: `summary`, `allocate`); đăng ký trực tiếp bị chặn ở đợt nguyện vọng; xếp lại chỉ xét người chưa có đề tài, không xếp lại vào đề tài từng bị từ chối; thẻ Nguyện vọng ở Đăng ký của tôi, tab Nguyện vọng của quản trị khoa | xem `git log` | 386 test backend (`PreferenceIT`) · 84 test Vitest |
| 20/12/2026 | P5-QA | E2E `screens.spec.js` chụp 4 vai trò × sáng / tối / điện thoại (artifact `ui-screens`), ghi trang tràn ngang vào log; đo sau khi hiệu ứng xuất hiện chạy xong (trước đó báo nhầm do hiệu ứng trượt); Quản trị khoa gọn hơn trên điện thoại (thanh tab cuộn ngang, giảm lề) | xem `git log` | E2E CI |
| 20/12/2026 | P5-C2 | V16 (`users.calendar_token_hash`); `GET/POST/DELETE /api/calendar/feed-link`, `GET /api/calendar/feed/{token}.ics` công khai (text/calendar, RFC 5545: thoát ký tự, gập dòng 75 byte, giờ UTC); thẻ Đồng bộ với lịch của bạn ở trang Lịch | xem `git log` | 389 test backend (`CalendarFeedIT`, `CalendarFeedFormatTest`, `SecurityEndpointsIT`) · 86 test Vitest |
| 20/12/2026 | P5-C1 | `manifest.webmanifest`, `sw.js` (giao diện network-first, `/assets` cache-first, không cache `/api`); V17 `push_subscriptions`; `GET /api/push/config`, `POST/DELETE /api/push/subscriptions` (chỉ nhận endpoint của dịch vụ đẩy trình duyệt); gửi sau commit trên luồng riêng, 404/410 thì xóa thiết bị; `scripts/gen-vapid.mjs`, biến `PUSH_VAPID_*` | xem `git log` | `PushCryptoTest` (khớp ví dụ RFC 8291 phụ lục A), `PushDispatcherTest`, `PushIT` · 90 test Vitest |
| 20/12/2026 | P5-C5 | `GET /api/dossier/{topicId}` (thành viên đề tài; dùng lại bảng mốc và bảng điểm bảo vệ); trang `/dossier/:topicId` in được, nút Hồ sơ đồ án ở trang Nộp bài và mốc | xem `git log` | `DossierIT`, `QueryCountIT` (15 câu SQL, không tăng theo số báo cáo) · 92 test Vitest |
| 20/12/2026 | P5-C3 | `GET /api/auth/sso/config`, `POST /api/auth/sso/start`, `POST /api/auth/sso/callback` (công khai); phiên dở trong cookie HttpOnly ký HMAC 10 phút; kiểm iss / aud / exp / nonce của id_token; nút ở trang đăng nhập, trang quay về `/login/sso`; biến `SSO_*` | xem `git log` | `SsoIT`, `SsoEmailRuleTest`, `SecurityEndpointsIT` · 94 test Vitest |
| 20/12/2026 | P5-QA | Ô mật khẩu có nút hiện / ẩn (đăng nhập, kích hoạt, quên mật khẩu, đổi mật khẩu, tạo người dùng); ô "Nhập lại mật khẩu" báo lỗi ngay và khóa nút gửi khi không khớp; API kích hoạt / đặt lại / đổi mật khẩu nhận `confirmPassword` (không bắt buộc) và từ chối khi không khớp | xem `git log` | `AccountActivationIT`, `PasswordInput.test` · 96 test Vitest |
| 20/12/2026 | P5-QA | Chữ trong ô nhập dùng độ đậm 500 (Be Vietnam Pro 700 cỡ 14px làm chấm chữ "i" dính thân chữ, "gmail" thành "gmall"); lời chào không gọi tên khi họ tên là chức danh ("Quản trị viên" → "Chào buổi chiều") | xem `git log` | `personName.test` · 98 test Vitest |
| | | | | |

---

### Lịch sử phiên bản kế hoạch

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| 1.0 | 25/09/2026 | Bản đầu tiên |
| 1.1 | 25/09/2026 | Chốt Decision Log D-01 → D-08; thêm task P2-13 (khóa điểm & chấm lại); tổng 60 task (58 thực hiện, 2 bỏ qua/hoãn) |
| 1.2 | 25/09/2026 | P4-04 (Team) và P4-07 (Học phí) giữ lại trong lộ trình, trạng thái 🕒 "phát triển sau v1.0" |
| 1.3 | 25/09/2026 | Hoàn thành Giai đoạn 0 (8/9 task; P0-09 chờ push lên GitHub); thêm hướng dẫn dùng môi trường + báo cáo smoke test baseline |
| 1.4 | 21/10/2026 | Đồng bộ trạng thái GĐ1 (12/13 ✅, P1-08 🟨); cập nhật tiêu chí hoàn thành GĐ1; kiểm thử toàn diện — `Plan/reports/report_plan1.md` |
| 1.5 | 22/10/2026 | Đóng GĐ0 + GĐ1: P1-08B (viết lại lịch sử), merge PR #3, tag `v0.1.0-baseline`, `v0.2.0-security`; cập nhật mã commit theo lịch sử mới |
| 1.6 | 22/10/2026 | Hoàn thành 13/13 task GĐ2 trên `develop`; cập nhật trạng thái, commit, tiêu chí hoàn thành GĐ2; báo cáo mục 12 |
| 1.7 | 23/10/2026 | Rà soát giao diện, đồng bộ giờ Việt Nam, hoàn thành P3-01 (Flyway); báo cáo mục 13 |
| 1.8 | 23/10/2026 | Hoàn thành 14/14 task GĐ3; cập nhật trạng thái, kết quả đo, tiêu chí hoàn thành GĐ3; báo cáo mục 14 |
| 1.9 | 24/10/2026 | GĐ4: hoàn thành P4-01, 02, 03, 05, 06, 08, 10, 11; còn P4-09 (cần máy chủ thật); báo cáo mục 15 |
| 2.0 | 19/12/2026 | Thêm Giai đoạn 5 (thiết kế lại giao diện Sổ đồ án + chức năng mới); hoàn thành P5-A2, P5-A6 |

# Taskify — Quản lý đề tài và tiến độ đồ án

[![CI](https://github.com/NguyenTanSang2210/Taskify/actions/workflows/CI.yml/badge.svg?branch=develop)](https://github.com/NguyenTanSang2210/Taskify/actions/workflows/CI.yml)
[![CodeQL](https://github.com/NguyenTanSang2210/Taskify/actions/workflows/codeql.yml/badge.svg?branch=develop)](https://github.com/NguyenTanSang2210/Taskify/actions/workflows/codeql.yml)
![Phiên bản](https://img.shields.io/badge/phi%C3%AAn%20b%E1%BA%A3n-1.0.0-1f4e79)
![Java](https://img.shields.io/badge/Java-21-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2-6db33f) ![React](https://img.shields.io/badge/React-19-61dafb)

Taskify giúp khoa, giảng viên và sinh viên đi hết vòng đời một đợt đồ án ở cùng một chỗ: mở đợt, ra và duyệt đề tài, đăng ký (cá nhân, theo nhóm hoặc theo nguyện vọng), theo dõi tiến độ theo mốc, chấm điểm theo tiêu chí, lập hội đồng bảo vệ và xuất hồ sơ đồ án.

**Bản đang chạy:** https://taskifyvn.id.vn · **Ghi chú phát hành:** [`CHANGELOG.md`](CHANGELOG.md)

## Chức năng chính

| Vai trò | Làm được gì |
|---|---|
| Sinh viên | Tổng quan mở bằng việc cần làm tiếp và lộ trình mốc; đăng ký đề tài một mình, theo nhóm (mời bạn bằng mã) hoặc chọn 3 nguyện vọng; cập nhật tiến độ trên bảng Kanban (dùng được bằng bàn phím và cảm ứng); nộp bài theo mốc, xem trước tiêu chí chấm; xem lịch bảo vệ; nhắn tin và thảo luận nhóm với giảng viên |
| Giảng viên | Ra đề tài; hàng đợi gom mọi việc chờ xử lý (đăng ký chờ duyệt, bài chưa chấm, báo cáo chưa nhận xét); duyệt đăng ký của cả nhóm; chấm theo mốc và theo từng tiêu chí, có nút "Lưu và sang bài tiếp"; phản biện và chấm trong hội đồng bảo vệ; đặt mốc và sự kiện trên lịch học thuật |
| Quản trị khoa | Quản lý đợt đồ án và vòng đời của đợt, lớp, phân công giảng viên và chỉ tiêu; nhập sinh viên, giảng viên từ Excel; duyệt đề tài; xếp nguyện vọng tự động; lập hội đồng bảo vệ và in biên bản; xem số liệu của khoa |
| Quản trị hệ thống | Quản lý tài khoản, vai trò và quyền, khoa; thông báo toàn hệ thống; nhật ký hệ thống; duyệt yêu cầu chấm lại |

Dùng chung cho mọi vai trò:

- **Hồ sơ đồ án** in được hoặc lưu PDF: đề tài, sinh viên, điểm từng mốc, báo cáo và kết quả bảo vệ.
- **Đồng bộ lịch** qua đường dẫn iCal riêng cho Google Calendar, Outlook và lịch điện thoại.
- **Cài như ứng dụng** (PWA) và nhận **thông báo đẩy** trên từng thiết bị, cùng thông báo trong ứng dụng và email tổng hợp hằng ngày.
- **Đăng nhập bằng tài khoản trường** (OpenID Connect) nếu trường có; tài khoản quản trị và giảng viên nhập thêm mã OTP gửi qua email.
- Giao diện "Sổ đồ án" dùng phông Be Vietnam Pro, có chế độ Sáng, Tối và Theo máy, dùng tốt trên điện thoại và đạt WCAG 2.1 AA.

Quy trình chi tiết từng vai trò: [`documentation_vận_hành.md`](documentation_vận_hành.md). Ma trận phân quyền: [`docs/SECURITY.md`](docs/SECURITY.md).

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Backend (`Backend/`) | Java 21, Spring Boot 4.2 (Spring 7, Security 7, Jackson 3, Hibernate 7), Flyway, WebSocket STOMP, Actuator |
| Frontend (`frontend/`) | React 19, Vite 8, Tailwind CSS 4, Node.js 24 LTS |
| Cơ sở dữ liệu | MySQL 8.4 |
| Hạ tầng | Docker Compose, nginx, Caddy (HTTPS tự động); tùy chọn Prometheus + Grafana, và RabbitMQ khi chạy nhiều backend |
| Kiểm thử | JUnit 5 + Testcontainers + JaCoCo, Vitest + Testing Library, Playwright, CodeQL |

```mermaid
flowchart LR
  B[Trình duyệt<br/>React 19 SPA] -- HTTPS --> C[Caddy<br/>chỉ ở production]
  C --> N[nginx<br/>taskify-frontend]
  N -- /api, /ws --> S[Spring Boot 4.2<br/>taskify-backend]
  S -- JPA + Flyway --> D[(MySQL 8.4<br/>taskify-db)]
  S -- SMTP --> M[Mail server]
  S -. STOMP .-> B
```

Đăng nhập dùng access token JWT 15 phút giữ trong bộ nhớ và refresh token xoay vòng trong cookie HttpOnly. Kiến trúc chi tiết: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Các quyết định kiến trúc: [`docs/adr/`](docs/adr/).

## Chạy thử trên máy

Cần Docker Desktop, hoặc Docker Engine với Compose v2.

```bash
./scripts/init-env.sh                 # Windows: .\scripts\init-env.ps1
docker compose up --build -d --wait   # chờ tới khi backend "healthy"
```

Script tạo `.env` và `Backend/.env` với `JWT_SECRET` và mật khẩu MySQL ngẫu nhiên, mặc định profile `dev` kèm dữ liệu demo, và không ghi đè file đã có. Trên Linux, macOS và WSL có thêm lệnh tắt: `make help`.

| Thành phần | Địa chỉ |
|---|---|
| Giao diện | http://localhost:5175 |
| API | http://localhost:8081/api |
| Health | http://localhost:8081/actuator/health/readiness |
| MySQL | `localhost:3307` |

Tài khoản demo dùng chung một mật khẩu ngẫu nhiên do script tạo, xem dòng `APP_SEED_DEMO_PASSWORD` trong `.env`:

| Tài khoản | Vai trò | Ghi chú |
|---|---|---|
| `admin` | Quản trị hệ thống | cần OTP: gửi tới `APP_SEED_OTP_EMAIL`, hoặc lấy bằng `./scripts/get-otp.sh admin` |
| `deptadmin` | Quản trị khoa | cần OTP |
| `lecturer` | Giảng viên | cần OTP |
| `student`, `student2` | Sinh viên | lớp CNTT-K15 |

`docker compose down` dừng và giữ dữ liệu; `docker compose down -v` xóa luôn dữ liệu.

### Chạy từng phần khi phát triển

Cần Java 21, Node.js 24 LTS và MySQL 8 (hoặc `docker compose up -d db`).

```bash
./scripts/run-backend.sh    # http://localhost:8080, đọc Backend/.env
./scripts/run-frontend.sh   # http://localhost:5175, proxy /api và /ws
```

Schema do Flyway quản lý: thay đổi schema bằng một file `V<n>__mo_ta.sql` mới, không sửa migration đã phát hành.

## Kiểm thử

| Lệnh | Làm gì |
|---|---|
| `cd Backend && ./mvnw verify` | Test unit và tích hợp trên MySQL thật qua Testcontainers (cần Docker), kèm ngưỡng phủ JaCoCo |
| `cd frontend && npm run check` | Lint (0 cảnh báo), Vitest, build |
| `cd e2e && npm ci && npx playwright install chromium && npm test` | E2E: đăng nhập 4 vai trò, mở các trang chính, chụp ảnh giao diện sáng, tối và điện thoại |
| `node scripts/smoke-test.mjs` | Smoke test toàn luồng nghiệp vụ trên stack Docker |
| `node scripts/a11y-check.mjs` | Kiểm tra WCAG 2.1 AA bằng axe-core |

CI chạy mỗi lần push hoặc mở PR vào `develop` và `main`: backend, frontend, dựng cả stack Docker, smoke test và E2E. CodeQL chạy hằng tuần.

## Triển khai

Production dùng thêm `docker-compose.prod.yml`: Caddy tự lấy chứng chỉ Let's Encrypt, `scripts/backup.sh` sao lưu hằng ngày. Mỗi lần merge vào `main` và CI xanh, GitHub Actions tự sao lưu và cập nhật máy chủ; nếu số phiên bản đã được nâng (`scripts/bump-version.sh`) thì gắn tag và tạo bản phát hành. `develop` chỉ chạy CI. Hướng dẫn đầy đủ về máy chủ, tên miền, `.env`, triển khai tự động, thông báo đẩy, đăng nhập bằng tài khoản trường và giám sát: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Tài liệu khác

- [`docs/TECHNICAL_REPORT.md`](docs/TECHNICAL_REPORT.md): báo cáo kỹ thuật
- [`docs/error-codes.md`](docs/error-codes.md): định dạng lỗi API
- [`docs/design/`](docs/design/) và [`docs/business/`](docs/business/): mockup giao diện và sơ đồ nghiệp vụ
- [`Plan/plan1.md`](Plan/plan1.md): kế hoạch và nhật ký các giai đoạn phát triển
- [`CONTRIBUTING.md`](CONTRIBUTING.md): quy trình nhánh và quy ước commit. Báo lỗ hổng bảo mật theo [`docs/SECURITY.md`](docs/SECURITY.md)

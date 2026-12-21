# Triển khai Taskify

Hướng dẫn chạy Taskify cho người dùng thật trên một máy chủ Linux bằng Docker Compose. HTTPS tự động (mục 3), sao lưu theo lịch (mục 4), giám sát (mục 7) và chạy nhiều instance (mục 8) đã có sẵn; chỉ còn chọn máy chủ và tên miền.

## 1. Yêu cầu

| Thành phần | Tối thiểu |
|---|---|
| Máy chủ | 2 vCPU, 4 GB RAM, 20 GB ổ đĩa (dữ liệu + file tải lên + log) |
| Phần mềm | Docker Engine 24+ với Compose v2 (`docker compose`), `git` |
| Tên miền | Một tên miền trỏ về máy chủ, ví dụ `taskify.example.edu.vn` |
| HTTPS | **Bắt buộc** ở profile `prod`: cookie phiên đăng nhập có cờ `Secure` nên trình duyệt không gửi nó qua HTTP |
| Email | Tài khoản SMTP gửi được OTP và thông báo (Gmail cần *App Password*) |

## 2. Cài đặt lần đầu

```bash
git clone https://github.com/NguyenTanSang2210/Taskify.git && cd Taskify
git checkout v1.0.0                    # triển khai từ một tag phát hành

cp .env.docker.example .env
chmod 600 .env
```

Sửa `.env` (hoặc trên Windows: `.\scripts\init-env.ps1 -Profile prod` để tự sinh secret):

| Biến | Giá trị production |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `APP_SEED_ENABLED` | `false` (không tạo tài khoản demo) |
| `JWT_SECRET` | `openssl rand -base64 48` |
| `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` | `openssl rand -base64 24` — đặt **trước** lần chạy đầu tiên; đổi sau khi volume đã tạo không có tác dụng |
| `APP_CORS_ALLOWED_ORIGINS` | `https://taskify.example.edu.vn` (đúng địa chỉ người dùng mở) |
| `APP_AUTH_REFRESH_COOKIE_SECURE` | `true` |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | thông tin SMTP thật |
| `MYSQL_HOST_PORT`, `BACKEND_HOST_PORT` | `3307`, `8081`; `MYSQL_BIND_ADDRESS` và `BACKEND_BIND_ADDRESS` giữ mặc định `127.0.0.1` — chỉ mở trên máy chủ, **không ra Internet** |
| `FRONTEND_HOST_PORT` | `127.0.0.1:5175` nếu dùng reverse proxy HTTPS ở mục 3 |

```bash
docker compose up -d --build --wait
docker compose ps                       # cả 3 container "healthy"/"running"
curl -fsS http://127.0.0.1:8081/actuator/health/readiness   # {"status":"UP"}
```

Flyway tự tạo schema ở lần khởi động đầu.

**Tài khoản Admin đầu tiên** (dữ liệu demo chỉ có ở profile `dev`): trước lần chạy đầu, đặt trong `.env`

```bash
APP_BOOTSTRAP_ADMIN_USERNAME=quantri
APP_BOOTSTRAP_ADMIN_EMAIL=quantri@truong.edu.vn
```

Khi backend khởi động mà chưa có tài khoản ADMIN nào, nó tạo tài khoản này ở trạng thái **chưa kích hoạt** và gửi mã kích hoạt tới email trên. Mở trang đăng nhập → *Kích hoạt tài khoản* → nhập mã và tự đặt mật khẩu. Không có mật khẩu nào nằm trong `.env`. Khi đã có Admin, hai biến này bị bỏ qua — xóa chúng đi sau lần chạy đầu. Kiểm tra trong log: `docker compose logs backend | grep "ADMIN đầu tiên"`.

## 2b. Cài nhanh trên VPS Ubuntu 24.04 (một máy, có HTTPS)

Đã trỏ bản ghi `A` của tên miền (và `www`) về IP máy chủ, đăng nhập bằng user có quyền `sudo` và thuộc nhóm `docker`:

```bash
git clone --branch develop https://github.com/NguyenTanSang2210/Taskify.git ~/taskify && cd ~/taskify
./scripts/prod-env.sh          # hỏi tên miền, email, Admin đầu tiên, Gmail gửi thư (mật khẩu ứng dụng); tự sinh mật khẩu MySQL, JWT
docker compose up -d --build --wait --wait-timeout 900
```

Admin đầu tiên nhận mã kích hoạt qua email. Email chưa gửi được thì lấy mã trên máy chủ: `./scripts/get-otp.sh <tên đăng nhập> ACTIVATION` (mã đăng nhập OTP: bỏ tham số thứ hai).

## 3. HTTPS

Dùng `docker-compose.prod.yml`: thêm container `taskify-caddy` ([Caddy](https://caddyserver.com)) đứng trước nginx, tự xin và gia hạn chứng chỉ Let's Encrypt. nginx không còn mở cổng ra máy chủ; chỉ Caddy nhận cổng 80 và 443.

1. Trỏ tên miền về máy chủ: bản ghi `A` (và `AAAA` nếu có IPv6) của `taskify.example.com` → IP máy chủ.
2. Mở cổng 80 và 443 trên tường lửa (Let's Encrypt kiểm tra qua cổng 80). Ví dụ với `ufw`: `ufw allow 80,443/tcp`.
3. Thêm vào `.env`:

   ```bash
   TASKIFY_DOMAIN=taskify.example.com
   ACME_EMAIL=ban@example.com        # Let's Encrypt gửi thông báo về chứng chỉ tới đây
   # mọi lệnh "docker compose" trên máy chủ dùng luôn cả hai file, không cần gõ -f
   COMPOSE_FILE=docker-compose.yml:docker-compose.prod.yml
   ```

4. Chạy:

   ```bash
   docker compose up -d --build --wait
   docker compose logs caddy | grep -i certificate   # đã lấy chứng chỉ
   curl -fsS -o /dev/null -w "%{http_code}\n" https://taskify.example.com/   # 200
   ```

`docker-compose.prod.yml` đặt luôn cho backend: profile `prod`, tắt dữ liệu demo, cookie refresh có cờ `Secure`, `APP_CORS_ALLOWED_ORIGINS=https://<TASKIFY_DOMAIN>`. Caddy thêm header HSTS, chuyển tiếp WebSocket `/ws`, gửi `X-Forwarded-For` và `X-Forwarded-Proto: https`; nginx giữ nguyên hai header này cho backend. Cấu hình Caddy ở `deploy/caddy/Caddyfile`; chứng chỉ lưu trong volume `caddy_data` (đừng xóa, nếu không Caddy phải xin lại).

Dùng proxy khác (nginx, Traefik…) thay Caddy thì proxy đó phải: chuyển tiếp WebSocket (`Upgrade`/`Connection`) cho `/ws`; gửi `X-Forwarded-For` và `X-Forwarded-Proto: https`; chỉ mở cổng 80/443.

## 4. Sao lưu và khôi phục

Dữ liệu cần sao lưu: database (volume `mysql_data`) và file tải lên (`Backend/uploads/`). Hai script làm sẵn việc này:

```bash
./scripts/backup.sh                       # → backup/taskify-db-<mốc>.sql.gz, taskify-uploads-<mốc>.tar.gz, taskify-<mốc>.sha256
./scripts/restore.sh 20261219-020000      # khôi phục bản có mốc đó (hỏi xác nhận; dừng backend trong lúc khôi phục)
```

`backup.sh` kiểm tra file dump không rỗng, ghi mã SHA-256 và xóa bản cũ hơn `BACKUP_KEEP_DAYS` ngày (mặc định 14). Chạy hằng ngày bằng cron:

```bash
crontab -e
0 2 * * * cd /opt/taskify && ./scripts/backup.sh >> backup/backup.log 2>&1
```

Chép thêm thư mục `backup/` ra ngoài máy chủ (rclone lên Google Drive/S3, hoặc rsync sang máy khác): mất máy chủ là mất luôn bản sao lưu nằm trên nó. Thử khôi phục định kỳ trên một máy khác — bản sao lưu chưa từng khôi phục thử thì chưa chắc dùng được.

## 5. Nâng cấp

```bash
# 1. Sao lưu (mục 4) — bắt buộc: migration Flyway chạy tự động khi backend khởi động
# 2. Lấy phiên bản mới
git fetch --tags && git checkout v<phiên-bản-mới>
# 3. Đọc ghi chú phát hành / Plan/reports: biến môi trường mới? migration mới?
diff <(grep -o '^[A-Z_]*' .env.docker.example | sort) <(grep -o '^[A-Z_]*' .env | sort)
# 4. Build và khởi động lại
docker compose up -d --build --wait
docker compose logs --tail=100 backend      # tìm "Successfully applied N migrations"
```

**Quay lui:** migration Flyway không tự đảo ngược. Muốn về phiên bản cũ: `git checkout v<cũ>`, khôi phục bản sao lưu vừa tạo ở bước 1 (mục 4), rồi `docker compose up -d --build`.

## 5b. Triển khai và phát hành tự động từ `main`

`develop` là nhánh làm nháp: chỉ chạy CI. Khi merge vào `main` và CI xanh, workflow [`deploy.yml`](../.github/workflows/deploy.yml) tự làm:

1. SSH vào máy chủ bằng một khóa triển khai riêng, gửi kèm đúng commit đã qua CI. Khóa này bị gắn cứng với [`scripts/deploy.sh`](../scripts/deploy.sh): chuyển checkout sang `main` đúng commit đó (commit phải nằm trên `main` và chứa bản đang chạy; máy chủ đã chạy bản mới hơn thì bỏ qua), build image mới trong khi bản cũ vẫn chạy, sao lưu (`scripts/backup.sh`) ngay trước khi thay, rồi thay container, chờ healthy và nạp lại nginx.
2. Kiểm tra trang thật (giao diện và API) trả lời bình thường.
3. Chỉ khi số phiên bản trong `Backend/pom.xml` lớn hơn tag mới nhất: gắn tag `vX.Y.Z` vào commit vừa triển khai và tạo GitHub Release ([`scripts/release-notes.sh`](../scripts/release-notes.sh)). Ghi chú phát hành lấy từ mục tương ứng trong `CHANGELOG.md`, không có thì liệt kê các commit.

Phát hành phiên bản mới là việc bạn chủ động: merge nào không nâng số thì máy chủ vẫn cập nhật, nhưng không có tag hay bản phát hành mới. Khi muốn ra bản mới, trên `develop` chạy `./scripts/bump-version.sh 1.1.0` (sửa số trong `pom.xml`, `package.json` và thêm mục `## [1.1.0]` vào `CHANGELOG.md`), ghi nội dung mục đó, commit, rồi merge vào `main`. Gợi ý chọn số: sửa lỗi → `1.0.1`, thêm chức năng → `1.1.0`, thay đổi lớn không tương thích → `2.0.0`.

Triển khai lỗi ở bước nào thì dừng ở bước đó, không tạo bản phát hành. Build lỗi thì bản đang chạy giữ nguyên. Lúc thay container, trang ngừng khoảng một phút trong khi backend khởi động; nếu container mới không lên được (vd. migration lỗi), trang ngừng tới khi xử lý tay. Log của workflow in sẵn 4 lệnh theo thứ tự: xem log, dừng backend, khôi phục bản sao lưu vừa tạo (`scripts/restore.sh` xóa hẳn database rồi nạp lại), chạy lại bản trước. Có thể chạy lại ở tab **Actions → Deploy production → Run workflow** (chọn `main`).

### Cài đặt một lần

Trên máy chủ, đăng nhập bằng user `taskify` (user chạy Docker, không phải `root`):

```bash
# 1. Lấy scripts/deploy.sh về máy chủ (làm TRƯỚC khi merge develop vào main lần đầu)
cd ~/taskify && git pull

# 2. Tạo khóa triển khai riêng, không đặt passphrase (GitHub Actions dùng không người trông)
ssh-keygen -t ed25519 -N "" -C "github-actions-deploy" -f ~/.ssh/taskify_deploy

# 3. Cho phép khóa này đăng nhập, nhưng chỉ được chạy deploy.sh: không shell, không chuyển tiếp cổng
echo "restrict,command=\"$HOME/taskify/scripts/deploy.sh\" $(cat ~/.ssh/taskify_deploy.pub)" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

# 4. In dòng known_hosts của máy chủ (thay 123.30.48.44 bằng IP máy chủ của bạn)
awk '{print "123.30.48.44", $1, $2}' /etc/ssh/ssh_host_ed25519_key.pub

# 5. In khóa riêng để chép vào GitHub, chép xong thì xóa khỏi máy chủ
cat ~/.ssh/taskify_deploy
rm ~/.ssh/taskify_deploy
```

Trên GitHub: repo → **Settings → Secrets and variables → Actions → New repository secret**, thêm 4 secret:

| Tên | Giá trị |
|---|---|
| `DEPLOY_HOST` | IP máy chủ, vd. `123.30.48.44` |
| `DEPLOY_USER` | `taskify` |
| `DEPLOY_SSH_KEY` | toàn bộ nội dung in ra ở bước 5, gồm cả dòng `-----BEGIN OPENSSH PRIVATE KEY-----` và `-----END OPENSSH PRIVATE KEY-----` |
| `DEPLOY_KNOWN_HOSTS` | dòng in ra ở bước 4 |

Cấu hình SSH của máy chủ giữ nguyên: chỉ đăng nhập bằng khóa, không cho `root`. Khóa triển khai không mở được shell, nên lộ khóa thì kẻ gian cũng chỉ chạy lại được một lần triển khai `main`. Muốn thu hồi: xóa dòng có `github-actions-deploy` trong `~/.ssh/authorized_keys` và xóa secret `DEPLOY_SSH_KEY`.

## 6. Vận hành hằng ngày

| Việc | Lệnh / nơi xem |
|---|---|
| Trạng thái | `docker compose ps`, `GET /actuator/health/readiness` (`/actuator/health` tổng còn gồm kết nối SMTP: DOWN ở đó mà readiness UP nghĩa là email đang lỗi) |
| Phiên bản đang chạy | `GET /actuator/info` |
| Số liệu & cảnh báo | Grafana / Prometheus (mục 7) |
| Chạy nhiều instance | mục 8 |
| Log backend (JSON, có `requestId`) | `docker compose logs -f backend`; file xoay vòng trong volume `backend_logs` |
| Tra một lỗi người dùng báo | Lấy `requestId` trong body lỗi (hoặc header `X-Request-Id`) rồi `docker compose logs backend \| grep <requestId>` |
| Mở khóa tài khoản bị khóa do nhập sai mật khẩu | Tự mở sau thời gian khóa; hoặc Admin đặt lại mật khẩu |
| Lấy OTP khi email lỗi (khẩn cấp) | `.\scripts\get-otp.ps1 <username>` (đọc bảng `otp_tokens`) |

## 7. Giám sát (Prometheus + Grafana)

```bash
# .env: METRICS_TOKEN=$(openssl rand -hex 32)   GRAFANA_ADMIN_PASSWORD=<mật khẩu>
docker compose --profile monitoring up -d
```

| Thành phần | Địa chỉ (chỉ trên máy chủ) | Ghi chú |
|---|---|---|
| Prometheus | http://127.0.0.1:9090 | thu `/actuator/prometheus` của backend mỗi 15 giây, giữ 30 ngày; *Alerts* hiện các cảnh báo |
| Grafana | http://127.0.0.1:3000 | đăng nhập `admin` / `GRAFANA_ADMIN_PASSWORD`; dashboard *Taskify — Tổng quan vận hành* mở sẵn |

- Dashboard: CSDL / backend lên hay xuống, số kết nối WebSocket, email gửi lỗi, request/giây, độ trễ p95, tỉ lệ 5xx, 5 đường dẫn chậm nhất, heap JVM, kết nối CSDL đang dùng.
- Cảnh báo (`monitoring/prometheus/alerts.yml`): backend không trả lời, CSDL mất kết nối, 5xx > 1% trong 5 phút, > 5 email lỗi trong 15 phút, p95 > 1 giây trong 10 phút. Muốn nhận cảnh báo qua email/Slack: thêm Alertmanager (chưa cấu hình sẵn).
- `/actuator/prometheus` chỉ trả số liệu khi có header `X-Metrics-Token` đúng `METRICS_TOKEN`; để trống token là tắt hẳn endpoint. Xem từ xa: dùng SSH tunnel (`ssh -L 3000:127.0.0.1:3000 may-chu`), không mở cổng 9090/3000 ra Internet.

## 7b. Thông báo đẩy và cài ứng dụng (P5-C1)

Taskify cài được lên điện thoại / máy tính như một ứng dụng (cần HTTPS). Thông báo đẩy cần thêm một cặp khóa VAPID:

```bash
node scripts/gen-vapid.mjs   # in ra PUSH_VAPID_PUBLIC_KEY=... và PUSH_VAPID_PRIVATE_KEY=...
# dán hai dòng vào .env, thêm PUSH_SUBJECT=mailto:<email quản trị>, rồi: docker compose up -d backend
```

- Để trống hai khóa là tắt thông báo đẩy; thông báo trong ứng dụng và email vẫn chạy như cũ.
- Người dùng bật trong Hồ sơ → Thông báo → "Bật thông báo" trên từng thiết bị. Trên iPhone (iOS 16.4 trở lên) phải thêm Taskify vào Màn hình chính trước.
- Giữ nguyên khóa sau khi đã dùng: đổi khóa thì mọi thiết bị phải bật lại. Khóa riêng là bí mật, không đưa lên Git.
- Máy chủ chỉ gửi tới dịch vụ đẩy của trình duyệt (Google, Mozilla, Apple, Microsoft) qua HTTPS cổng 443; tường lửa chiều ra cần cho phép.

## 7c. Đăng nhập bằng tài khoản trường (P5-C3)

Taskify nhận đăng nhập qua chuẩn OpenID Connect, dùng được với Google Workspace, Microsoft Entra ID (Office 365) hoặc cổng đăng nhập riêng của trường (Keycloak…). Chỉ ghép với tài khoản Taskify đã có, theo email; không tự tạo tài khoản mới.

1. Nhờ bộ phận CNTT của trường (hoặc tự làm nếu bạn quản trị) tạo một ứng dụng web, khai **Redirect URI** là `https://<tên miền Taskify>/login/sso`.
2. Điền vào `.env` rồi `docker compose up -d backend`:

```bash
SSO_ISSUER=https://login.microsoftonline.com/<mã tenant>/v2.0   # Google: https://accounts.google.com
SSO_CLIENT_ID=<client id>
SSO_CLIENT_SECRET=<client secret>
SSO_DISPLAY_NAME=Tài khoản Trường ĐH ...                       # chữ trên nút đăng nhập
SSO_EMAIL_DOMAIN=truong.edu.vn                                 # nên đặt: chỉ nhận email của trường
```

- Email trong tài khoản Taskify phải trùng email tài khoản trường (sửa ở trang quản trị người dùng nếu khác).
- Không đặt `SSO_EMAIL_DOMAIN` thì chỉ nhận email mà máy chủ đăng nhập xác nhận đã xác minh (`email_verified`).
- Quản trị và giảng viên vẫn nhập mã OTP sau khi đăng nhập bằng tài khoản trường, như khi dùng mật khẩu.
- Đăng nhập bằng mật khẩu vẫn dùng được song song.

## 8. Chạy nhiều instance backend (P4-10)

Một instance đủ cho một khoa/trường cỡ vừa. Cần chịu tải cao hơn hoặc muốn nâng cấp không gián đoạn thì chạy 2 instance sau nginx trên cùng máy chủ ([ADR-0011](adr/0011-chay-nhieu-instance.md)):

```bash
# .env: APP_REALTIME_RELAY_PASSCODE=$(openssl rand -hex 24)
docker compose -f docker-compose.yml -f docker-compose.scale.yml up -d --build --wait
# đang chạy 1 instance rồi chuyển sang 2: tạo lại frontend để nginx thấy instance mới
docker compose -f docker-compose.yml -f docker-compose.scale.yml up -d --force-recreate --no-deps frontend
```

| Thành phần | Vai trò |
|---|---|
| `rabbitmq` (plugin STOMP) | Chuyển sự kiện realtime giữa các instance; giao diện quản lý http://127.0.0.1:15672 (`taskify` / `APP_REALTIME_RELAY_PASSCODE`) |
| `backend-2` | Instance thứ hai, cùng tên mạng `backend` → nginx chia tải round-robin; khởi động sau `backend` (migration, tạo Admin đầu tiên chỉ chạy một lần) |
| Bảng `shedlock` | Mỗi job định kỳ (nhắc hạn, email tổng hợp, dọn dữ liệu) chỉ chạy trên một instance |
| Bảng `rate_limit_windows` | Giới hạn tần suất đăng nhập/OTP tính chung cho mọi instance (`APP_RATE_LIMIT_STORE=jdbc`) |

- Prometheus tự thấy mọi instance (tìm qua DNS tên `backend`); cảnh báo `TaskifyRealtimeBrokerDown` khi backend mất kết nối RabbitMQ.
- Mất RabbitMQ: đăng nhập và mọi thao tác vẫn chạy, chỉ thông báo realtime tạm dừng; backend tự nối lại khi RabbitMQ chạy lại. `/actuator/health` (Admin) có mục `realtimeBroker`.
- WebSocket đi qua nginx bằng kết nối WebSocket thật; trình duyệt quá cũ phải dùng SockJS dạng XHR thì cần "sticky session" (`ip_hash` ở nginx).
- Các instance ở **nhiều máy** khác nhau: thư mục `Backend/uploads` phải là ổ dùng chung (NFS…), và đặt RabbitMQ/MySQL ở nơi mọi máy cùng truy cập.

## 9. Checklist trước khi mở cho người dùng

- [ ] Truy cập qua `https://`; `http://` chuyển hướng sang HTTPS.
- [ ] Cổng 3307/8081 không truy cập được từ bên ngoài (`nmap` từ máy khác).
- [ ] `.env` quyền `600`, không nằm trong git; `JWT_SECRET` và mật khẩu DB là giá trị ngẫu nhiên mới.
- [ ] `APP_SEED_ENABLED=false`; không còn tài khoản demo (`student`, `lecturer`…).
- [ ] Gửi thử OTP và email quên mật khẩu tới hộp thư thật.
- [ ] Sao lưu chạy theo lịch và đã khôi phục thử thành công.
- [ ] Đăng nhập 4 vai trò, tải lại trang không bị đăng xuất, thông báo realtime hoạt động.

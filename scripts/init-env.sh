#!/usr/bin/env bash
# Bản bash của init-env.ps1 (Linux, macOS, Git Bash/WSL trên Windows).
# Tạo .env (Docker Compose) và Backend/.env (chạy backend local) với JWT_SECRET và mật khẩu MySQL
# NGẪU NHIÊN. Không ghi đè file đã có, trừ khi thêm --force.
#
#   ./scripts/init-env.sh                       # profile dev + dữ liệu demo
#   ./scripts/init-env.sh --profile prod
#   ./scripts/init-env.sh --otp-email ban@gmail.com
#   ./scripts/init-env.sh --force               # CẨN THẬN: mật khẩu mới không khớp volume MySQL đã tạo
set -euo pipefail

PROFILE="dev"
OTP_EMAIL=""
FORCE=0
SKIP_BACKEND_ENV=0

while [ $# -gt 0 ]; do
  case "$1" in
    --profile) PROFILE="${2:-}"; shift 2 ;;
    --otp-email) OTP_EMAIL="${2:-}"; shift 2 ;;
    --force) FORCE=1; shift ;;
    --skip-backend-env) SKIP_BACKEND_ENV=1; shift ;;
    -h|--help) sed -n 2,10p "$0"; exit 0 ;;
    *) echo "Tham số không hợp lệ: $1" >&2; exit 2 ;;
  esac
done
case "$PROFILE" in dev|prod) ;; *) echo "--profile chỉ nhận dev hoặc prod" >&2; exit 2 ;; esac

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE="$ROOT_DIR/.env.docker.example"
ENV_FILE="$ROOT_DIR/.env"
BACKEND_TEMPLATE="$ROOT_DIR/Backend/.env.example"
BACKEND_ENV="$ROOT_DIR/Backend/.env"

[ -f "$TEMPLATE" ] || { echo "Không thấy file mẫu: $TEMPLATE" >&2; exit 1; }

# Chuỗi ngẫu nhiên từ bộ sinh số mật mã của hệ điều hành
random_base64() { head -c "$1" /dev/urandom | base64 | tr -d '\n'; }
# (tr bị ngắt bằng SIGPIPE khi head đủ ký tự: bình thường, không coi là lỗi dưới pipefail)
random_alnum() { (LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom 2>/dev/null || true) | head -c "$1"; }

# set_env_values <file mẫu> KEY=VALUE ... : thay giá trị các khóa đã có, thêm khóa còn thiếu ở cuối
set_env_values() {
  local template="$1"; shift
  awk -v pairs="$(printf '%s\n' "$@")" '
    BEGIN { n = split(pairs, arr, "\n"); for (i = 1; i <= n; i++) if (arr[i] != "") { k = substr(arr[i], 1, index(arr[i], "=") - 1); v[k] = substr(arr[i], index(arr[i], "=") + 1); order[++m] = k } }
    /^[[:space:]]*[A-Z0-9_]+[[:space:]]*=/ { k = $0; sub(/^[[:space:]]*/, "", k); sub(/[[:space:]]*=.*/, "", k); if (k in v) { print k "=" v[k]; seen[k] = 1; next } }
    { print }
    END { first = 1; for (i = 1; i <= m; i++) if (!(order[i] in seen)) { if (first) { print ""; first = 0 } print order[i] "=" v[order[i]] } }
  ' "$template"
}

read_env_value() { { grep -E "^[[:space:]]*$2[[:space:]]*=" "$1" || true; } | tail -n 1 | sed -E 's/^[^=]*=[[:space:]]*//'; }

JWT_SECRET="$(random_base64 48)"
MYSQL_PASSWORD="$(random_alnum 24)"
MYSQL_ROOT_PASSWORD="$(random_alnum 24)"
# Mật khẩu chung của tài khoản demo (chỉ profile dev seed); xem trong .env khi cần đăng nhập thử
DEMO_PASSWORD="$(random_alnum 16)"
MYSQL_HOST_PORT="3307"
if [ "$PROFILE" = "dev" ]; then SEED="true"; COOKIE_SECURE="false"; else SEED="false"; COOKIE_SECURE="true"; fi

# ------------------------------------------------------------ .env (Docker Compose)
if [ -f "$ENV_FILE" ] && [ "$FORCE" -eq 0 ]; then
  echo "• .env đã tồn tại — giữ nguyên (thêm --force nếu muốn tạo lại)."
  # đọc lại để Backend/.env (nếu chưa có) dùng đúng thông tin đang chạy
  v="$(read_env_value "$ENV_FILE" JWT_SECRET)"; [ -n "$v" ] && JWT_SECRET="$v"
  v="$(read_env_value "$ENV_FILE" MYSQL_PASSWORD)"; [ -n "$v" ] && MYSQL_PASSWORD="$v"
  v="$(read_env_value "$ENV_FILE" MYSQL_HOST_PORT)"; [ -n "$v" ] && MYSQL_HOST_PORT="$v"
  v="$(read_env_value "$ENV_FILE" APP_SEED_DEMO_PASSWORD)"
  if [ -n "$v" ]; then
    DEMO_PASSWORD="$v"
  elif [ "$(read_env_value "$ENV_FILE" SPRING_PROFILES_ACTIVE)" = "dev" ]; then
    # .env cũ (trước khi bỏ mật khẩu demo cố định): bổ sung mật khẩu demo ngẫu nhiên
    printf '\nAPP_SEED_DEMO_PASSWORD=%s\n' "$DEMO_PASSWORD" >> "$ENV_FILE"
    echo "✓ Đã thêm APP_SEED_DEMO_PASSWORD ngẫu nhiên vào .env."
  fi
else
  pairs=(
    "SPRING_PROFILES_ACTIVE=$PROFILE"
    "APP_SEED_ENABLED=$SEED"
    "JWT_SECRET=$JWT_SECRET"
    "MYSQL_PASSWORD=$MYSQL_PASSWORD"
    "MYSQL_ROOT_PASSWORD=$MYSQL_ROOT_PASSWORD"
    # dev chạy qua http:// (kể cả IP LAN) → cookie refresh không đặt Secure; prod bắt buộc HTTPS
    "APP_AUTH_REFRESH_COOKIE_SECURE=$COOKIE_SECURE"
  )
  [ -n "$OTP_EMAIL" ] && pairs+=("APP_SEED_OTP_EMAIL=$OTP_EMAIL")
  [ "$PROFILE" = "dev" ] && pairs+=("APP_SEED_DEMO_PASSWORD=$DEMO_PASSWORD")
  (umask 077; set_env_values "$TEMPLATE" "${pairs[@]}" > "$ENV_FILE")
  echo "✓ Đã tạo .env (profile=$PROFILE) với JWT_SECRET và mật khẩu MySQL ngẫu nhiên."
fi

# ------------------------------------------------------------ Backend/.env (chạy local)
if [ "$SKIP_BACKEND_ENV" -eq 0 ]; then
  if [ -f "$BACKEND_ENV" ] && [ "$FORCE" -eq 0 ]; then
    echo "• Backend/.env đã tồn tại — giữ nguyên."
  elif [ -f "$BACKEND_TEMPLATE" ]; then
    pairs=(
      "SPRING_PROFILES_ACTIVE=$PROFILE"
      "DB_URL=jdbc:mysql://localhost:$MYSQL_HOST_PORT/doan_ltmmt?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
      "DB_USERNAME=ktpm"
      "DB_PASSWORD=$MYSQL_PASSWORD"
      "JWT_SECRET=$JWT_SECRET"
      "APP_SEED_ENABLED=$SEED"
    )
    [ -n "$OTP_EMAIL" ] && pairs+=("APP_SEED_OTP_EMAIL=$OTP_EMAIL")
    [ "$PROFILE" = "dev" ] && pairs+=("APP_SEED_DEMO_PASSWORD=$DEMO_PASSWORD")
    (umask 077; set_env_values "$BACKEND_TEMPLATE" "${pairs[@]}" > "$BACKEND_ENV")
    echo "✓ Đã tạo Backend/.env (nối MySQL của compose ở localhost:$MYSQL_HOST_PORT)."
  fi
fi

echo
echo "Tiếp theo:"
echo "  docker compose up -d --build --wait   # hoặc: make up"
echo "  (đổi MYSQL_PASSWORD sau khi volume MySQL đã tạo sẽ KHÔNG có tác dụng — muốn đổi phải xóa volume: docker compose down -v)"

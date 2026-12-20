#!/usr/bin/env bash
# Điền cấu hình production vào .env trên máy chủ (hỏi từng giá trị, mật khẩu Gmail gõ không hiện).
#
#   ./scripts/prod-env.sh
#
# Chưa có .env thì tạo trước bằng init-env.sh --profile prod (JWT_SECRET, mật khẩu MySQL ngẫu nhiên).
# Chạy lại bất cứ lúc nào để đổi giá trị; các khóa khác trong .env giữ nguyên.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
ENV_FILE="$ROOT_DIR/.env"

if [ ! -f "$ENV_FILE" ]; then
  ./scripts/init-env.sh --profile prod --skip-backend-env
fi

# set_kv KHÓA GIÁ_TRỊ: thay dòng KHÓA=... nếu có (kể cả dòng đang bị comment "# KHÓA="), không thì thêm cuối file
set_kv() {
  local key="$1" value="$2" tmp
  tmp="$(mktemp)"
  KEY="$key" VALUE="$value" awk '
    BEGIN { k = ENVIRON["KEY"]; v = ENVIRON["VALUE"]; done = 0 }
    $0 ~ "^[[:space:]]*#?[[:space:]]*" k "=" && !done { print k "=" v; done = 1; next }
    { print }
    END { if (!done) print k "=" v }
  ' "$ENV_FILE" > "$tmp"
  cat "$tmp" > "$ENV_FILE"
  rm -f "$tmp"
}

ask() { # ask "câu hỏi" "regex" -> in giá trị hợp lệ
  local prompt="$1" pattern="$2" value
  while true; do
    read -r -p "$prompt" value
    value="$(printf '%s' "$value" | tr -d '[:space:]')"
    if [[ "$value" =~ $pattern ]]; then printf '%s' "$value"; return; fi
    echo "  Giá trị chưa hợp lệ, nhập lại." >&2
  done
}

EMAIL_RE='^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'

echo "== Cấu hình production cho Taskify =="
DOMAIN="$(ask 'Tên miền (vd. taskifyvn.id.vn): ' '^[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')"
ACME="$(ask "Email nhận thông báo chứng chỉ HTTPS (Let's Encrypt): " "$EMAIL_RE")"
ADMIN_USER="$(ask 'Tên đăng nhập của Admin đầu tiên (chữ, số, . _ -): ' '^[A-Za-z0-9._-]{3,50}$')"
ADMIN_EMAIL="$(ask 'Email của Admin đầu tiên (nhận mã kích hoạt): ' "$EMAIL_RE")"
MAIL_USER="$(ask 'Gmail dùng để gửi thư của hệ thống: ' "$EMAIL_RE")"
while true; do
  read -r -s -p "Mật khẩu ứng dụng của Gmail đó (16 ký tự, không hiện khi gõ): " MAIL_PASS; echo
  MAIL_PASS="$(printf '%s' "$MAIL_PASS" | tr -d '[:space:]')"
  [ "${#MAIL_PASS}" -ge 8 ] && break
  echo "  Mật khẩu ứng dụng quá ngắn, nhập lại." >&2
done

set_kv TASKIFY_DOMAIN "$DOMAIN"
set_kv ACME_EMAIL "$ACME"
set_kv COMPOSE_FILE "docker-compose.yml:docker-compose.prod.yml"
set_kv SPRING_PROFILES_ACTIVE "prod"
set_kv APP_SEED_ENABLED "false"
set_kv APP_AUTH_REFRESH_COOKIE_SECURE "true"
set_kv APP_BOOTSTRAP_ADMIN_USERNAME "$ADMIN_USER"
set_kv APP_BOOTSTRAP_ADMIN_EMAIL "$ADMIN_EMAIL"
set_kv MAIL_HOST "smtp.gmail.com"
set_kv MAIL_PORT "587"
set_kv MAIL_USERNAME "$MAIL_USER"
set_kv MAIL_PASSWORD "$MAIL_PASS"
chmod 600 "$ENV_FILE"

echo
echo "✓ Đã ghi .env: https://$DOMAIN, Admin đầu tiên '$ADMIN_USER' <$ADMIN_EMAIL>, gửi thư bằng $MAIL_USER."
echo "Tiếp theo: docker compose up -d --build --wait --wait-timeout 900"

#!/usr/bin/env bash
# Lấy mã OTP mới nhất (chưa dùng) của một tài khoản từ MySQL trong Docker — dùng khi email chưa gửi được.
#
#   ./scripts/get-otp.sh admin                 # mã đăng nhập (mặc định)
#   ./scripts/get-otp.sh quantri ACTIVATION    # mã kích hoạt tài khoản
#   ./scripts/get-otp.sh sv001 RESET_PASSWORD  # mã đặt lại mật khẩu
set -euo pipefail

USERNAME="${1:-}"
PURPOSE="${2:-LOGIN}"
[[ "$USERNAME" =~ ^[A-Za-z0-9._@+-]{1,60}$ ]] || { echo "Cách dùng: $0 <tên đăng nhập> [LOGIN|ACTIVATION|RESET_PASSWORD]" >&2; exit 2; }
case "$PURPOSE" in LOGIN|ACTIVATION|RESET_PASSWORD) ;; *) echo "Mục đích chỉ nhận LOGIN, ACTIVATION, RESET_PASSWORD" >&2; exit 2 ;; esac

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_NAME="$(grep -E '^MYSQL_DATABASE=' "$ROOT_DIR/.env" 2>/dev/null | tail -n 1 | cut -d= -f2- || true)"
DB_NAME="${DB_NAME:-doan_ltmmt}"

docker exec "${DB_CONTAINER:-taskify-db}" sh -c "MYSQL_PWD=\"\$MYSQL_ROOT_PASSWORD\" mysql -uroot $DB_NAME -e \"SELECT o.code AS ma, o.expires_at AS het_han FROM otp_tokens o JOIN users u ON u.id = o.user_id WHERE u.username = '$USERNAME' AND o.used = 0 AND o.purpose = '$PURPOSE' ORDER BY o.id DESC LIMIT 1\""

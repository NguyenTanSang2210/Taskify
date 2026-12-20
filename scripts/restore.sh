#!/usr/bin/env bash
# Khôi phục Taskify từ một bản sao lưu của scripts/backup.sh.
#
#   ./scripts/restore.sh 20261219-020000          # mốc thời gian trong tên file sao lưu
#   ./scripts/restore.sh 20261219-020000 --yes    # không hỏi xác nhận
#
# Ghi đè TOÀN BỘ database hiện tại và thư mục Backend/uploads (thư mục cũ được giữ lại dạng uploads.before-<mốc>).
set -euo pipefail

TS="${1:-}"
ASSUME_YES="${2:-}"
[ -n "$TS" ] || { echo "Cách dùng: $0 <mốc thời gian, vd. 20261219-020000> [--yes]" >&2; exit 2; }
[[ "$TS" =~ ^[0-9]{8}-[0-9]{4,6}$ ]] || { echo "Mốc thời gian không hợp lệ: $TS" >&2; exit 2; }

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
BACKUP_DIR="${BACKUP_DIR:-$ROOT_DIR/backup}"
DB_CONTAINER="${DB_CONTAINER:-taskify-db}"
DB_NAME="$(grep -E '^MYSQL_DATABASE=' .env 2>/dev/null | tail -n 1 | cut -d= -f2- || true)"
DB_NAME="${DB_NAME:-doan_ltmmt}"
db_file="$BACKUP_DIR/taskify-db-$TS.sql.gz"
uploads_file="$BACKUP_DIR/taskify-uploads-$TS.tar.gz"
sums_file="$BACKUP_DIR/taskify-$TS.sha256"

[ -f "$db_file" ] || { echo "Không thấy $db_file" >&2; exit 1; }
[ -f "$uploads_file" ] || { echo "Không thấy $uploads_file" >&2; exit 1; }
if [ -f "$sums_file" ]; then (cd "$BACKUP_DIR" && sha256sum -c "$(basename "$sums_file")"); fi

if [ "$ASSUME_YES" != "--yes" ]; then
  read -r -p "Ghi đè database '$DB_NAME' và Backend/uploads bằng bản $TS? Gõ 'khoi phuc' để tiếp tục: " answer
  [ "$answer" = "khoi phuc" ] || { echo "Đã hủy."; exit 1; }
fi

# Dừng backend (mọi instance) để không có ghi mới trong lúc khôi phục
backends="$(docker ps --format '{{.Names}}' | grep -E '^taskify-backend(-[0-9]+)?$' || true)"
[ -n "$backends" ] && docker stop $backends

echo "Khôi phục database..."
[[ "$DB_NAME" =~ ^[A-Za-z0-9_]+$ ]] || { echo "Tên database không hợp lệ: $DB_NAME" >&2; exit 1; }
# Xóa hẳn database trước khi nạp, để bảng do migration mới tạo sau lúc sao lưu không còn sót lại.
# Quyền của user ứng dụng trên database này vẫn giữ (MySQL không xóa quyền khi DROP DATABASE).
{ echo "DROP DATABASE IF EXISTS \`$DB_NAME\`;"; gzip -dc "$db_file"; } \
  | docker exec -i "$DB_CONTAINER" sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'

echo "Khôi phục file tải lên..."
if [ -d Backend/uploads ]; then mv Backend/uploads "Backend/uploads.before-$TS"; fi
tar -xzf "$uploads_file" -C Backend

[ -n "$backends" ] && docker start $backends
echo "Xong. Thư mục upload cũ (nếu có): Backend/uploads.before-$TS — xóa khi đã kiểm tra hệ thống chạy đúng."

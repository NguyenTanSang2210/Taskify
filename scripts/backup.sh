#!/usr/bin/env bash
# Sao lưu Taskify: database MySQL (mysqldump, nén gzip) + thư mục file tải lên (Backend/uploads).
# Chạy trên máy chủ, ở thư mục repo, khi stack Docker đang chạy:
#
#   ./scripts/backup.sh
#
# Hằng ngày bằng cron (2 giờ sáng), ví dụ:
#   0 2 * * * cd /opt/taskify && ./scripts/backup.sh >> backup/backup.log 2>&1
#
# Biến môi trường (tùy chọn):
#   BACKUP_DIR        thư mục lưu (mặc định ./backup)
#   BACKUP_KEEP_DAYS  xóa bản sao lưu cũ hơn số ngày này (mặc định 14; 0 = không xóa)
#   DB_CONTAINER      container MySQL (mặc định taskify-db)
#
# Nên chép thêm thư mục sao lưu ra ngoài máy chủ (rclone, rsync...): mất máy chủ là mất cả bản sao lưu.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

BACKUP_DIR="${BACKUP_DIR:-$ROOT_DIR/backup}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
DB_CONTAINER="${DB_CONTAINER:-taskify-db}"
DB_NAME="$(grep -E '^MYSQL_DATABASE=' .env 2>/dev/null | tail -n 1 | cut -d= -f2- || true)"
DB_NAME="${DB_NAME:-doan_ltmmt}"
TS="$(date +%Y%m%d-%H%M%S)"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

db_file="$BACKUP_DIR/taskify-db-$TS.sql.gz"
uploads_file="$BACKUP_DIR/taskify-uploads-$TS.tar.gz"

echo "[$(date '+%F %T')] Sao lưu database $DB_NAME từ $DB_CONTAINER..."
# Mật khẩu root đọc từ biến môi trường trong container, không nằm trên dòng lệnh của máy chủ
(umask 077; docker exec "$DB_CONTAINER" sh -c \
  "MYSQL_PWD=\"\$MYSQL_ROOT_PASSWORD\" mysqldump -uroot --single-transaction --routines --triggers --no-tablespaces --databases $DB_NAME" \
  | gzip -9 > "$db_file")
# File nén rỗng hoặc hỏng = sao lưu thất bại
if ! gzip -t "$db_file" || [ "$(gzip -dc "$db_file" | head -c 1024 | wc -c)" -eq 0 ]; then
  echo "Sao lưu database thất bại: $db_file rỗng hoặc hỏng" >&2
  rm -f "$db_file"
  exit 1
fi

echo "[$(date '+%F %T')] Sao lưu file tải lên..."
mkdir -p Backend/uploads
(umask 077; tar -czf "$uploads_file" -C Backend uploads)

(cd "$BACKUP_DIR" && sha256sum "$(basename "$db_file")" "$(basename "$uploads_file")" > "taskify-$TS.sha256")

if [ "$KEEP_DAYS" -gt 0 ]; then
  # chỉ xóa đúng các file sao lưu của Taskify trong BACKUP_DIR
  find "$BACKUP_DIR" -maxdepth 1 -type f -name 'taskify-*' -mtime +"$KEEP_DAYS" -print -delete
fi

echo "[$(date '+%F %T')] Xong: $(basename "$db_file") ($(du -h "$db_file" | cut -f1)), $(basename "$uploads_file") ($(du -h "$uploads_file" | cut -f1))"

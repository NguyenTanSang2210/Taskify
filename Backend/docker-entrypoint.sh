#!/bin/sh
# Khởi động backend bằng user thường "taskify" (uid 10001), không chạy Java bằng root.
# Bước root duy nhất: trao quyền thư mục dữ liệu cho user đó. Thư mục uploads thường là bind mount
# (./Backend/uploads) do Docker tạo với chủ là root, và volume log cũ từng được ghi bằng root.
set -e

APP_UID=10001

if [ "$(id -u)" = "0" ]; then
  for dir in /app/uploads /app/logs; do
    mkdir -p "$dir"
    # chỉ chown khi chủ sở hữu khác: tránh duyệt lại toàn bộ file mỗi lần khởi động.
    # Ổ đĩa Windows (Docker Desktop) có thể không cho chown nhưng vẫn ghi được, nên không dừng ở lỗi này.
    if [ "$(stat -c %u "$dir")" != "$APP_UID" ]; then
      chown -R taskify:taskify "$dir" 2>/dev/null || echo "Cảnh báo: không đổi được chủ sở hữu $dir" >&2
    fi
  done
  # shellcheck disable=SC2086 # JAVA_OPTS cố ý tách thành nhiều tham số
  exec setpriv --reuid=taskify --regid=taskify --init-groups java $JAVA_OPTS -jar /app/app.jar "$@"
fi

# shellcheck disable=SC2086
exec java $JAVA_OPTS -jar /app/app.jar "$@"

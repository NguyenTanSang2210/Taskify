#!/usr/bin/env bash
# Triển khai nhánh main trên máy chủ production.
#
# GitHub Actions (.github/workflows/deploy.yml) gọi script này qua SSH bằng khóa triển khai riêng,
# kèm mã commit đã qua CI: "deploy <sha 40 ký tự>". Khóa được gắn cứng với script trong
# ~/.ssh/authorized_keys (restrict,command="..."), nên chỉ chạy được đúng việc này, không mở được shell.
# Cách cài: docs/DEPLOYMENT.md, mục 5b.
#
# Chạy tay trên máy chủ:  ./scripts/deploy.sh            (bản mới nhất của main)
#                         ./scripts/deploy.sh <sha>      (đúng commit đó, phải nằm trên main)
#
# Các bước: khóa chống chạy chồng → chuyển sang main đúng commit cần triển khai (commit phải nằm trên
# main và chứa bản đang chạy) → build image mới trong khi bản cũ vẫn chạy → sao lưu ngay trước khi thay
# (scripts/backup.sh) → thay container, chờ healthy → nạp lại nginx → in phiên bản.
# - Build lỗi: trả code về commit cũ, bản đang chạy không bị đụng tới.
# - Container mới không lên được (vd. migration lỗi): trang ngừng phục vụ cho tới khi xử lý tay.
#   Script in sẵn lệnh quay về commit cũ và khôi phục bản sao lưu vừa tạo.
set -euo pipefail

# Gói toàn bộ vào hàm: bash đọc hết script trước khi chạy, nên git đổi chính file này giữa chừng không sao.
main() {
  local root branch target requested before backend_port
  root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  cd "$root"
  branch="${DEPLOY_BRANCH:-main}"

  # Mã commit: qua SSH lấy từ lệnh gửi kèm (SSH_ORIGINAL_COMMAND), chạy tay lấy từ tham số.
  requested="${SSH_ORIGINAL_COMMAND:-${1:-}}"
  requested="${requested#deploy}"
  requested="${requested# }"
  target=""
  if [ -n "$requested" ]; then
    if [[ ! "$requested" =~ ^[0-9a-f]{40}$ ]]; then
      echo "Tham số không hợp lệ: cần đúng một mã commit 40 ký tự." >&2
      exit 2
    fi
    target="$requested"
  fi

  exec 9>"/tmp/taskify-deploy.lock"
  if ! flock -n 9; then
    echo "Đang có một lần triển khai khác chạy, dừng." >&2
    exit 1
  fi

  log() { echo "[$(date '+%F %T')] $*"; }

  if [ ! -f .env ]; then
    echo "Không thấy $root/.env (chạy scripts/prod-env.sh trước)." >&2
    exit 1
  fi
  if ! git diff --quiet || ! git diff --cached --quiet; then
    echo "Thư mục repo trên máy chủ có thay đổi chưa commit, dừng để không ghi đè:" >&2
    git status --short >&2
    exit 1
  fi

  log "Kéo code mới nhất của nhánh $branch..."
  git fetch --prune origin "+refs/heads/$branch:refs/remotes/origin/$branch"
  target="${target:-$(git rev-parse "origin/$branch")}"
  if ! git cat-file -e "$target^{commit}" 2>/dev/null || ! git merge-base --is-ancestor "$target" "origin/$branch"; then
    echo "Commit $target không nằm trên $branch, dừng." >&2
    exit 1
  fi

  before="$(git rev-parse HEAD)"
  # Máy chủ đã chạy bản mới hơn (một lần triển khai sau đã xong trước) → không quay lùi.
  if [ "$before" != "$target" ] && git merge-base --is-ancestor "$target" "$before"; then
    log "Máy chủ đang chạy $(git rev-parse --short "$before"), mới hơn $(git rev-parse --short "$target"); bỏ qua."
    echo "DEPLOY_SKIPPED=newer"
    exit 0
  fi
  # Commit mới phải chứa bản đang chạy, không thì sẽ mất thay đổi đang có trên máy chủ
  if ! git merge-base --is-ancestor "$before" "$target" && [ "${DEPLOY_ALLOW_DIVERGED:-}" != 1 ]; then
    echo "Commit $target không chứa bản đang chạy $(git rev-parse --short "$before"), dừng." >&2
    echo "Chắc chắn muốn triển khai thì chạy tay: DEPLOY_ALLOW_DIVERGED=1 ./scripts/deploy.sh $target" >&2
    exit 1
  fi

  # Đặt nhánh main ở máy chủ đúng vào commit cần triển khai (đã kiểm tra: nằm trên main, không cũ hơn bản đang chạy)
  git checkout -q -B "$branch" "$target"
  if [ "$(git rev-parse HEAD)" != "$target" ]; then
    echo "Không chuyển được code sang $target, dừng." >&2
    git checkout -q -B "$branch" "$before"
    exit 1
  fi
  log "Code: $(git rev-parse --short "$before") → $(git rev-parse --short HEAD) ($(git log -1 --format=%s))"

  log "Build image mới (bản cũ vẫn đang chạy)..."
  # COMPOSE_FILE trong .env đã gồm docker-compose.prod.yml (Caddy + HTTPS)
  if ! docker compose build; then
    log "Build lỗi, trả code về $(git rev-parse --short "$before"); bản đang chạy giữ nguyên."
    git checkout -q -B "$branch" "$before"
    exit 1
  fi

  # Sao lưu sát lúc thay container, để nếu phải khôi phục thì mất ít dữ liệu nhất
  log "Sao lưu trước khi thay container..."
  if ! ./scripts/backup.sh; then
    log "Sao lưu lỗi, trả code về $(git rev-parse --short "$before"); bản đang chạy giữ nguyên."
    git checkout -q -B "$branch" "$before"
    exit 1
  fi
  local backup_ts
  backup_ts="$(ls -t "${BACKUP_DIR:-$root/backup}"/taskify-db-*.sql.gz 2>/dev/null | head -n 1 | sed -n 's/.*taskify-db-\([0-9-]*\)\.sql\.gz$/\1/p' || true)"

  log "Thay container và chờ healthy..."
  if ! docker compose up -d --wait --wait-timeout 900; then
    docker compose ps >&2 || true
    docker compose logs --tail 80 backend >&2 || true
    cat >&2 <<EOF
Container mới chưa healthy, trang có thể đang ngừng. Xử lý tay trên máy chủ, theo đúng thứ tự:
  1. Xem log:                        docker compose logs --tail 200 backend
  2. Dừng backend:                   docker compose stop backend
  3. Khôi phục CSDL và file tải lên: ./scripts/restore.sh ${backup_ts:-<mốc trong backup/>} --yes
  4. Chạy lại bản trước:             git checkout -B $branch $before && docker compose up -d --build --wait
EOF
    exit 1
  fi

  # nginx chỉ phân giải tên "backend" lúc khởi động; backend mới có thể đổi IP nên nạp lại nginx
  docker compose exec -T frontend nginx -s reload >/dev/null || docker compose restart frontend

  docker image prune -f >/dev/null || true

  backend_port="$(grep -E '^BACKEND_HOST_PORT=' .env | tail -n 1 | cut -d= -f2- || true)"
  backend_port="${backend_port:-8080}"
  log "Phiên bản đang chạy: $(curl -fsS "http://127.0.0.1:${backend_port}/actuator/info" 2>/dev/null || echo 'không đọc được /actuator/info')"
  echo "DEPLOYED_SHA=$(git rev-parse HEAD)"
  log "Triển khai xong."
}

main "$@"
exit

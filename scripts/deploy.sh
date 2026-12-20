#!/usr/bin/env bash
# Triển khai bản mới nhất của nhánh main trên máy chủ production.
#
# GitHub Actions (.github/workflows/deploy.yml) gọi script này qua SSH bằng khóa triển khai riêng.
# Khóa đó được gắn cứng với script trong ~/.ssh/authorized_keys (command="..."), nên dù ai có khóa
# cũng chỉ chạy được đúng việc này, không mở được shell. Cách cài: docs/DEPLOYMENT.md, mục 5b.
#
# Chạy tay trên máy chủ cũng được:  ./scripts/deploy.sh
#
# Các bước: khóa chống chạy chồng → sao lưu (scripts/backup.sh) → chuyển sang main và kéo code mới
# (chỉ fast-forward, có thay đổi chưa commit thì dừng) → build và chạy lại stack, chờ healthy → in phiên bản.
# Lỗi ở bước nào thì dừng ở bước đó; bản đang chạy giữ nguyên cho tới khi container mới healthy.
set -euo pipefail

# Gói toàn bộ vào hàm: bash đọc hết script trước khi chạy, nên git pull đổi chính file này giữa chừng không sao.
main() {
  local root branch backend_port before after
  root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  cd "$root"
  branch="${DEPLOY_BRANCH:-main}"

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

  log "Sao lưu trước khi triển khai..."
  ./scripts/backup.sh

  before="$(git rev-parse --short HEAD)"
  log "Kéo code mới nhất của nhánh $branch..."
  git fetch --prune origin "+refs/heads/$branch:refs/remotes/origin/$branch"
  if [ "$(git rev-parse --abbrev-ref HEAD)" != "$branch" ]; then
    if git show-ref --verify --quiet "refs/heads/$branch"; then
      git checkout -q "$branch"
    else
      git checkout -q -b "$branch" "origin/$branch"
    fi
  fi
  git merge --ff-only -q "origin/$branch"
  after="$(git rev-parse --short HEAD)"
  log "Code: $before → $after ($(git log -1 --format=%s))"

  log "Build và chạy lại các container..."
  # COMPOSE_FILE trong .env đã gồm docker-compose.prod.yml (Caddy + HTTPS)
  if ! docker compose up -d --build --wait --wait-timeout 900; then
    docker compose ps >&2 || true
    docker compose logs --tail 80 backend >&2 || true
    echo "Stack chưa healthy. Bản sao lưu vừa tạo nằm trong backup/ (khôi phục: scripts/restore.sh)." >&2
    exit 1
  fi

  docker image prune -f >/dev/null || true

  backend_port="$(grep -E '^BACKEND_HOST_PORT=' .env | tail -n 1 | cut -d= -f2- || true)"
  backend_port="${backend_port:-8081}"
  log "Phiên bản đang chạy: $(curl -fsS "http://127.0.0.1:${backend_port}/actuator/info" 2>/dev/null || echo 'không đọc được /actuator/info')"
  echo "DEPLOYED_SHA=$(git rev-parse HEAD)"
  log "Triển khai xong."
}

main "$@"
exit

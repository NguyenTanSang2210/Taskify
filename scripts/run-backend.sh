#!/usr/bin/env bash
# Chạy backend local (profile dev). Cấu hình đọc từ Backend/.env (tạo bằng ./scripts/init-env.sh).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../Backend"
[ -f .env ] || echo "Chưa có Backend/.env — chạy ./scripts/init-env.sh hoặc tạo từ Backend/.env.example" >&2
exec ./mvnw spring-boot:run

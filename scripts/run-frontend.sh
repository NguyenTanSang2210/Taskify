#!/usr/bin/env bash
# Chạy frontend dev server tại http://localhost:5175 (proxy /api, /ws sang http://localhost:8080;
# đổi bằng VITE_PROXY_TARGET, ví dụ VITE_PROXY_TARGET=http://localhost:8081 cho backend trong Docker)
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../frontend"
[ -d node_modules ] || npm ci
exec npm run dev

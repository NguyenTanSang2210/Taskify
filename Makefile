# Lệnh tắt cho Linux, macOS, WSL / Git Bash. Trên Windows PowerShell dùng các script scripts/*.ps1 tương ứng.
# Xem danh sách lệnh: make help

COMPOSE ?= docker compose

.DEFAULT_GOAL := help
.PHONY: help env up down logs ps backend frontend test-backend test-frontend check smoke flow e2e fonts prod-up backup

help: ## Liệt kê các lệnh
	@grep -E '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-14s %s\n", $$1, $$2}'

env: ## Tạo .env và Backend/.env với secret ngẫu nhiên (không ghi đè file đã có)
	./scripts/init-env.sh

up: ## Chạy toàn bộ hệ thống bằng Docker, chờ tới khi backend healthy
	$(COMPOSE) up --build -d --wait

down: ## Dừng hệ thống, giữ dữ liệu
	$(COMPOSE) down

logs: ## Xem log backend
	$(COMPOSE) logs -f backend

ps: ## Trạng thái các container
	$(COMPOSE) ps

backend: ## Chạy backend local (đọc Backend/.env)
	./scripts/run-backend.sh

frontend: ## Chạy Vite dev server http://localhost:5175
	./scripts/run-frontend.sh

test-backend: ## Test backend + ngưỡng JaCoCo (Testcontainers cần Docker)
	cd Backend && ./mvnw -B verify

test-frontend: ## Lint (0 cảnh báo) + Vitest + build
	cd frontend && npm ci && npm run check

check: test-backend test-frontend ## Toàn bộ kiểm tra trước khi push

smoke: ## Smoke test toàn luồng trên stack Docker profile dev
	node scripts/smoke-test.mjs

flow: ## Luồng nhóm, nguyện vọng, tiêu chí chấm, hội đồng, hồ sơ, iCal, bấm đúp (stack dev)
	node scripts/flow-test.mjs

fonts: ## Tạo lại phông chữ + phông biểu tượng rút gọn trong frontend/src/assets/fonts (cần mạng)
	node scripts/sync-fonts.mjs

e2e: ## E2E Playwright trên stack Docker profile dev (cài Chromium lần đầu)
	cd e2e && npm ci && npx playwright install chromium && npm test

prod-up: ## Chạy production có HTTPS (cần TASKIFY_DOMAIN, ACME_EMAIL trong .env)
	$(COMPOSE) -f docker-compose.yml -f docker-compose.prod.yml up --build -d --wait

backup: ## Sao lưu database + file tải lên vào backup/
	./scripts/backup.sh

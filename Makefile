SHELL := /bin/bash
.DEFAULT_GOAL := run

.PHONY: install check smoke run dev ensure-port-3000-free ensure-port-4000-free

install:
	npm install

check:
	npm run check

smoke:
	npm run smoke

ensure-port-3000-free:
	@if lsof -nP -iTCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then \
		echo "Port 3000 is already in use. Stop the existing process or run the web app on a different port before using 'make run'."; \
		exit 1; \
	fi

ensure-port-4000-free:
	@if lsof -nP -iTCP:4000 -sTCP:LISTEN >/dev/null 2>&1; then \
		echo "Port 4000 is already in use. Stop the existing process or run the API on a different port before using 'make run'."; \
		exit 1; \
	fi

run: ensure-port-3000-free ensure-port-4000-free
	@set -euo pipefail; \
	api_pid=''; \
	web_pid=''; \
	cleanup() { \
		if [[ -n "$$api_pid" ]]; then kill "$$api_pid" 2>/dev/null || true; fi; \
		if [[ -n "$$web_pid" ]]; then kill "$$web_pid" 2>/dev/null || true; fi; \
	}; \
	trap cleanup EXIT INT TERM; \
	npm run dev:api & \
	api_pid=$$!; \
	npm run dev:web & \
	web_pid=$$!; \
	wait "$$api_pid" "$$web_pid"

dev: run

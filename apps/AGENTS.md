# Apps Guidance

This directory contains runnable surfaces. Keep app code isolated from package internals and avoid cross-app coupling.

- `apps/web/` is presentation-only: no backend logic, no direct process-side effects, and no contract definitions that belong in shared packages.
- `apps/api/` is the HTTP boundary: validate all inbound data, return typed responses, and keep orchestration behind explicit handlers.
- Prefer imports from `@intelligence-exchange/shared`, `@intelligence-exchange/observability`, and `@intelligence-exchange/agent-core` over duplicating contracts.
- Keep app-specific configuration local to the app directory.

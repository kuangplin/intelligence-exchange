# API Guidance

This app owns the HTTP surface. Treat it as the contract boundary for inbound requests and traceable workflow execution.

- Validate every request payload with shared schemas before calling orchestration code.
- Keep trace IDs, request lifecycle events, and response shapes stable unless a contract change is intentional.
- Prefer small handlers that delegate to package code instead of embedding orchestration logic in route definitions.
- Keep side effects behind explicit boundaries and make failures observable through structured events.

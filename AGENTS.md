# Repository Guidance

This repository is a TypeScript webapp scaffold with a dedicated agent harness. Keep the structure optimized for determinism, replayability, and reviewability.

## Operating Principles

- Prefer root-cause fixes over localized patching.
- Keep changes deterministic, replayable, and easy to audit.
- Preserve public APIs, schemas, and contracts unless the change is explicitly coordinated.
- Use explicit control flow and domain-accurate names over clever abstractions.
- Keep the primary orchestration path obvious; one agent owns the final answer.

## Architecture boundaries

- `apps/web/`: frontend UI only
- `apps/api/`: backend HTTP surface only
- `packages/agent-core/`: agent definitions, orchestration wiring, and runtime helpers
- `packages/observability/`: structured event sinks, trace helpers, and request instrumentation
- `packages/shared/`: shared schemas and typed contracts only
- `tests/`: deterministic unit and integration tests for the monorepo packages and apps
- `evals/`: behavior-level cases, replay runners, and generated reports
- `fixtures/`: canonical sample inputs and replay fixtures used by tests or evals
- `scripts/`: narrow bootstrap and verification commands

## Repo-local Rules

- Treat `apps/`, `packages/`, `tests/`, `evals/`, `fixtures/`, `docs/`, and `scripts/` as separate ownership zones.
- Put cross-cutting contracts in `packages/shared/` and keep app-specific behavior out of shared code.
- Keep repeated procedures in scripts or docs, not in code comments.
- Do not edit generated output, vendored dependencies, or build artifacts unless the task explicitly requires it.

## Screen Requirements and Tracking

- Detailed screen requirements live under `docs/product/requirements/screens/`; start with `README.md`, then the inventory matrix, capability/design requirements, route/navigation requirements, and acceptance checklist.
- Screen execution state lives in `docs/delivery/screen-completion-tracker.md`; update the relevant row when a screen moves between planned, in-progress, implemented, verified, or blocked.
- Agent-ready implementation lanes live in `docs/delivery/agentic-screen-execution-packets.md`; pick the narrowest packet that covers the requested work before changing app code.
- Treat `docs/product/requirements/screens.md` as the legacy summary and `docs/product/requirements/screens/` as the detailed source of truth for new screen work.
- For new screen data, update fixtures before UI when no public contract change is needed; update `packages/shared/` contracts first when a new public response field is required.
- A screen is not complete until the acceptance checklist covers capabilities, design, route behavior, fixture/API source, entitlement states, responsive behavior, and verification evidence.

## Current Screen Next Step

- All implementation lanes are complete (W00-W10).
- All screens are verified.
- Check `docs/delivery/screen-completion-tracker.md` for screen-level status.

## Deriving Current State

To understand what was recently worked on, check the Codex session index:

```bash
tail -30 ~/.codex/session_index.jsonl
```

Recent thread names indicate active implementation lanes. Also check:

- `docs/delivery/screen-completion-tracker.md` for screen-level status (planned, in-progress, implemented, verified)
- `docs/delivery/agentic-screen-execution-packets.md` for pending implementation lanes
- `artifacts/` directory for evidence like screenshots

## Validation order

Run validation in this order:

1. `npm install`
2. `npm run check`
3. `npm run smoke`

Keep the fast checks working even as the repo grows. Do not make the first verification step depend on live API calls.

## Local rules

- Keep one primary orchestrator responsible for the final response.
- Prefer manager-style orchestration unless specialist takeover is a product requirement.
- Keep prompts and routing logic explicit and versioned.
- Emit structured events for important workflow boundaries instead of ad hoc string logging.
- Treat fixtures as canonical contracts, not scratch output.
- Put repeated procedures in scripts or skills, not in this file.

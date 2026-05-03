# Architecture

## Goal

Provide a maintainable full-stack TypeScript starting point where the web UI, API surface, and agent harness evolve independently without blurring ownership boundaries.

## Default runtime shape

- `apps/web`: React UI, routing, and user-facing composition
- `apps/api`: server-owned request validation, auth seams, and HTTP endpoints
- `packages/agent-core`: OpenAI Agents SDK orchestrator, specialist agents, and runtime helpers
- `packages/observability`: trace context, structured event sinks, and deterministic test instrumentation
- `packages/shared`: zod schemas and cross-app contracts
- `fixtures`: canonical sample requests for deterministic local checks
- `evals`: replay runners and scenario definitions for workflow-level regression coverage

## Why this shape

- It keeps the UI independent from backend orchestration details.
- It gives the agent harness a stable server-side home instead of mixing it into the frontend.
- It makes debugging reproducible by using the same event model in tests and runtime.
- It makes tests and evals attributable by separating product code from behavior-level checks.

## Expected growth path

1. Start with one API route that wraps the orchestrator.
2. Add real tool implementations behind server-owned boundaries.
3. Add trace review and trace grading once live traffic exists.
4. Grow specialists only when there is a clear bounded responsibility.

## Product And Delivery Layer

Implementation work for this scaffold should map back to:

- `docs/product/`: product source of truth, requirements, and scope boundaries
- `docs/delivery/`: epic decomposition, sequencing, and handoff conventions

This keeps architecture guidance separate from product requirements while still making work ownership and execution order explicit.

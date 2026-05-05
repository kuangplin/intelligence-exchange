# Intelligence Exchange

TypeScript webapp skeleton optimized for agentic engineering.

The repository is split into:

- `apps/web`: Next.js frontend
- `apps/api`: backend HTTP API
- `packages/agent-core`: OpenAI Agents SDK orchestration
- `packages/observability`: structured events, trace context, and test sinks
- `packages/shared`: shared schemas and contracts
- `evals/` and `fixtures/`: deterministic behavior checks and replay inputs

## Quickstart

```bash
npm install
npm run check
npm run smoke
```

## Run The App

```bash
make
```

The default `make` target starts both the API on `http://localhost:4000` and the web app on `http://localhost:3000`. `make run` and `make dev` are equivalent aliases.
The command fails fast if either port is already occupied so it does not leave the stack half-started.

## Product And Delivery Docs

The repository now includes a dedicated product and execution surface for Macy's Intelligence Exchange:

- [Product docs](/Users/kuanglin/Projects/intelligence-exchange/docs/product/README.md): PRD and durable requirements
- [Delivery docs](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/README.md): epic breakdown, sequencing, and handoff structure

Use these docs when starting new work so implementation stays traceable to explicit product requirements.

## Layout

```text
intelligence-exchange/
├── AGENTS.md
├── README.md
├── apps/
│   ├── api/
│   └── web/
├── docs/
├── evals/
├── fixtures/
├── packages/
│   ├── agent-core/
│   └── shared/
├── scripts/
└── tests/
```

## Design choice

The scaffold defaults to a manager-style orchestrator in `packages/agent-core`. That follows OpenAI's recommendation to use agents-as-tools when one agent should own the final answer, combine specialist outputs, and keep shared guardrails in one place.

## Observability

The skeleton includes a basic observability layer that is useful both at runtime and in deterministic tests:

- request-scoped trace IDs
- structured JSON events
- an in-memory sink for tests and replay checks
- explicit event emission from the API and agent orchestration layers

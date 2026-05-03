# E03: Governed AI Assistant

Status: `ready`

## Goal

Make AI chat the primary analytics interface while keeping metric logic, data access, and output rendering governed.

## Scope

- AI assistant entry point and chat UX
- starter prompts and workflow prompt chips
- supported question categories
- clarification handling for ambiguous requests
- response contracts for summary, chart, table, filters, definitions, and next-step recommendations
- traceability fields for time range, scope, metrics, and source data product
- governed failure modes for unsupported or unauthorized questions
- audit logging for AI requests

## Likely Repo Touchpoints

- `packages/agent-core/src`
- `apps/api/src`
- `apps/web/app`
- `packages/shared/src`
- `packages/observability/src`
- `evals/`

## Key Requirements

- AI must translate business language to approved metrics and dimensions only
- AI must clarify ambiguous questions when needed
- AI must never expose unauthorized data
- every answer must show filter and time context
- every answer must be traceable to approved semantic sources

## Dependencies

- E01 for tenant and entitlement context

## Outputs Required Before Handoff

- governed chat request and response schemas
- orchestration seam for query planning or metric lookup
- explicit unsupported-question behavior
- audit and trace events for AI activity
- deterministic eval cases for core prompt categories

## Done Criteria

- supported prompts produce governed response shapes
- unsupported prompts fail safely and clearly
- response payloads include time range, scope, metrics, and source context
- evals cover authorization boundaries and ambiguity handling

## Open Decisions

- exact semantic layer integration pattern
- orchestration versus direct tool routing
- response rendering balance between dashboard links and inline charts

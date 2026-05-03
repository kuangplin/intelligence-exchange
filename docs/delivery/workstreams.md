# Workstreams

This file makes it easy to decide where to begin and how to hand work off.

## Workstream Summary

| Workstream | Primary Repo Areas | Start Criteria | Handoff Output |
| --- | --- | --- | --- |
| Identity and Entitlements | `apps/api`, `packages/shared`, `packages/observability` | Authentication contract and tenant model are defined | Auth flows, entitlement contract, audit events, tests |
| Web Shell and Navigation | `apps/web`, `packages/shared` | Navigation model and role-aware shell requirements are defined | App shell, route map, landing page, role-aware nav |
| Governed AI Experience | `packages/agent-core`, `apps/api`, `packages/shared`, `packages/observability` | Supported question categories and traceability rules are defined | Request/response contracts, guardrails, audit events, evals |
| Dashboards | `apps/web`, `apps/api`, `packages/shared` | Metric contracts and dashboard scopes are defined | Dashboard views, filters, entitlement-aware data contracts |
| Reports and Scheduling | `apps/api`, `apps/web`, `packages/shared`, `packages/observability` | Export policy and report scope rules are defined | Saved reports, exports, scheduling flows, audit coverage |
| Admin Governance | `apps/web`, `apps/api`, `packages/shared`, `packages/observability` | Access model and governance requirements are defined | Admin screens, audit log views, approval workflows |

## Begin-Work Checklist

Before starting any workstream:

1. Confirm the epic status is `ready` or explicitly approved as `in-progress`.
2. Confirm the files or modules you expect to change.
3. Confirm the acceptance criteria you must satisfy.
4. Confirm what tests or evals should exist when done.
5. Record any blockers in the epic doc instead of carrying them only in thread history.

## Handoff Rules

Every handoff should answer:

- what is complete
- what remains
- what is blocked
- which files changed
- which tests were added or still need to be added
- which assumptions need confirmation

Use the [handoff template](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/handoff-template.md) so the next agent can resume without rediscovery.

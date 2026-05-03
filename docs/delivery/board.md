# Delivery Board

This board is the high-level execution map for Macy's Intelligence Exchange.

## Status Legend

- `not-started`: requirements exist but execution has not begun
- `ready`: dependencies are sufficiently clear for an agent to start
- `in-progress`: active implementation lane
- `blocked`: waiting on an upstream decision or dependency
- `done`: merged and verified

## Epic Sequence

| Epic | Title | Status | Depends On | Why It Exists |
| --- | --- | --- | --- | --- |
| E01 | Identity, Access, and Tenant Foundations | `ready` | None | Establishes authentication, RBAC, tenant context, and entitlement seams. |
| E02 | App Shell, Navigation, and Home | `ready` | E01 partial | Establishes the branded application shell and guided landing experience. |
| E03 | Governed AI Assistant | `ready` | E01 | Establishes the core AI-first interaction model with guardrails and traceability. |
| E04 | Supplier and Executive Dashboards | `not-started` | E01, E02, E03 partial | Provides the primary partner performance views and top-line KPIs. |
| E05 | Promotion and Assortment / Supply Dashboards | `not-started` | E01, E02, E03 partial | Adds promotion measurement and inventory-risk visibility. |
| E06 | Customer Insights and Privacy Controls | `not-started` | E01, E03 | Adds aggregate-only customer insight under privacy controls. |
| E07 | Reports, Exports, and Scheduling | `not-started` | E01, E02, E03 | Operationalizes insight consumption and saved analyses. |
| E08 | Admin Governance, Audit, and Commercial Controls | `not-started` | E01, E03, E07 partial | Gives Macy's admins control over users, entitlements, prompts, templates, and auditability. |

## Recommended Parallel Start

Parallel work should start in lanes that minimize overlap:

- Lane A: E01 backend contracts and entitlement seams
- Lane B: E02 web shell, navigation, and branded home experience
- Lane C: E03 AI interaction contract, response model, and governed query translation seams

Those lanes should converge before deeper dashboard and reporting work starts.

## Open Decisions That Can Block Multiple Epics

- semantic layer technology choice
- AI guardrail and query-planning architecture
- entitlement engine implementation strategy
- report scheduling infrastructure
- export suppression and threshold policy
- daily versus near-real-time freshness target

Track resolution in the relevant epic file and reflect cross-epic impact here if it changes sequencing.

# E04: Supplier and Executive Dashboards

Status: `not-started`

## Goal

Provide the top-level performance dashboards that external partners and executives use most often.

## Scope

- executive dashboard
- supplier and partner dashboard
- category contribution and trend views
- benchmark comparisons where permitted
- filters for date, channel, region, category, and entitled brand scope
- insights and recommendation panels

## Likely Repo Touchpoints

- `apps/web/app`
- `apps/api/src`
- `packages/shared/src`

## Key Requirements

- metrics must reconcile to approved definitions
- supplier users must only see entitled scope
- dashboards must help identify top-performing and underperforming areas

## Dependencies

- E01
- E02
- E03 partial for shared metric and traceability conventions

## Outputs Required Before Handoff

- dashboard route structure
- shared KPI and filter contracts
- supplier-scope data access enforcement
- tests for entitlement-aware rendering and filter behavior

## Done Criteria

- executive and supplier dashboards render approved KPIs and trends
- entitlement scope is enforced in backend contracts and UI state
- metric naming and context align with AI and report contracts

## Open Decisions

- whether executive dashboard is MVP-default or phase 2

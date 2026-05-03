# E05: Promotion and Assortment / Supply Dashboards

Status: `not-started`

## Goal

Add the operational dashboards that support promotion measurement and supply risk analysis.

## Scope

- promotion performance dashboard
- assortment and supply chain dashboard
- filters by promo type, category, brand, region, and date
- lift, ROI, incremental sales, inventory health, OOS, and days-of-supply views
- alerts and risk panels

## Likely Repo Touchpoints

- `apps/web/app`
- `apps/api/src`
- `packages/shared/src`

## Key Requirements

- lift and ROI formulas must be approved and consistent
- users must identify best and worst performing promotions
- users must identify inventory risk by SKU, region, or category
- supply metrics must respect the latest approved refresh cycle

## Dependencies

- E01
- E02
- E03 partial

## Outputs Required Before Handoff

- promotion and supply metric contracts
- backend endpoints or seams for dashboard payloads
- UI drill-down behavior within entitled scope
- tests for formula consistency and entitlement-safe filtering

## Done Criteria

- promotion and supply dashboards expose approved metrics only
- entitlement boundaries and freshness context are visible
- tests cover metric formula invariants and scoped filtering

## Open Decisions

- final metric formulas for incremental lift and ROI
- freshness target for inventory views

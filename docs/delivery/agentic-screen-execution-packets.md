# Agentic Screen Execution Packets

These packets are sized so one primary orchestrator can delegate or implement bounded lanes without changing public contracts accidentally.

Each packet must finish with:

- updated screen tracker row
- fixture or contract test updates where data changed
- browser verification for desktop and mobile
- `npm run check`
- `npm run smoke` when API, contracts, fixtures, telemetry, or reports changed

## Packet W00: Route and Nav Foundation

Goal:

- replace ambiguous screen IDs with durable route IDs for every top-level and subnav screen
- make refresh restore active top-level and subnav state
- make Data Studio, Settings, and Help & Support real destinations instead of inert nav rows

Likely files:

- `apps/web/app/page.tsx`
- `apps/web/app/globals.css`
- `docs/product/requirements/screens/route-navigation-requirements.md`
- `docs/delivery/screen-completion-tracker.md`

Do not:

- change shared contracts
- invent screen data beyond shell/empty states

Evidence:

- direct route opens every screen shell
- top-level active state and subnav active state are correct
- mobile nav is usable

## Packet W01: Home and App Shell Hardening

Goal:

- complete Home, global top bar, mobile navigation, loading/error/restricted shell states, and route restoration

Likely files:

- `apps/web/app/page.tsx`
- `apps/web/app/globals.css`
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/mock-data.test.ts`

Evidence:

- Home uses fixture-backed data
- favorite dashboards route correctly
- signed-in user context is stable
- screenshots at desktop and mobile widths

## Packet W02: Governed Assistant Experience

Goal:

- complete assistant answered, clarification-required, unsupported, recent conversation, source context, suggestion, and related-dashboard states

Likely files:

- `apps/web/app/page.tsx`
- `apps/api/src/services/intelligence.ts`
- `packages/shared/src/index.ts` only if current contract is insufficient
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/api.test.ts`
- `tests/mock-data.test.ts`

Evidence:

- supported prompt renders governed answer
- ambiguous prompt renders clarification
- unsafe prompt renders unsupported state
- traceability and metric context are visible

## Packet W03: Executive and Dashboard Subnavs

Goal:

- implement Executive Overview, Sales & Trends, Category Performance, and Supplier Performance with entitlement-aware data

Likely files:

- `apps/web/app/page.tsx`
- `fixtures/mock-data/canonical/macys-retail-canonical.json`
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/mock-data.test.ts`

Evidence:

- each dashboard route renders unique content
- trend/category/supplier views use governed fixture data
- partner user cannot see admin-only supplier comparison data

## Packet W04: Promotions Suite

Goal:

- complete Supplier Dashboard, Brand Performance, SKU Performance, Distribution, Promotion Performance, Promotion Calendar, and Funding & ROI

Likely files:

- `apps/web/app/page.tsx`
- `fixtures/mock-data/canonical/macys-retail-canonical.json`
- `fixtures/mock-data/scenarios/*.json`
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/mock-data.test.ts`

Evidence:

- all Promotions subnav routes are distinct
- lift, ROI, funding, and SKU rows reconcile across screens
- partner scope restrictions are verified

## Packet W05: Assortment and Supply Suite

Goal:

- complete Inventory Overview, Assortment, Replenishment, and New Arrivals

Likely files:

- `apps/web/app/page.tsx`
- `fixtures/mock-data/canonical/macys-retail-canonical.json`
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/mock-data.test.ts`

Evidence:

- inventory KPIs, at-risk items, replenishment queue, assortment hierarchy, and launch cohorts render
- negative inventory states are visible
- resolved/pending action states are deterministic

## Packet W06: Customer and Privacy Suite

Goal:

- complete Customer Overview, Segments, Behavior, and Loyalty with aggregate-only privacy controls

Likely files:

- `apps/web/app/page.tsx`
- `packages/shared/src/index.ts` only if privacy/suppression contracts are missing
- `fixtures/mock-data/canonical/macys-retail-canonical.json`
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/mock-data.test.ts`

Evidence:

- no PII appears in UI, fixtures, exports, or assistant copy
- suppressed values are not leaked through tables/charts
- privacy threshold behavior is tested

## Packet W07: Reports, Exports, Sharing, and Scheduling

Goal:

- complete My Reports, Shared With Me, Scheduled, report detail, export metadata, restricted report state, and schedule management

Likely files:

- `apps/web/app/page.tsx`
- `apps/api/src/services/exports.ts`
- `packages/shared/src/index.ts` only if schedule/share contracts are needed
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/api.test.ts`
- `tests/mock-data.test.ts`

Evidence:

- owned, shared, and scheduled reports are separate
- restricted shared reports hide preview rows
- export and schedule actions respect entitlement

## Packet W08: Data Studio

Goal:

- implement Data Catalog, Metric Definitions, Data Products, Access Requests, and Query / Export Workspace

Likely files:

- `apps/web/app/page.tsx`
- `packages/shared/src/index.ts` for catalog/access request contracts if needed
- `fixtures/mock-data/canonical/macys-retail-canonical.json`
- `fixtures/mock-data/derived/governed-backend.json`
- `tests/mock-data.test.ts`

Evidence:

- metric definitions include metrics used by screens and assistant answers
- restricted data products show request access flow
- governed workspace blocks invalid or restricted exports

## Packet W09: Settings

Goal:

- implement Profile, Organization, Notifications, Preferences, Access & Roles, and Integrations

Likely files:

- `apps/web/app/page.tsx`
- `packages/shared/src/index.ts` only if settings contracts are introduced
- `fixtures/mock-data/derived/governed-backend.json`

Evidence:

- profile and scope summary render
- preferences affect future screen defaults
- role changes cannot self-escalate
- integration health states are visible

## Packet W10: Help & Support

Goal:

- implement Help Center, Guided Workflows, Contact Support, Release Notes, and Data Governance FAQ

Likely files:

- `apps/web/app/page.tsx`
- `fixtures/mock-data/derived/governed-backend.json` or a dedicated help fixture
- `docs/product/requirements/screens/capability-design-requirements.md`

Evidence:

- support case form carries safe context
- governance FAQ matches runtime privacy and entitlement behavior
- release notes and help articles render from data, not hardcoded markup

## Packet Selection Rules

- Start with W00 before adding many planned subnav screens.
- Pick W03-W10 only after W00 gives every destination a stable route.
- Update contracts before fixtures when a screen needs new public fields.
- Update fixtures before UI when a screen needs new data but no new public fields.
- Keep one packet per branch or handoff unless the changes are tightly coupled.

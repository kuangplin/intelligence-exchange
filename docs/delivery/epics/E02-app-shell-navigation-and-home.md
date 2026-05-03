# E02: App Shell, Navigation, and Home

Status: `ready`

## Goal

Create the Macy's-branded application shell so users land in a guided, role-aware workspace instead of a blank analytics surface.

## Scope

- top-level navigation
- role-aware app shell
- personalized home page
- KPI summary cards
- recent reports and recent analyses
- recommended actions and alerts
- AI assistant entry point
- favorite dashboards

## Likely Repo Touchpoints

- `apps/web/app`
- `apps/web/public`
- `packages/shared/src`

## Key Requirements

- the user should understand what they can do within 10 seconds
- the user should launch AI or a dashboard in one click
- the UI should feel premium, branded, and enterprise-ready
- no major workflow should open with an unhelpful blank state

## Dependencies

- E01 for role-aware and tenant-aware shell behavior

## Outputs Required Before Handoff

- durable navigation model in code
- home page information architecture
- placeholder contracts for favorite dashboards, reports, and recent analyses
- accessibility-aware branded shell

## Done Criteria

- all primary navigation destinations are represented
- the home page supports personalized and guided entry states
- admin-only navigation is hidden or gated appropriately
- tests cover shell rendering for at least one partner role and one admin role

## Open Decisions

- exact design-system primitives
- whether executive dashboard is visible in MVP home defaults

# Screen Completion Tracker

This tracker converts screen requirements into execution state. Update it in the same change that implements or verifies a screen.

W00 route foundation note:

- current evidence is scoped to hash-backed route shells, active top-level nav, active subnav, and responsive shell behavior; screenshots are under `artifacts/w00-ui/`
- Data Studio, Settings, and Help & Support have direct shell routes; detailed fixtures and workflows remain future packet work
- do not mark a screen `verified` unless route reachability and responsive evidence are both present

W01 app-shell note:

- sign-in validation, intended-route restore, Home favorite-dashboard routing, and Home desktop/mobile screenshots are covered under `artifacts/w01-ui/`

W02 assistant note:

- governed assistant answered, clarification-required, unsupported, source context, data-category Insights, suggestions, and related dashboard states are covered by fixture/UI regression and browser evidence under `artifacts/w02-ui/`

W03 dashboard note:

- Sales & Trends, Category Performance, and Supplier Performance route-specific views, controls, cross-screen links, and no-console-error click-through are covered by fixture/UI regression and browser evidence under `artifacts/w03-ui/`

Status values:

- `planned`: requirement exists; implementation has not started.
- `in-progress`: implementation lane is active.
- `implemented`: screen or capability exists but lacks full verification evidence.
- `verified`: requirement, fixture/API wiring, interactions, responsive behavior, and tests/evidence are complete.
- `blocked`: a concrete decision, contract, fixture, or dependency is missing.

## Current State

| Screen ID | Requirement | Data/Fixture | UI | Interactions | Tests/Evidence | Status | Next Action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `signin` | Done | Demo viewer only | Present | Invalid email, intended-route restore, demo sign-in | Route restore regression; W01 browser evidence | `in-progress` | Add request-access/session-expired states. |
| `home` | Done | `personas.*.home` | Present | Favorite nav, assistant entry | Fixture regression; W01 desktop/mobile browser evidence | `in-progress` | Add broader empty/error/restricted state evidence; footer alignment is browser-verified after the shared polish pass. |
| `assistant` | Done | `personas.*.assistant` | Present | Answered, clarification, unsupported, source Insights, local thread | Fixture/UI regression; W02 desktop/mobile browser evidence | `in-progress` | Add deeper assistant edge-state polish. |
| `dashboards.executive-overview` | Done | `dashboards.executive` | Present | Date range | W03 desktop/mobile browser evidence in artifacts/w03-ui/ | `in-progress` | Add explicit KPI/trend/category/alerts entitlement evidence mapped to checklist criteria; validate shared chart/table density in browser. |
| `dashboards.sales-trends` | Done | `dashboards.executive.charts` | Present | Metric switching, comparison period | W03 desktop/mobile browser evidence in artifacts/w03-ui/ | `in-progress` | Add explicit date-filter and chart/table reconciliation evidence; validate shared chart/table density, title/control spacing, and footer-link alignment in browser. |
| `dashboards.category-performance` | Done | `dashboards.executive.categoryContribution`, `dashboards.partner.benchmarkSummary` | Present | Category drilldown | W03 desktop/mobile browser evidence in artifacts/w03-ui/ | `in-progress` | Add top/bottom performers, benchmark explanation, and entitlement-boundary evidence; validate shared chart/table density in browser. |
| `dashboards.supplier-performance` | Done | `dashboards.partner`, admin executive rollups | Present | Supplier compare, admin restriction | W03 desktop/mobile browser evidence; entitlement-aware code at line 1236 | `in-progress` | Add selected-supplier-state and partner-restriction evidence; validate shared chart/table density in browser. |
| `promotions.supplier-dashboard` | Done | `dashboards.partner` | Present | Date range, entitled brand scope | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `implemented` | Add loading/empty/error/restricted state evidence, desktop/mobile screenshots, primary interaction evidence, fixture/API source documentation, and test coverage before marking verified. |
| `promotions.brand-performance` | Done | Inline mock data | Present | Brand ROI rankings, period select, SKU/performance drilldowns | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `implemented` | Add loading/empty/error/restricted state evidence, desktop/mobile screenshots, primary interaction evidence, fixture/API source documentation, and test coverage before marking verified. |
| `promotions.sku-performance` | Done | Inline mock data | Present | SKU sorting, category filter, brand/supplier drilldowns | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `implemented` | Add loading/empty/error/restricted state evidence, desktop/mobile screenshots, primary interaction evidence, fixture/API source documentation, and test coverage before marking verified. |
| `promotions.distribution` | Done | Inline mock data | Present | Region filter, coverage state review | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `implemented` | Add loading/empty/error/restricted state evidence, desktop/mobile screenshots, primary interaction evidence, fixture/API source documentation, and test coverage before marking verified. |
| `promotions.performance` | Done | `dashboards.promotions` | Present | Date range, funding/calendar cross-links | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `implemented` | Add loading/empty/error/restricted state evidence, desktop/mobile screenshots, primary interaction evidence, fixture/API source documentation, and test coverage before marking verified. |
| `promotions.calendar` | Done | Inline mock data | Present | View/status filters, selected-promotion detail | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `implemented` | Add loading/empty/error/restricted state evidence, desktop/mobile screenshots, primary interaction evidence, fixture/API source documentation, and test coverage before marking verified. |
| `promotions.funding-roi` | Done | Inline mock data | Present | Campaign selector, exception/calendar drilldown | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `implemented` | Add loading/empty/error/restricted state evidence, desktop/mobile screenshots, primary interaction evidence, fixture/API source documentation, and test coverage before marking verified. |
| `assortment.inventory-overview` | Done | `dashboards.assortmentSupply` | Present | Date range | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `in-progress` | Add negative-inventory and at-risk-state evidence. |
| `assortment.assortment` | Done | Inline mock data | Present | Category hierarchy | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `in-progress` | Add lifecycle labels and gap-indicator evidence. |
| `assortment.replenishment` | Done | Inline mock data | Present | Replenishment queue | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `in-progress` | Add status-change, lead-time, and resolved-filter evidence. |
| `assortment.new-arrivals` | Done | Inline mock data | Present | Launch cohorts | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `in-progress` | Add timeline, readiness-status, and issue-state evidence. |
| `customers.overview` | Done | `dashboards.customers` | Present | State map select | W06 desktop/mobile browser evidence in artifacts/w06-ui/ | `in-progress` | Add privacy-threshold and restricted-state evidence mapping. |
| `customers.segments` | Done | Inline mock data | Present | Segment filtering | W06 desktop/mobile browser evidence in artifacts/w06-ui/; privacy threshold applied | `in-progress` | Add suppression and aggregate-filter evidence mapping. |
| `customers.behavior` | Done | Inline mock data | Present | Behavior metrics | W06 desktop/mobile browser evidence in artifacts/w06-ui/; aggregate-only view | `in-progress` | Add no-PII leakage and approved comparison evidence. |
| `customers.loyalty` | Done | Inline mock data | Present | Tier breakdown | W06 desktop/mobile browser evidence in artifacts/w06-ui/; member data aggregated | `in-progress` | Add suppression-behavior and aggregate-only evidence mapping. |
| `reports.my-reports` | Done | `reports.list` | Present | Create/run local | W07 desktop/mobile browser evidence in artifacts/w07-ui/ | `in-progress` | Add duplicate/export entitlement and interaction evidence. |
| `reports.shared-with-me` | Done | Inline mock data | Present | Access filtering | W07 desktop/mobile browser evidence in artifacts/w07-ui/ | `in-progress` | Add restricted-row and request-access evidence. |
| `reports.scheduled` | Done | Inline mock data | Present | Schedule management | W07 desktop/mobile browser evidence in artifacts/w07-ui/ | `in-progress` | Add create/edit/pause/resume/delete and retry evidence. |
| `data-studio.catalog` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `planned` | Implement full catalog behaviors or explicitly retain shell-only status across docs. |
| `data-studio.metrics` | Done | `common.metricDefinitions` | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `planned` | Implement full metric-definition behaviors or explicitly retain shell-only status across docs. |
| `data-studio.data-products` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `planned` | Implement full data-product behaviors or explicitly retain shell-only status across docs. |
| `data-studio.access-requests` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `planned` | Implement full access-request workflow or explicitly retain shell-only status across docs. |
| `data-studio.workspace` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `planned` | Implement governed workspace behaviors or explicitly retain shell-only status across docs. |
| `settings.profile` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement profile form/save states or explicitly retain shell-only status across docs. |
| `settings.organization` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement organization admin-path behaviors or explicitly retain shell-only status across docs. |
| `settings.notifications` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement notification persistence/cadence behaviors or explicitly retain shell-only status across docs. |
| `settings.preferences` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement defaults/reset behavior evidence or explicitly retain shell-only status across docs. |
| `settings.access-roles` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement grant/revoke and no-self-escalation evidence or explicitly retain shell-only status across docs. |
| `settings.integrations` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement integration health/disable/failure evidence or explicitly retain shell-only status across docs. |
| `help.center` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement article search/open/link evidence or explicitly retain shell-only status across docs. |
| `help.guided-workflows` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement workflow launch/context-preservation evidence or explicitly retain shell-only status across docs. |
| `help.contact-support` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement support-case submit/confirmation/safe-context evidence or explicitly retain shell-only status across docs. |
| `help.release-notes` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement newest-first/filter/known-issues evidence or explicitly retain shell-only status across docs. |
| `help.governance-faq` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `planned` | Implement governance/metrics/privacy consistency evidence or explicitly retain shell-only status across docs. |

## Update Rules

- Move a row to `implemented` only when the screen is reachable and primary UI regions render.
- Move a row to `verified` only after the [acceptance checklist](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/acceptance-checklist.md) is satisfied.
- If a row needs new fixture fields, update `fixtures/mock-data/` and `tests/mock-data.test.ts` before relying on the data in UI.
- If a row needs new contract fields, update `packages/shared/src/index.ts` before derived fixtures or app wiring.

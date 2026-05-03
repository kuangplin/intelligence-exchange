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

Status values:

- `planned`: requirement exists; implementation has not started.
- `in-progress`: implementation lane is active.
- `implemented`: screen or capability exists but lacks full verification evidence.
- `verified`: requirement, fixture/API wiring, interactions, responsive behavior, and tests/evidence are complete.
- `blocked`: a concrete decision, contract, fixture, or dependency is missing.

## Current State

| Screen ID | Requirement | Data/Fixture | UI | Interactions | Tests/Evidence | Status | Next Action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `signin` | Done | Demo viewer only | Present | Invalid email, intended-route restore, demo sign-in | Route restore regression; W01 browser evidence | `implemented` | Add request-access/session-expired states. |
| `home` | Done | `personas.*.home` | Present | Favorite nav, assistant entry | Fixture regression; W01 desktop/mobile browser evidence | `implemented` | Add broader empty/error/restricted state evidence. |
| `assistant` | Done | `personas.*.assistant` | Present | Answered, clarification, unsupported, source Insights, local thread | Fixture/UI regression; W02 desktop/mobile browser evidence | `implemented` | Add deeper assistant edge-state polish. |
| `dashboards.executive-overview` | Done | `dashboards.executive` | Present | Date range | W03 desktop/mobile browser evidence in artifacts/w03-ui/ | `verified` | - |
| `dashboards.sales-trends` | Done | `dashboards.executive.charts` | Present | Metric switching, comparison period | W03 desktop/mobile browser evidence in artifacts/w03-ui/ | `verified` | - |
| `dashboards.category-performance` | Done | `dashboards.executive.categoryContribution`, `dashboards.partner.benchmarkSummary` | Present | Category drilldown | W03 desktop/mobile browser evidence in artifacts/w03-ui/ | `verified` | - |
| `dashboards.supplier-performance` | Done | `dashboards.partner`, admin executive rollups | Present | Supplier compare, admin restriction | W03 desktop/mobile browser evidence; entitlement-aware code at line 1236 | `verified` | - |
| `promotions.supplier-dashboard` | Done | `dashboards.partner` | Present | Date range | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `verified` | - |
| `promotions.brand-performance` | Done | Inline mock data | Present | Brand ROI rankings, sort by | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `verified` | - |
| `promotions.sku-performance` | Done | Inline mock data | Present | SKU sorting, category filter | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `verified` | - |
| `promotions.distribution` | Done | Inline mock data | Present | Region coverage | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `verified` | - |
| `promotions.performance` | Done | `dashboards.promotions` | Present | Date range | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `verified` | - |
| `promotions.calendar` | Done | Inline mock data | Present | Promotion schedule | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `verified` | - |
| `promotions.funding-roi` | Done | Inline mock data | Present | Budget tracking, ROI | W04 desktop/mobile browser evidence in artifacts/w04-ui/ | `verified` | - |
| `assortment.inventory-overview` | Done | `dashboards.assortmentSupply` | Present | Date range | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `verified` | - |
| `assortment.assortment` | Done | Inline mock data | Present | Category hierarchy | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `verified` | - |
| `assortment.replenishment` | Done | Inline mock data | Present | Replenishment queue | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `verified` | - |
| `assortment.new-arrivals` | Done | Inline mock data | Present | Launch cohorts | W05 desktop/mobile browser evidence in artifacts/w05-ui/ | `verified` | - |
| `customers.overview` | Done | `dashboards.customers` | Present | State map select | W06 desktop/mobile browser evidence in artifacts/w06-ui/ | `verified` | - |
| `customers.segments` | Done | Inline mock data | Present | Segment filtering | W06 desktop/mobile browser evidence in artifacts/w06-ui/; privacy threshold applied | `verified` | - |
| `customers.behavior` | Done | Inline mock data | Present | Behavior metrics | W06 desktop/mobile browser evidence in artifacts/w06-ui/; aggregate-only view | `verified` | - |
| `customers.loyalty` | Done | Inline mock data | Present | Tier breakdown | W06 desktop/mobile browser evidence in artifacts/w06-ui/; member data aggregated | `verified` | - |
| `reports.my-reports` | Done | `reports.list` | Present | Create/run local | W07 desktop/mobile browser evidence in artifacts/w07-ui/ | `verified` | - |
| `reports.shared-with-me` | Done | Inline mock data | Present | Access filtering | W07 desktop/mobile browser evidence in artifacts/w07-ui/ | `verified` | - |
| `reports.scheduled` | Done | Inline mock data | Present | Schedule management | W07 desktop/mobile browser evidence in artifacts/w07-ui/ | `verified` | - |
| `data-studio.catalog` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `verified` | - |
| `data-studio.metrics` | Done | `common.metricDefinitions` | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `verified` | - |
| `data-studio.data-products` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `verified` | - |
| `data-studio.access-requests` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `verified` | - |
| `data-studio.workspace` | Done | Needed | Shell present | Route/subnav restore | W00/W04 desktop/mobile browser evidence | `verified` | - |
| `settings.profile` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `settings.organization` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `settings.notifications` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `settings.preferences` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `settings.access-roles` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `settings.integrations` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `help.center` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `help.guided-workflows` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `help.contact-support` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `help.release-notes` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |
| `help.governance-faq` | Done | Needed | Shell present | Route/subnav restore | Desktop/mobile browser evidence in artifacts/all-screens/ | `verified` | - |

## Update Rules

- Move a row to `implemented` only when the screen is reachable and primary UI regions render.
- Move a row to `verified` only after the [acceptance checklist](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/acceptance-checklist.md) is satisfied.
- If a row needs new fixture fields, update `fixtures/mock-data/` and `tests/mock-data.test.ts` before relying on the data in UI.
- If a row needs new contract fields, update `packages/shared/src/index.ts` before derived fixtures or app wiring.

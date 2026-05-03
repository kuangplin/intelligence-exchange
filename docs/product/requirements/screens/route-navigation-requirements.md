# Route and Navigation Requirements

## Global Navigation Model

The app must support these top-level destinations:

- Home
- AI Assistant
- Dashboards
- Promotions
- Assortment & Supply
- Customers
- Reports
- Data Studio
- Settings
- Help & Support

Top-level navigation must:

- show a stable active state for the current top-level section
- preserve user context when moving between screens
- avoid hidden or unreachable destinations
- support keyboard navigation and visible focus states
- support mobile navigation without clipped command labels or inaccessible subnav
- hide unauthorized destinations or show a restricted state with a business-readable explanation

## Route Persistence

The current prototype uses hash routing. Production-grade behavior must preserve:

- top-level screen
- active subnav item
- applied filters
- selected date range
- selected report or detail object where applicable

Refresh must restore the same navigable state when the route is valid. Invalid routes must land on Home after sign-in or Sign In before sign-in.

## Required Routes

| Screen ID | Required Route Shape |
| --- | --- |
| `signin` | `/signin` or `#sign-in` |
| `home` | `/home` or `#home` |
| `assistant` | `/assistant` or `#assistant` |
| `dashboards.executive-overview` | `/dashboards/executive-overview` or `#dashboards/executive-overview` |
| `dashboards.sales-trends` | `/dashboards/sales-trends` or `#dashboards/sales-trends` |
| `dashboards.category-performance` | `/dashboards/category-performance` or `#dashboards/category-performance` |
| `dashboards.supplier-performance` | `/dashboards/supplier-performance` or `#dashboards/supplier-performance` |
| `promotions.supplier-dashboard` | `/promotions/supplier-dashboard` or `#promotions/supplier-dashboard` |
| `promotions.brand-performance` | `/promotions/brand-performance` or `#promotions/brand-performance` |
| `promotions.sku-performance` | `/promotions/sku-performance` or `#promotions/sku-performance` |
| `promotions.distribution` | `/promotions/distribution` or `#promotions/distribution` |
| `promotions.performance` | `/promotions/performance` or `#promotions/performance` |
| `promotions.calendar` | `/promotions/calendar` or `#promotions/calendar` |
| `promotions.funding-roi` | `/promotions/funding-roi` or `#promotions/funding-roi` |
| `assortment.inventory-overview` | `/assortment-supply/inventory-overview` or `#assortment/inventory-overview` |
| `assortment.assortment` | `/assortment-supply/assortment` or `#assortment/assortment` |
| `assortment.replenishment` | `/assortment-supply/replenishment` or `#assortment/replenishment` |
| `assortment.new-arrivals` | `/assortment-supply/new-arrivals` or `#assortment/new-arrivals` |
| `customers.overview` | `/customers/overview` or `#customers/overview` |
| `customers.segments` | `/customers/segments` or `#customers/segments` |
| `customers.behavior` | `/customers/behavior` or `#customers/behavior` |
| `customers.loyalty` | `/customers/loyalty` or `#customers/loyalty` |
| `reports.my-reports` | `/reports/my-reports` or `#reports/my-reports` |
| `reports.shared-with-me` | `/reports/shared-with-me` or `#reports/shared-with-me` |
| `reports.scheduled` | `/reports/scheduled` or `#reports/scheduled` |
| `data-studio.catalog` | `/data-studio/catalog` or `#data-studio/catalog` |
| `data-studio.metrics` | `/data-studio/metric-definitions` or `#data-studio/metric-definitions` |
| `data-studio.data-products` | `/data-studio/data-products` or `#data-studio/data-products` |
| `data-studio.access-requests` | `/data-studio/access-requests` or `#data-studio/access-requests` |
| `data-studio.workspace` | `/data-studio/workspace` or `#data-studio/workspace` |
| `settings.profile` | `/settings/profile` or `#settings/profile` |
| `settings.organization` | `/settings/organization` or `#settings/organization` |
| `settings.notifications` | `/settings/notifications` or `#settings/notifications` |
| `settings.preferences` | `/settings/preferences` or `#settings/preferences` |
| `settings.access-roles` | `/settings/access-roles` or `#settings/access-roles` |
| `settings.integrations` | `/settings/integrations` or `#settings/integrations` |
| `help.center` | `/help/center` or `#help/center` |
| `help.guided-workflows` | `/help/guided-workflows` or `#help/guided-workflows` |
| `help.contact-support` | `/help/contact-support` or `#help/contact-support` |
| `help.release-notes` | `/help/release-notes` or `#help/release-notes` |
| `help.governance-faq` | `/help/data-governance-faq` or `#help/data-governance-faq` |

## Subnav Behavior

Subnav must:

- render only when the top-level destination has child surfaces
- keep a clear active child state
- remain visible in desktop analytics views
- collapse into an accessible menu on mobile
- never map two distinct labels to the same hidden behavior unless the screen intentionally shares a component with different data

## Completion Criteria

Navigation is complete only when every screen ID can be reached directly by route, by top-level nav, and by subnav where applicable.

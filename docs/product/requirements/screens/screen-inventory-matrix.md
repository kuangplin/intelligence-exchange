# Screen Inventory Matrix

Status values:

- `fixture-backed`: implemented screen reads meaningful content from `fixtures/mock-data/derived/governed-backend.json`.
- `implemented-local`: implemented screen exists but some capability remains UI-local or incomplete.
- `nav-only`: navigation label exists but no destination screen exists yet.
- `planned`: requirement exists; implementation is not present.

| Screen ID | Top-Level Nav | Subnav | Primary Persona | Core Job | Required Data Source | Current Status | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `signin` | Sign In | None | All users | Enter the product and establish viewer context | identity provider, demo fallback viewer | `implemented-local` | P0 |
| `home` | Home | None | Partner, Macy's admin | Understand current business state and launch work | `personas.*.home` | `fixture-backed` | P0 |
| `assistant` | AI Assistant | None | Partner, merchant, analyst | Ask governed questions and continue analysis | `personas.*.assistant` | `fixture-backed` | P0 |
| `dashboards.executive-overview` | Dashboards | Executive Overview | Macy's admin, executive | Monitor enterprise performance and risk | `dashboards.executive` | `fixture-backed` | P0 |
| `dashboards.sales-trends` | Dashboards | Sales & Trends | Macy's merchant, analyst | Analyze sales movement over time | dashboard trend charts and filters | `implemented-local` | P1 |
| `dashboards.category-performance` | Dashboards | Category Performance | Macy's merchant, partner | Compare category, brand, and item performance | category contribution tables | `implemented-local` | P1 |
| `dashboards.supplier-performance` | Dashboards | Supplier Performance | Macy's admin, partner manager | Compare supplier health and exceptions | partner dashboard rollups | `implemented-local` | P1 |
| `promotions.supplier-dashboard` | Promotions | Supplier Dashboard | Partner | Review entitled brand performance | `dashboards.partner` | `fixture-backed` | P0 |
| `promotions.brand-performance` | Promotions | Brand Performance | Partner, merchant | Drill into brand contribution, mix, and growth | brand/category/SKU aggregates | `implemented-local` | P1 |
| `promotions.sku-performance` | Promotions | SKU Performance | Partner, merchant | Find top and bottom SKUs | SKU table and item metrics | `implemented-local` | P1 |
| `promotions.distribution` | Promotions | Distribution | Partner, merchant | See store/channel distribution and coverage | distribution/ACV metrics | `implemented-local` | P1 |
| `promotions.performance` | Promotions | Promotion Performance | Partner, merchant | Measure lift, ROI, and incremental sales | `dashboards.promotions` | `fixture-backed` | P0 |
| `promotions.calendar` | Promotions | Promotion Calendar | Partner, merchant | Plan and monitor upcoming promotional windows | promotion event calendar | `implemented-local` | P1 |
| `promotions.funding-roi` | Promotions | Funding & ROI | Partner, merchant | Track spend, funding, ROI, and exceptions | funding and ROI facts | `implemented-local` | P1 |
| `assortment.inventory-overview` | Assortment & Supply | Inventory Overview | Partner, merchant, supply planner | Detect inventory risk and replenishment needs | `dashboards.assortmentSupply` | `fixture-backed` | P0 |
| `assortment.assortment` | Assortment & Supply | Assortment | Merchant, partner | Review assortment breadth, depth, and gaps | assortment and SKU coverage facts | `implemented-local` | P1 |
| `assortment.replenishment` | Assortment & Supply | Replenishment | Supply planner, merchant | Prioritize replenishment actions | replenishment lead time and at-risk items | `implemented-local` | P1 |
| `assortment.new-arrivals` | Assortment & Supply | New Arrivals | Merchant, partner | Track new item launch performance | new item launch facts | `implemented-local` | P2 |
| `customers.overview` | Customers | Customer Overview | Macy's admin, merchant, privacy-approved partner | View privacy-safe customer trends | `dashboards.customers` | `fixture-backed` | P0 |
| `customers.segments` | Customers | Segments | Macy's admin, merchant | Compare aggregate customer segments | segment summary and trend facts | `implemented-local` | P1 |
| `customers.behavior` | Customers | Behavior | Macy's admin, merchant | Understand aggregate purchase behavior | basket, repeat, and channel facts | `implemented-local` | P1 |
| `customers.loyalty` | Customers | Loyalty | Macy's admin, merchant | Understand loyalty contribution and retention | loyalty aggregates only | `implemented-local` | P2 |
| `reports.my-reports` | Reports | My Reports | All entitled users | Run, duplicate, and manage owned reports | `reports.list`, `reports.details`, exports | `fixture-backed` | P0 |
| `reports.shared-with-me` | Reports | Shared With Me | All entitled users | Use reports shared by other users | shared report list and access metadata | `implemented-local` | P1 |
| `reports.scheduled` | Reports | Scheduled | All entitled users | Manage recurring report delivery | report schedule facts | `implemented-local` | P1 |
| `data-studio.catalog` | Data Studio | Data Catalog | Analyst, admin, advanced partner | Discover governed data products | data product catalog | `implemented-local` | P1 |
| `data-studio.metrics` | Data Studio | Metric Definitions | Analyst, admin, advanced partner | Understand approved metrics and formulas | metric definitions | `implemented-local` | P1 |
| `data-studio.data-products` | Data Studio | Data Products | Analyst, admin | Inspect data product lineage and freshness | data product metadata | `implemented-local` | P2 |
| `data-studio.access-requests` | Data Studio | Access Requests | Partner, admin | Request or approve access to governed data | access request workflow | `implemented-local` | P1 |
| `data-studio.workspace` | Data Studio | Query / Export Workspace | Analyst, admin | Build governed extracts without raw access leakage | governed query/export workspace | `implemented-local` | P2 |
| `settings.profile` | Settings | Profile | All users | Manage profile and contact details | viewer profile | `implemented-local` | P2 |
| `settings.organization` | Settings | Organization | Admin, partner admin | Manage organization defaults | tenant/org profile | `implemented-local` | P2 |
| `settings.notifications` | Settings | Notifications | All users | Configure alerts and report notifications | notification preferences | `implemented-local` | P2 |
| `settings.preferences` | Settings | Preferences | All users | Configure display and default filters | local/user preferences | `implemented-local` | P2 |
| `settings.access-roles` | Settings | Access & Roles | Admin, partner admin | Review roles and access state | viewer roles and role assignments | `implemented-local` | P1 |
| `settings.integrations` | Settings | Integrations | Admin | Manage integrations and delivery endpoints | integration metadata | `implemented-local` | P2 |
| `help.center` | Help & Support | Help Center | All users | Find product help | help articles | `implemented-local` | P2 |
| `help.guided-workflows` | Help & Support | Guided Workflows | All users | Learn product workflows in context | workflow guide metadata | `implemented-local` | P2 |
| `help.contact-support` | Help & Support | Contact Support | All users | File support or data issue requests | support case workflow | `implemented-local` | P1 |
| `help.release-notes` | Help & Support | Release Notes | All users | Understand product changes | release note entries | `implemented-local` | P2 |
| `help.governance-faq` | Help & Support | Data Governance FAQ | All users | Understand metrics, privacy, and entitlement rules | governance FAQ content | `implemented-local` | P1 |

## Coverage Rule

Every row in this matrix must eventually have:

- a requirement section in [capability-design-requirements.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/capability-design-requirements.md)
- a route/nav definition in [route-navigation-requirements.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/route-navigation-requirements.md)
- acceptance evidence in [acceptance-checklist.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/acceptance-checklist.md)
- implementation status in [screen-completion-tracker.md](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/screen-completion-tracker.md)

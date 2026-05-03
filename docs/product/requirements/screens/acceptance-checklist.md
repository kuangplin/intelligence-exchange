# Screen Acceptance Checklist

Use this checklist before marking any screen `verified` in the delivery tracker.

## Universal Acceptance

For every screen:

- [ ] Screen has an inventory row.
- [ ] Screen has capability and design requirements.
- [ ] Screen has route/navigation behavior.
- [ ] Screen renders in the app shell or intentionally renders outside it.
- [ ] Screen has loading state.
- [ ] Screen has empty state.
- [ ] Screen has error state.
- [ ] Screen has restricted/unauthorized state when entitlements can affect it.
- [ ] Screen has desktop screenshot evidence.
- [ ] Screen has mobile screenshot evidence.
- [ ] Primary interactions have browser verification evidence.
- [ ] Fixture/API source is documented.
- [ ] Visible metrics reconcile to shared metric definitions.
- [ ] Test coverage exists for data mapping, entitlement behavior, and primary interactions where applicable.

## Screen-Specific Acceptance

| Screen ID | Acceptance Evidence Required |
| --- | --- |
| `signin` | Valid sign-in, invalid sign-in, SSO entry, request-access entry, route restore after sign-in. |
| `home` | Fixture-backed KPI row, quick insights, recommended actions, recent reports, favorite dashboard navigation. |
| `assistant` | Recommended questions, prompt submission, answered response, clarification response, unsupported response, recent conversations. |
| `dashboards.executive-overview` | KPI row, sales trend, category contribution, alerts, admin/partner entitlement behavior. |
| `dashboards.sales-trends` | Metric switching, comparison period, date filter, chart/table reconciliation. |
| `dashboards.category-performance` | Category drilldown, top/bottom performers, benchmark explanation, entitlement boundary. |
| `dashboards.supplier-performance` | Supplier ranking, selected supplier state, admin comparison, partner restriction. |
| `promotions.supplier-dashboard` | Entitled brand selector, KPI row, trend chart, category summary, top SKU table. |
| `promotions.brand-performance` | Brand KPIs, category benchmark, region/channel contribution, linked drilldowns. |
| `promotions.sku-performance` | Sortable SKU table, filters, SKU detail state, entitlement scoping. |
| `promotions.distribution` | Distribution/ACV KPIs, region/channel comparison, low coverage state. |
| `promotions.performance` | Promotion KPIs, incremental trend, top promotions, lift/ROI definitions, alert state. |
| `promotions.calendar` | Past/active/upcoming promotions, date navigation, promotion detail, conflict state. |
| `promotions.funding-roi` | Planned vs actual funding, ROI variance, exception drilldown, financial formatting. |
| `assortment.inventory-overview` | Inventory KPIs, at-risk item table, trend chart, negative inventory states. |
| `assortment.assortment` | Assortment hierarchy, active/inactive lifecycle labels, gap indicators. |
| `assortment.replenishment` | Prioritized queue, action status changes, lead-time visibility, resolved-state filter. |
| `assortment.new-arrivals` | Launch cohort table, launch timeline, readiness status, issue state. |
| `customers.overview` | Aggregate KPIs, customer trend, segment table, geography view, privacy threshold behavior. |
| `customers.segments` | Segment comparison, threshold suppression, aggregate filters. |
| `customers.behavior` | Basket/frequency/channel mix aggregates, approved segment comparison, no PII leakage. |
| `customers.loyalty` | Loyalty aggregate comparison, no member-level data, suppression behavior. |
| `reports.my-reports` | Owned report table, create report, run report, duplicate action, export action. |
| `reports.shared-with-me` | Shared report table, restricted rows, duplicate permitted report, request access. |
| `reports.scheduled` | Schedule list, create/edit/pause/resume/delete, next-run visibility, failure retry. |
| `data-studio.catalog` | Search/filter catalog, product detail, restricted product access request. |
| `data-studio.metrics` | Metric list, formula/detail expansion, screen/assistant source links. |
| `data-studio.data-products` | Health/freshness states, lineage detail, stale/failed refresh state. |
| `data-studio.access-requests` | Submit request, list statuses, approve/deny admin path, audit trail. |
| `data-studio.workspace` | Metric/dimension picker, governed preview, invalid combination message, export gating. |
| `settings.profile` | Profile form, read-only entitlement summary, save/cancel states. |
| `settings.organization` | Tenant/org form, admin edit path, audit confirmation. |
| `settings.notifications` | Toggle preferences, channel/cadence settings, persistence. |
| `settings.preferences` | Default filters/date range/density, reset defaults, future screen default behavior. |
| `settings.access-roles` | Role table, grant/revoke path, no self-escalation, audit evidence. |
| `settings.integrations` | Integration list, health state, disable path, failed integration state. |
| `help.center` | Search articles, open article, link to support. |
| `help.guided-workflows` | List workflows, launch workflow, preserve screen context. |
| `help.contact-support` | Submit support case, include safe context, confirmation state. |
| `help.release-notes` | Newest-first releases, filter by area, known issue links. |
| `help.governance-faq` | Governance answers, links to metrics/catalog, entitlement/privacy explanation consistency. |

## Completion Bar

A screen is not complete because it renders. It is complete only when the requirement, data source, interactions, responsive layout, entitlement behavior, tests, and evidence are all covered.

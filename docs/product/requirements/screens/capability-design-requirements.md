# Capability and Design Requirements

These requirements define what each screen must do and how it should feel in the product. They are intentionally capability-focused so agents can implement against the current UI system without treating this document as pixel-perfect design.

## Global Screen Standards

Every screen must:

- use the Macy's Intelligence Exchange app shell unless it is the unauthenticated sign-in screen
- render from governed fixture, API, or shared-contract data where metrics, reports, conversations, or catalog rows are shown
- preserve local UI state only for presentation interactions such as selected tab, selected row, draft text, modal state, or optimistic report creation
- show loading, empty, error, and restricted states
- keep key controls visible above the fold on desktop
- avoid cards nested inside cards
- use tables for dense comparable records, not card grids
- use icon buttons for compact actions and text buttons for clear workflow commands
- keep desktop and mobile layouts free of clipped text, overlapping controls, or unreachable nav
- expose entitlement restrictions through scoped data and clear restricted states instead of silent omission when omission would confuse the user
- emit structured events for view, filter, export, assistant query, report run, access request, and support request boundaries once runtime telemetry is wired

## Sign In

Capabilities:

- accept work email and password inputs
- support SSO entry
- support request-access and forgot-password entry points
- establish a demo viewer context when auth is intentionally bypassed for local product demos
- reject empty or malformed email before navigating in production mode
- restore intended route after sign-in when authorized

Design:

- full-screen branded entry with Macy's identity and Intelligence Exchange product name
- strong visual split between brand imagery and sign-in form
- concise business copy; no marketing-heavy page before the app
- clear primary sign-in action and secondary SSO action
- visible legal and access-support links

States:

- default
- invalid email
- invalid credentials
- SSO unavailable
- request access submitted
- session expired

Acceptance:

- sign-in never reveals app data before viewer context is established
- demo mode can enter the app without implementing full auth
- post-sign-in user display name and initials are stable across screens

## Home

Capabilities:

- show personalized welcome copy
- show top KPI cards from governed home data
- show quick insights, alerts, recommended actions, recent reports, and favorite dashboards
- navigate to assistant, reports, and favorite dashboards
- reflect date range context consistently with dashboard screens

Design:

- quiet operational dashboard, not a marketing landing page
- KPI cards in a stable row on desktop and readable stack/grid on mobile
- insights and actions should scan as short operational lists with icons
- favorite dashboards should look like durable navigation shortcuts

Data:

- source: `personas.*.home`
- required fields: `welcomeMessage`, `kpis`, `quickInsights`, `alerts`, `recommendedActions`, `recentReports`, `favoriteDashboards`

Acceptance:

- KPI values, insight copy, report labels, and favorite dashboard labels are fixture-backed
- favorite dashboards route to the expected screen
- partner users see only entitled scope context

## AI Assistant

Capabilities:

- render recommended questions
- submit a prompt
- append user and assistant messages to a local thread
- show governed assistant summary, chart, table, suggestions, source context, and related dashboard links when implemented
- show recent conversations
- support clarification-required and unsupported states
- preserve conversation draft while staying on the screen

Design:

- assistant must feel like an embedded analytics workbench, not a generic chatbot
- starter prompts should be compact and business-specific
- thread messages must be clearly distinguishable by role
- source and metric context must be visible without overwhelming the answer

Data:

- source: `personas.*.assistant`
- required fields: `conversations.recommendedQuestions`, `conversations.conversations`, governed `assistantResponse` payloads

Acceptance:

- supported prompts produce governed, fixture-backed answers
- ambiguous prompts ask for clarification
- unsupported or unsafe prompts do not expose data
- recent conversations are fixture-backed

## Dashboards / Executive Overview

Capabilities:

- show top-level enterprise or scoped KPIs
- show trend chart with prior comparison
- show category contribution
- show alerts and exceptions
- support filters for date range, channel, region, and category where entitled

Design:

- executive summary density: high signal, low interaction burden
- large KPI row followed by trend, contribution, and alert regions
- alert styling must be visible but not alarmist

Data:

- source: `personas.*.dashboards.executive`
- required fields: `kpis`, `charts`, `categoryContribution`, `alerts`, `metricDefinitions`

Acceptance:

- all KPI and chart values reconcile to approved metric definitions
- executive-only data is unavailable to non-admin viewers unless explicitly scoped

## Dashboards / Sales & Trends

Capabilities:

- compare current period to prior period and prior year
- switch between sales, units, margin, and average ticket trend views
- filter by date, channel, region, category, and brand where entitled
- drill from trend anomalies to related categories or reports

Design:

- chart-first layout with supporting KPI summary and compact anomaly list
- filters remain visible without consuming excessive vertical space

Data:

- source: dashboard trend chart facts derived from canonical sales aggregates
- required fields: metric series, comparison series, time labels, filter context, freshness

Acceptance:

- selected metric changes chart, legend, and supporting KPI context
- comparison period is visible and deterministic

## Dashboards / Category Performance

Capabilities:

- compare categories, subcategories, brands, and items
- identify top and bottom performers
- show contribution, growth, and benchmark views where permitted
- drill down within entitlement scope

Design:

- table-led screen with charts used for contribution and trend context
- category hierarchy must remain obvious during drilldown

Data:

- source: category contribution and benchmark aggregates
- required fields: category, subcategory, brand, net sales, units, margin, growth, benchmark

Acceptance:

- drilldown never crosses entitlement boundaries
- category totals reconcile to dashboard summary where scopes match

## Dashboards / Supplier Performance

Capabilities:

- compare suppliers by sales, growth, margin, distribution, and exceptions
- show supplier risk or opportunity flags
- link into Supplier Dashboard for a selected supplier

Design:

- ranking table with compact side summary
- clear selected supplier state

Data:

- source: partner dashboard rollups across suppliers
- required fields: supplier, brand scope, KPIs, trend, alerts, recent reports

Acceptance:

- Macy's admin can compare suppliers
- partner user can only see their own supplier/brand scope

## Promotions / Supplier Dashboard

Capabilities:

- show entitled brand performance KPIs
- show sales trend and category comparison
- show top SKUs
- show partner-specific insights
- filter by date, region, channel, category, and brand

Design:

- partner operating view with clear brand selector and KPI row
- top SKU table should remain dense and comparable

Data:

- source: `personas.*.dashboards.partner`
- required fields: `kpis`, `charts`, `benchmarkSummary`, `tables`, `insights`

Acceptance:

- all visible rows are scoped to entitled brands/categories
- top SKU and category values come from fixtures or API contracts

## Promotions / Brand Performance

Capabilities:

- show brand-level sales, growth, units, margin, and mix
- compare brand to category benchmark
- expose regional/channel contribution
- link to SKU Performance and Promotion Performance

Design:

- brand selector followed by KPI row, benchmark module, and contribution table
- benchmark copy must explain whether values are category average, peer set, or prior period

Data:

- source: canonical brand/category aggregates and partner dashboard derivatives
- required fields: brand, category, sales, units, margin, benchmark, contribution, trend

Acceptance:

- benchmark meaning is visible
- partner users cannot switch outside entitled brand scope

## Promotions / SKU Performance

Capabilities:

- rank SKUs by sales, units, margin, velocity, inventory risk, and growth
- filter by brand, category, lifecycle status, and region
- open SKU detail drawer or row expansion

Design:

- table-first layout with sortable columns
- status and risk should use compact symbols and text, not color alone

Data:

- source: SKU fact table from canonical fixture data
- required fields: SKU, product name, brand, category, sales, units, margin, velocity, stock state, growth

Acceptance:

- sorting and filtering are deterministic
- SKU rows remain scoped to entitlement

## Promotions / Distribution

Capabilities:

- show store/channel distribution, ACV, coverage, and whitespace
- compare distribution by region and channel
- identify stores or markets with low coverage

Design:

- map or region table paired with coverage KPIs
- use clear legends and avoid decorative map treatment

Data:

- source: distribution and store coverage aggregates
- required fields: region, channel, store count, distribution percent, ACV, opportunity

Acceptance:

- distribution metrics reconcile to Supplier Dashboard where scopes match
- low-coverage markets are explainable and actionable

## Promotions / Promotion Performance

Capabilities:

- show promotion count, incremental sales, incremental units, lift, and ROI
- rank promotions
- show incremental sales trend
- compare categories or promotions
- identify below-target ROI or lift exceptions

Design:

- KPI row with trend chart and top promotions table
- ROI and lift need clear labels and approved formula context

Data:

- source: `personas.*.dashboards.promotions`
- required fields: `kpis`, `charts`, `topPromotions`, `insights`, `alerts`

Acceptance:

- lift and ROI use approved formulas
- top promotions table is fixture-backed

## Promotions / Promotion Calendar

Capabilities:

- show past, active, and upcoming promotions
- filter by promotion type, brand, category, channel, and date
- open promotion detail
- surface conflicts, overlaps, and readiness issues

Design:

- calendar or timeline view with list fallback
- active and upcoming states must be visually distinct

Data:

- source: promotion event fixture data
- required fields: promotion, start/end dates, status, brand, category, expected lift, owner, readiness

Acceptance:

- active, upcoming, and completed promotions are distinguishable
- selected calendar period persists in route or local state

## Promotions / Funding & ROI

Capabilities:

- show promotional funding, spend, ROI, planned versus actual, and exceptions
- filter by funding source, brand, category, and date
- link exceptions back to promotions

Design:

- financial controls should be precise and table-led
- negative or below-target states require explicit labels

Data:

- source: funding and ROI fixture facts
- required fields: funding source, planned spend, actual spend, incremental sales, ROI, variance, owner

Acceptance:

- ROI values reconcile to Promotion Performance when scopes match
- financial values never show unsupported precision or fake cents

## Assortment & Supply / Inventory Overview

Capabilities:

- show on hand, in-stock percent, out-of-stock count/rate, and days of supply
- show inventory trend
- show top items at risk
- show inventory mix and alerts

Design:

- supply-risk screen should prioritize exception visibility
- at-risk item table must show SKU, category, store count, and OOS rate

Data:

- source: `personas.*.dashboards.assortmentSupply`
- required fields: `kpis`, `charts`, `atRiskItems`, `insights`, `alerts`

Acceptance:

- negative inventory states are visually clear
- at-risk item values are fixture-backed

## Assortment & Supply / Assortment

Capabilities:

- show assortment breadth, depth, active SKUs, new items, discontinued items, and gaps
- compare assortment by category and brand
- identify missing or underrepresented categories

Design:

- hierarchy-first screen with category/brand/SKU drilldown
- compact gap indicators with clear recommended actions

Data:

- source: canonical assortment facts
- required fields: category, brand, SKU count, active status, lifecycle, gap reason, opportunity

Acceptance:

- assortment totals reconcile to SKU Performance where scopes match
- inactive or discontinued items are not mixed into active counts without labeling

## Assortment & Supply / Replenishment

Capabilities:

- prioritize replenishment actions
- show lead time, fill rate, at-risk SKUs, and expected lost sales where approved
- support action status such as open, in review, resolved

Design:

- queue-like table optimized for repeated operational triage
- action status must be persistent and scannable

Data:

- source: replenishment and inventory risk facts
- required fields: SKU, location/region, current inventory, days of supply, lead time, priority, action status

Acceptance:

- replenishment priority uses deterministic rules or fixture-defined rank
- resolved actions do not disappear without filter context

## Assortment & Supply / New Arrivals

Capabilities:

- track launch performance for new items
- show sell-through, early sales, inventory readiness, and launch issues
- compare launch cohorts

Design:

- launch timeline with item table and issue summary
- newness/lifecycle status must be explicit

Data:

- source: new item launch facts
- required fields: launch date, SKU, brand, category, sell-through, units, inventory readiness, issue state

Acceptance:

- new-arrival status is date-aware
- launch cohorts do not include mature SKUs

## Customers / Customer Overview

Capabilities:

- show aggregate active customers, new customers, repeat purchase rate, and customer lifetime value or approved proxy
- show customer trend and segment summary
- show aggregate geography view
- enforce privacy-safe aggregates only

Design:

- calm analytics layout; customer data must not imply individual identity access
- map and segment table should be readable together

Data:

- source: `personas.*.dashboards.customers`
- required fields: `kpis`, `charts`, `segmentSummary`, geography aggregates, `insights`

Acceptance:

- no raw PII appears in UI, exports, assistant responses, logs, or fixtures
- aggregate thresholds are respected

## Customers / Segments

Capabilities:

- compare aggregate customer segments by sales share, growth, repeat rate, and category affinity
- filter by date, category, brand, and region where privacy permits
- link to Behavior screen for a selected aggregate segment

Design:

- segment table with supporting composition chart
- segment descriptions must be business-readable and non-identifying

Data:

- source: privacy-safe segment aggregates
- required fields: segment, sales share, growth, repeat rate, category affinity, threshold status

Acceptance:

- suppressed segments show restricted or insufficient-data state
- no segment row exposes small cohorts below threshold

## Customers / Behavior

Capabilities:

- show aggregate purchase behavior such as basket size, frequency, channel mix, and repeat behavior
- compare behavior by approved segment
- show trend and table views

Design:

- behavior metrics should be explained in plain language
- avoid implying individual journey tracking for partners

Data:

- source: aggregate behavior facts
- required fields: segment, basket value, frequency, channel mix, repeat rate, trend

Acceptance:

- behavior views remain aggregate-only
- suppressed values do not leak through charts or exports

## Customers / Loyalty

Capabilities:

- show loyalty contribution, retention, repeat purchase, and loyalty segment mix where approved
- compare loyalty and non-loyalty aggregates

Design:

- use aggregate comparison modules and compact explanations of privacy rules
- no member-level actions

Data:

- source: loyalty aggregate facts
- required fields: loyalty segment, sales share, retention, repeat rate, growth, threshold status

Acceptance:

- no loyalty member identity is exposed
- partner access is limited to approved aggregate views

## Reports / My Reports

Capabilities:

- list owned reports
- create ad hoc report
- run report
- duplicate report
- open more actions
- show last run, owner, module, description, export formats, and status
- link report detail and export metadata when implemented

Design:

- table-led operational surface
- actions should be icon buttons with accessible labels
- report status and last-run data should be easy to scan

Data:

- source: `personas.*.reports.list`, `reports.details`, `reports.exports`
- required fields: report id, name, description, module, createdBy, lastRunAt, exportFormats

Acceptance:

- reports are fixture-backed
- create report mutates local UI state predictably
- run report updates the correct row without changing report identity

## Reports / Shared With Me

Capabilities:

- list reports shared by other users
- show shared by, shared date, access level, module, last run, and status
- duplicate shared report into My Reports where permitted
- request access when restricted
- export only when permitted

Design:

- table-led surface distinct from owned reports
- restricted rows should show metadata but hide preview data

Data:

- source: shared report list and entitlement metadata
- required fields: report id, name, module, sharedBy, sharedAt, accessLevel, status, lastRunAt

Acceptance:

- shared reports are not mixed with owned reports
- restricted reports cannot expose preview rows

## Reports / Scheduled

Capabilities:

- list scheduled reports
- create, pause, resume, edit, and delete schedules where permitted
- show cadence, next run, recipients, status, and export format
- show failed schedule state and retry action

Design:

- operational table plus schedule editor modal or drawer
- cadence and next-run information must be prominent

Data:

- source: scheduled report facts
- required fields: schedule id, report id, cadence, timezone, nextRunAt, recipients, status, owner

Acceptance:

- schedules only run within current entitlement scope
- paused schedules do not show as active

## Data Studio / Data Catalog

Capabilities:

- browse governed data products
- search and filter by domain, owner, freshness, and access level
- open data product detail
- request access where not entitled

Design:

- catalog table/list optimized for discovery
- access state, freshness, and owner must be visible in each row

Data:

- source: data product catalog metadata
- required fields: product id, name, domain, owner, freshness, access state, description, linked metrics

Acceptance:

- users can discover available products without seeing restricted data contents
- access request entry point is available for restricted products

## Data Studio / Metric Definitions

Capabilities:

- list approved metrics and formulas
- show format, semantic layer source, allowed dimensions, data product, version, and owner
- link metrics to screens and assistant responses

Design:

- definition table with expandable detail
- formulas should be readable and copyable without exposing implementation secrets

Data:

- source: `common.metricDefinitions` and shared contract metadata
- required fields: metric id, label, description, format, owner, source, allowed dimensions, version

Acceptance:

- metrics used on screens are discoverable here
- definition text matches assistant traceability and dashboard labels

## Data Studio / Data Products

Capabilities:

- show data product health, lineage, freshness, version, owner, and consumer screens
- surface stale or failed refresh states

Design:

- operational catalog with health indicators
- lineage and dependency details should be secondary but reachable

Data:

- source: data product metadata
- required fields: product id, version, owner, freshness, SLA, health, upstream, consumers

Acceptance:

- stale data products are visibly distinct
- consumer screen links are accurate

## Data Studio / Access Requests

Capabilities:

- submit access requests
- list pending, approved, denied, and expired requests
- approve or deny requests for admin users
- show requested data product, reason, scope, requester, approver, and decision history

Design:

- workflow queue with clear status labels
- request form must make scope and business reason explicit

Data:

- source: access request workflow facts
- required fields: request id, requester, product, scope, reason, status, createdAt, decidedAt, approver

Acceptance:

- request status transitions are auditable
- denied requests do not grant UI access

## Data Studio / Query / Export Workspace

Capabilities:

- build governed extracts using approved dimensions and metrics
- preview aggregate-safe rows
- export permitted outputs
- save query as report where permitted

Design:

- split workspace with metric/dimension picker, preview table, and export controls
- invalid combinations should be blocked with clear inline messages

Data:

- source: governed query model and export metadata
- required fields: selected metrics, dimensions, filters, preview rows, suppression status, export job

Acceptance:

- raw unrestricted query access is unavailable
- suppressed or restricted results cannot be exported

## Settings / Profile

Capabilities:

- show and edit profile fields where permitted
- show role, tenant, brand/category scope, and contact email
- support password or SSO management links where applicable

Design:

- form-led screen with read-only entitlement summary
- destructive or security-sensitive actions require confirmation

Data:

- source: viewer profile and auth metadata
- required fields: name, email, role, tenant, scopes, preferences

Acceptance:

- entitlement fields are read-only unless user is an admin in the correct workflow

## Settings / Organization

Capabilities:

- show organization profile, tenant metadata, default timezone, domains, and contacts
- admin can edit approved fields

Design:

- grouped form sections with audit-friendly labels

Data:

- source: tenant/org profile
- required fields: tenant id, org name, domains, timezone, admin contacts, status

Acceptance:

- organization changes are auditable
- partner admins cannot edit Macy's-owned metadata

## Settings / Notifications

Capabilities:

- configure alert notifications, report delivery, assistant summaries, and schedule failures
- choose channels such as in-app and email where available

Design:

- grouped toggles and delivery preferences
- defaults must be clear

Data:

- source: notification preferences
- required fields: notification type, channel, enabled, cadence, recipients

Acceptance:

- changes persist in local or API state
- disabled notification types do not appear as active

## Settings / Preferences

Capabilities:

- configure default date range, region, category, brand scope, density, and display preferences where allowed

Design:

- simple preference form with reset-to-default action

Data:

- source: user preference profile
- required fields: default date range, default filters, density, saved views

Acceptance:

- preferences affect future screen defaults without changing governed data

## Settings / Access & Roles

Capabilities:

- list current roles, scopes, and entitlement grants
- show pending access requests
- admin can assign or revoke roles where permitted

Design:

- table-led permissions view
- risky changes need confirmation and audit context

Data:

- source: role assignments and entitlement metadata
- required fields: user, role, scope, status, grantedBy, grantedAt, expiresAt

Acceptance:

- access changes are traceable
- users cannot grant themselves higher privileges

## Settings / Integrations

Capabilities:

- list connected systems, export destinations, and delivery endpoints
- show integration health and last sync
- admin can configure or disable integrations where permitted

Design:

- operational list with health states and setup drawers

Data:

- source: integration metadata
- required fields: integration id, name, type, status, lastSyncAt, owner, failure reason

Acceptance:

- failed integrations are visible
- disabling an integration prevents future scheduled delivery through it

## Help & Support / Help Center

Capabilities:

- browse and search help articles
- open article detail
- link to guided workflows and support case creation

Design:

- compact knowledge base layout with search first
- articles should be task-oriented, not marketing content

Data:

- source: help content metadata
- required fields: article id, title, summary, category, updatedAt

Acceptance:

- users can find support paths without leaving the app shell

## Help & Support / Guided Workflows

Capabilities:

- list guided product workflows
- launch contextual walkthroughs for key jobs such as exporting reports or asking assistant questions

Design:

- workflow cards or rows with clear estimated time and target persona

Data:

- source: workflow guide metadata
- required fields: workflow id, title, persona, steps, estimatedTime, relatedScreens

Acceptance:

- launching a workflow preserves current app context

## Help & Support / Contact Support

Capabilities:

- create support case or data issue
- attach current screen context, route, persona, and trace id where available
- show submitted case confirmation

Design:

- concise form with issue type, severity, description, and optional context

Data:

- source: support case workflow
- required fields: issue type, severity, description, screen, trace id, requester

Acceptance:

- submitted cases include enough context for support triage
- restricted data is not copied into support payloads

## Help & Support / Release Notes

Capabilities:

- list releases and changes
- filter by product area
- show feature, fix, and known issue categories

Design:

- chronological list with concise change summaries

Data:

- source: release note entries
- required fields: release id, date, title, type, product area, summary

Acceptance:

- release notes are ordered newest first
- known issues link to support guidance where available

## Help & Support / Data Governance FAQ

Capabilities:

- explain governed metrics, entitlements, privacy thresholds, exports, and assistant traceability
- link to Metric Definitions and Data Catalog

Design:

- FAQ layout with clear sections and deep links
- answers should be specific to Intelligence Exchange governance, not generic BI language

Data:

- source: governance FAQ content and metric metadata
- required fields: question, answer, related metric/product links

Acceptance:

- FAQ explains why data may be hidden, suppressed, stale, or unavailable
- privacy and entitlement explanations match runtime behavior

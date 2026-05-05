# Workstreams

This file makes it easy to decide where to begin and how to hand work off.

## Workstream Summary

| Workstream | Primary Repo Areas | Start Criteria | Handoff Output |
| --- | --- | --- | --- |
| Identity and Entitlements | `apps/api`, `packages/shared`, `packages/observability` | Authentication contract and tenant model are defined | Auth flows, entitlement contract, audit events, tests |
| Web Shell and Navigation | `apps/web`, `packages/shared` | Navigation model and role-aware shell requirements are defined | App shell, route map, landing page, role-aware nav |
| Governed AI Experience | `packages/agent-core`, `apps/api`, `packages/shared`, `packages/observability` | Supported question categories and traceability rules are defined | Request/response contracts, guardrails, audit events, evals |
| Dashboards | `apps/web`, `apps/api`, `packages/shared` | Metric contracts and dashboard scopes are defined | Dashboard views, filters, entitlement-aware data contracts |
| Reports and Scheduling | `apps/api`, `apps/web`, `packages/shared`, `packages/observability` | Export policy and report scope rules are defined | Saved reports, exports, scheduling flows, audit coverage |
| Admin Governance | `apps/web`, `apps/api`, `packages/shared`, `packages/observability` | Access model and governance requirements are defined | Admin screens, audit log views, approval workflows |

## Begin-Work Checklist

Before starting any workstream:

1. Confirm the epic status is `ready` or explicitly approved as `in-progress`.
2. Confirm the files or modules you expect to change.
3. Confirm the acceptance criteria you must satisfy.
4. Confirm what tests or evals should exist when done.
5. Record any blockers in the epic doc instead of carrying them only in thread history.

## Handoff Rules

Every handoff should answer:

- what is complete
- what remains
- what is blocked
- which files changed
- which tests were added or still need to be added
- which assumptions need confirmation

Use the [handoff template](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/handoff-template.md) so the next agent can resume without rediscovery.

## Screen Review Execution (2026-05-03)

This section captures the executed multi-agent review across all screen packets.

### Review Outcome Summary

| Packet Group | Scope | Outcome |
| --- | --- | --- |
| W00-W02 | Sign-in, Home, Assistant, route/nav baseline | `FAIL` (open acceptance gaps on sign-in/home/assistant) |
| W03-W04 | Dashboards and Promotions | `FAIL` (screen-specific evidence gaps remain; inventory/tracker drift resolved by marking rows `implemented`) |
| W05-W07 | Assortment, Customers, Reports | `FAIL` (privacy/entitlement/test evidence under-specified) |
| W08-W10 | Data Studio, Settings, Help | `FAIL` (shell routes are implemented, but full acceptance evidence remains missing) |

### Execution Lanes

1. Lane A: Resolve documentation drift first.
   Scope: align [screen-inventory-matrix.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/screen-inventory-matrix.md) and [screen-completion-tracker.md](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/screen-completion-tracker.md) statuses for W03-W10 screens.
   Status: complete; implemented screens now use `implemented` in the tracker and `implemented-local` or `fixture-backed` in the inventory.

2. Lane B: Backfill universal acceptance evidence for all non-verified screens.
   Scope: loading, empty, error, restricted states; desktop/mobile screenshots; primary interaction evidence; test evidence references per [acceptance-checklist.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/acceptance-checklist.md).
   Done when: each tracker row explicitly points to evidence, not only packet-level artifact directories.

3. Lane C: Patch screen-specific acceptance gaps for W03-W07.
   Scope: add explicit evidence references for dashboard, promotions, assortment, customers privacy, and reports schedule/share requirements.
   Done when: each row maps to its screen-specific checklist criteria.

4. Lane D: Re-grade W08-W10 as shell-only or implement full acceptance.
   Scope: Data Studio, Settings, Help screens currently implemented as route shells.
   Status: in progress; shell-route rows are now tracked as `planned` for full-workflow delivery, with screen-specific next actions. Full acceptance remains open.

5. Lane E: Close W01-W02 acceptance debt.
   Scope: sign-in request-access/session-expired/SSO evidence; home empty/error/restricted evidence; assistant recommended-question and recent-conversation evidence.
   Done when: `signin`, `home`, and `assistant` are checklist-complete and status-updated.

### Multi-Agent Breadcrumbs

- Spawned worker `Leibniz` for W00-W02 and conflict scan; accepted findings.
- Spawned worker `Peirce` for W03-W04 checklist validation; accepted findings.
- Spawned worker `Descartes` for W05-W07 privacy/reports validation; accepted findings.
- Spawned worker `Hypatia` for W08-W10 tracker/inventory drift validation; accepted findings.

## Screen Review Plan (2026-05-04)

This section captures the browser-driven critique pass and the next implementation strategy.

### Screen Families

| Screen Family | Primary Problems | Fixable Now | Strategy |
| --- | --- | --- | --- |
| Home | Footer CTA alignment, thin empty/error/restricted evidence, loose card rhythm | Yes | Standardize card anatomy and add explicit empty/error/restricted states. |
| AI Assistant | Generic shell feel, weak recent-conversation hierarchy, edge-state gaps | Mostly | Tighten primary action hierarchy and add loading/failure/no-history states. |
| Dashboards | Tiny chart/table typography, under-filled canvases, repeated card grammar | Yes | Raise typography floor and give each dashboard screen a tighter layout contract. |
| Promotions | Template-cloned surfaces, missing KPI/benchmark/drilldown/conflict evidence | Partly | Rebuild each sub-screen around its dominant question and validate state coverage. |
| Assortment & Supply | Negative-inventory, lifecycle, resolved-state, and launch-issue coverage gaps | Partly | Treat exception states as first-class layouts instead of inline annotations. |
| Customers | Privacy-threshold, suppression, and no-PII-leakage validation gaps | Mostly | Add explicit redaction and aggregate-only states to the customer screens. |
| Reports | Duplicate/export/access-filtering and schedule lifecycle evidence gaps | Yes | Make report actions stateful and validate schedule edit/pause/resume/delete/retry flows. |
| Data Studio | Shell routes only, not complete workflows | No | Implement full catalog, metric, access-request, and workspace flows before polish. |
| Settings | Shell routes only, not complete workflows | No | Implement profile, organization, notification, preferences, access-role, and integration flows first. |
| Help & Support | Shell routes only, not complete workflows | No | Implement article search, guided workflows, support, release notes, and FAQ flows first. |

### Priority Order

1. Foundation polish: typography floor, spacing rules, card anatomy, and chart/table density.
2. Dashboard family cleanup: Home, Executive Overview, Sales & Trends, Category Performance, Supplier Performance.
3. Workflow hardening: Promotions, Assortment & Supply, Customers, Reports.
4. Shell-route implementation: Data Studio, Settings, Help & Support.

Pass 1 has started on the foundation polish lane and should keep the tracker synchronized with browser-verified screen changes before moving to the next family.

### Decision Rule

- If a route is already wired and visually incomplete, treat it as a polish or evidence gap.
- If a route is a shell, treat it as implementation work and keep it out of polish-only passes.

### Execution Protocol

1. Work one screen family at a time, starting with the highest-impact item.
2. Before changing UI or fixtures, record the target scope in this doc or the packet note.
3. After each pass, update [screen-completion-tracker.md](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/screen-completion-tracker.md) with the new status, next action, and evidence references.
4. Do not advance to the next family until the current tracker row or rows reflect the completed evidence.
5. Keep shell-route work separate from polish passes so tracker status stays truthful.

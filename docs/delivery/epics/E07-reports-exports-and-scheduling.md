# E07: Reports, Exports, and Scheduling

Status: `not-started`

## Goal

Turn governed insight into reusable operational output through saved analyses, exports, and scheduled reports.

## Scope

- report library
- saved reports
- scheduled reports
- recent exports
- create report flow
- save AI-generated analyses as reports
- role-based report visibility
- approved download formats

## Likely Repo Touchpoints

- `apps/web/app`
- `apps/api/src`
- `packages/shared/src`
- `packages/observability/src`

## Key Requirements

- exports must stay within entitlement boundaries
- scheduled reports must only run within entitled scope
- report generation must be stable and auditable

## Dependencies

- E01
- E02
- E03

## Outputs Required Before Handoff

- report and export shared contracts
- scheduling seam
- audit events for exports and scheduled runs
- tests for export-policy enforcement and role-based visibility

## Done Criteria

- users can save, export, and schedule approved reports
- report outputs enforce export policy and entitlement boundaries
- audit logging covers report creation, export, and scheduling actions

## Open Decisions

- schedule infrastructure choice
- file-format support for MVP
- export suppression rules

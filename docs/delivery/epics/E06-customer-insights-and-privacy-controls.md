# E06: Customer Insights and Privacy Controls

Status: `not-started`

## Goal

Provide useful customer insight while maintaining strict aggregate-only and privacy-safe exposure.

## Scope

- customer insights dashboard
- aggregate segment-level reporting
- privacy suppression rules
- safe geography views
- approved proxy metrics such as lifetime value where allowed
- customer-related AI guardrails and export controls

## Likely Repo Touchpoints

- `apps/web/app`
- `apps/api/src`
- `packages/shared/src`
- `packages/observability/src`

## Key Requirements

- no raw PII
- no direct customer identity exposure to partners
- only approved segment-level and aggregate views
- privacy rules must hold across dashboards, exports, and AI responses

## Dependencies

- E01
- E03

## Outputs Required Before Handoff

- privacy-safe customer contracts
- suppression-policy enforcement seam
- tests proving restricted fields cannot surface in exports or AI payloads

## Done Criteria

- customer insight is available only in approved aggregate forms
- privacy policy is enforced consistently across all surfaces
- audit events exist for customer-related access and export actions where needed

## Open Decisions

- threshold suppression policy
- approved CLV definition or proxy
- partner-type-specific customer insight visibility

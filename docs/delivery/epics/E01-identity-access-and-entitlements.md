# E01: Identity, Access, and Tenant Foundations

Status: `ready`

## Goal

Establish sign-in, tenant context, role-based access control, and entitlement seams so every downstream feature can enforce governed data access.

## Scope

- sign-in experience requirements and route seams
- support for SSO and approved login methods
- MFA enforcement seam
- tenant resolution after authentication
- role and permission model
- entitlement checks for data products, metrics, modules, and exports
- legal acknowledgment tracking
- audit logging for sign-in and access changes

## Likely Repo Touchpoints

- `apps/api/src`
- `apps/web/app`
- `packages/shared/src`
- `packages/observability/src`

## Key Requirements

- unauthorized users must not access app content
- tenant context must be established after authentication
- each partner sees only entitled data and functionality
- admins can manage access without engineering support
- all access changes must be audited

## Dependencies

- none for foundational contracts

## Outputs Required Before Handoff

- shared auth and entitlement contracts
- API auth seam and tenant context propagation
- audit events for sign-in and access changes
- initial tests proving unauthorized access is denied

## Done Criteria

- sign-in flows are represented in API and UI seams
- entitlement scope is modeled as a durable shared contract
- audit logging captures sign-in and admin access changes
- regression tests cover denied access and tenant scoping

## Open Decisions

- identity provider implementation choice
- MFA enforcement policy details
- exact role taxonomy and entitlement granularity

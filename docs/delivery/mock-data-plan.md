# Mock Data Plan

This document defines the work needed to create hyper-realistic Macy's retail mock data that will later populate the frontend through governed backend contracts.

It is an execution plan, not an implementation. The goal is to make the mock data deterministic, reviewable, retail-fluent, and reusable across screens, assistant flows, reports, exports, tests, and evals.

## Objective

Produce a durable mock-data system with three properties:

- governed backend contracts remain the frontend-facing source of truth
- underlying seed data feels like real Macy's retail operations rather than generic analytics demo content
- multiple screens reconcile to the same canonical mock truth instead of diverging handcrafted payloads

## Current Baseline

The repo already contains the main seams needed for this effort:

- frontend prototype surface in [apps/web/app/page.tsx](/Users/kuanglin/Projects/intelligence-exchange/apps/web/app/page.tsx)
- governed response contracts in [packages/shared/src/index.ts](/Users/kuanglin/Projects/intelligence-exchange/packages/shared/src/index.ts)
- backend response shaping and governance logic in [apps/api/src/services/intelligence.ts](/Users/kuanglin/Projects/intelligence-exchange/apps/api/src/services/intelligence.ts)
- stub mock responses in [apps/api/src/providers/stub.ts](/Users/kuanglin/Projects/intelligence-exchange/apps/api/src/providers/stub.ts)
- demo viewer identities and entitlement examples in [apps/api/src/demo-identities.ts](/Users/kuanglin/Projects/intelligence-exchange/apps/api/src/demo-identities.ts)
- product and governance requirements in [docs/product/requirements/screens/README.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/README.md) and [docs/product/requirements/data-governance.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/data-governance.md)

## Scope

This plan covers:

- response-contract planning for frontend-consumable data
- canonical mock-domain modeling for Macy's retail context
- scenario design for believable partner and executive stories
- derivation rules from canonical facts into governed responses
- validation rules for realism, entitlement safety, and consistency
- sub-agent ownership briefs for later execution

This plan does not cover:

- implementing new API endpoints
- wiring the frontend to live API calls
- deciding production semantic-layer technology
- creating final fixture files in this step

## Outcome

When this plan is executed, the repo should end up with:

- a screen-to-contract matrix that shows what the frontend needs
- a canonical mock-domain model rich enough to derive all major screens
- scenario packs with coherent Macy's-style business narratives
- a derivation spec from seed facts to API responses
- a validation checklist and tests for consistency, entitlement safety, and privacy
- reusable sub-agent briefs for bounded parallel execution

## Principles

- Correctness over aesthetic realism. Numbers must reconcile before they look impressive.
- Governed backend responses are the contract boundary for frontend population.
- UI-local state should stay out of backend contracts unless it is durable product behavior.
- Mock truth should be canonical and derivable, not copied separately into each screen payload.
- Customer views must stay aggregate-only and privacy-safe for partner scenarios.
- Scenario narratives should explain why metrics move, not just what the numbers are.

## Workstreams

### 1. Screen Contract Audit

Purpose:

- identify the exact data the frontend will need later
- separate governed backend data from purely local UI presentation state

Inputs:

- [apps/web/app/page.tsx](/Users/kuanglin/Projects/intelligence-exchange/apps/web/app/page.tsx)
- [packages/shared/src/index.ts](/Users/kuanglin/Projects/intelligence-exchange/packages/shared/src/index.ts)
- [docs/product/requirements/screens/README.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/README.md)

Tasks:

- inventory every renderable surface: sign-in, home, assistant, executive, partner, promotions, assortment and supply, customers, reports, exports
- map each surface to the current response contracts
- identify fields already covered by governed responses
- identify durable contract gaps that should likely exist later
- identify data that should remain frontend-local only

Outputs:

- `docs/delivery/mock-data/screen-contract-matrix.md`
- contract delta notes for later schema work

Acceptance criteria:

- every major screen has a field-level coverage matrix
- contract gaps are explicit and justified
- presentation-only state is clearly excluded from backend scope

### 2. Frontend Consumption Mapping

Purpose:

- translate screen-level requirements into future data-consumption seams without forcing premature contract changes

Inputs:

- [apps/web/app/page.tsx](/Users/kuanglin/Projects/intelligence-exchange/apps/web/app/page.tsx)
- `screen-contract-matrix.md`
- [docs/product/requirements/screens/README.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/README.md)

Tasks:

- map each major screen region to the backend fields it should consume later
- identify where one contract field powers multiple UI regions
- identify view-only placeholders that should stay local until product behavior exists
- identify likely frontend integration seams for assistant states, reports, exports, and dashboard tables

Outputs:

- `docs/delivery/mock-data/frontend-consumption-map.md`

Acceptance criteria:

- each screen region can be traced to a governed contract field or an explicit UI-local decision
- placeholder-only UI elements are not mistakenly elevated into backend scope
- future frontend wiring can proceed without rediscovering component-to-field intent

### 3. Canonical Mock-Domain Model

Purpose:

- define the underlying mock retail data model that later drives governed responses

Inputs:

- [docs/product/requirements/data-governance.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/data-governance.md)
- [apps/api/src/services/intelligence.ts](/Users/kuanglin/Projects/intelligence-exchange/apps/api/src/services/intelligence.ts)
- [apps/api/src/providers/stub.ts](/Users/kuanglin/Projects/intelligence-exchange/apps/api/src/providers/stub.ts)

Tasks:

- define core mock entities and their relationships
- define source-of-truth fields for metrics that appear across screens
- define dimensions and scopes used for entitlement filtering
- define which source domains remain internal and which may surface in approved aggregate form

Minimum entity families:

- tenants and partner accounts
- users and entitlement profiles
- brands and category hierarchy
- SKUs and item-master attributes
- stores, channels, regions, and geographies
- promotion definitions and funding metadata
- sales and performance facts
- inventory and supply facts
- customer segment aggregates
- reports, exports, and assistant conversation history

Outputs:

- `docs/delivery/mock-data/mock-domain-model.md`

Acceptance criteria:

- every KPI in current contracts maps back to a canonical source entity or fact set
- brand, category, region, and module entitlements can be expressed without ambiguity
- privacy-sensitive customer fields are modeled but not exposed directly in partner-facing outputs

### 4. Realism and Governance Rules

Purpose:

- define the rules that make the mock data believable and safe

Inputs:

- [docs/product/requirements/data-governance.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/data-governance.md)
- [tests/api.test.ts](/Users/kuanglin/Projects/intelligence-exchange/tests/api.test.ts)

Tasks:

- define reconciliation rules across dashboard, assistant, report, and export views
- define privacy and entitlement rules
- define realism rules specific to department-store retail behavior
- define unsupported or prohibited data exposures

Required rule categories:

- metric reconciliation
- entitlement filtering
- aggregate-safe customer treatment
- promotion-lift and ROI consistency
- inventory-risk consistency
- report and export parity with governed preview tables
- assistant traceability consistency with metric IDs, dimensions, and scope

Outputs:

- `docs/delivery/mock-data/realism-rules.md`

Acceptance criteria:

- every rule is testable
- partner-safe and admin-safe data exposure differences are explicit
- no rule requires frontend logic to correct bad data downstream

### 5. Scenario Catalog

Purpose:

- design reusable mock business stories that make the data feel real

Inputs:

- current demo identities in [apps/api/src/demo-identities.ts](/Users/kuanglin/Projects/intelligence-exchange/apps/api/src/demo-identities.ts)
- dashboard and assistant requirements in [docs/product/requirements/screens/README.md](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/README.md)

Tasks:

- define distinct scenario packs rather than one generic dataset
- give each scenario a business narrative, scope, and metric signature
- specify which screens and workflows each scenario must populate

Recommended scenario set:

- strong-performing partner brand
- mixed-performance partner with promo drag
- inventory-stressed assortment
- customer-growth story with aggregate-safe segment insights
- executive multi-brand cross-category view
- limited-entitlement partner view

Outputs:

- `docs/delivery/mock-data/scenario-catalog.md`

Acceptance criteria:

- each scenario explains why numbers change
- scenarios are distinct in both scope and business story
- each scenario can drive multiple surfaces without contradiction

### 6. Derivation Spec

Purpose:

- define how canonical mock facts become governed API responses

Inputs:

- [packages/shared/src/index.ts](/Users/kuanglin/Projects/intelligence-exchange/packages/shared/src/index.ts)
- [apps/api/src/services/intelligence.ts](/Users/kuanglin/Projects/intelligence-exchange/apps/api/src/services/intelligence.ts)

Tasks:

- specify how home payloads are composed from canonical facts
- specify how dashboard responses are derived
- specify how assistant answer variants are derived
- specify how report previews and exports are derived
- specify how metric definitions, freshness, and applied scope filters are attached

Outputs:

- `docs/delivery/mock-data/derivation-spec.md`

Acceptance criteria:

- no major response type depends on handcrafted values that bypass canonical facts
- derivation preserves entitlement boundaries
- report previews and exports derive from the same governed table logic

### 7. Validation and Regression Plan

Purpose:

- make mock-data drift detectable

Inputs:

- contracts in [packages/shared/src/index.ts](/Users/kuanglin/Projects/intelligence-exchange/packages/shared/src/index.ts)
- API tests in [tests/api.test.ts](/Users/kuanglin/Projects/intelligence-exchange/tests/api.test.ts)
- provider tests in [tests/provider.test.ts](/Users/kuanglin/Projects/intelligence-exchange/tests/provider.test.ts)

Tasks:

- define schema checks for all governed responses
- define cross-screen consistency checks
- define entitlement and privacy assertions
- define determinism requirements for scenario fixtures
- define future regression tests and smoke checks

Outputs:

- `docs/delivery/mock-data/validation-checklist.md`

Acceptance criteria:

- validation catches contract drift, realism drift, and safety regressions
- checks are deterministic and local
- tests do not depend on live data sources

## Execution Order

The sequence matters because later lanes depend on earlier decisions:

1. Screen Contract Audit
2. Frontend Consumption Mapping
3. Canonical Mock-Domain Model
4. Realism and Governance Rules
5. Scenario Catalog
6. Derivation Spec
7. Validation and Regression Plan

Do not start scenario authoring before the contract boundary and canonical domain model are stable enough to constrain it.

## Deliverables

Create this folder structure when implementation starts:

```text
docs/delivery/mock-data/
├── README.md
├── screen-contract-matrix.md
├── frontend-consumption-map.md
├── mock-domain-model.md
├── realism-rules.md
├── scenario-catalog.md
├── derivation-spec.md
└── validation-checklist.md
```

Expected implementation-adjacent fixture destinations later:

```text
fixtures/
├── mock-data/
│   ├── canonical/
│   ├── scenarios/
│   └── derived/
```

The canonical layer should represent source-domain truth. The derived layer should only exist where deterministic generated responses need to be snapshotted for tests or demos.

## Primary Risks

- overfitting mock data to the current hardcoded UI instead of the durable contracts
- creating generic retail analytics numbers that do not feel like a Macy's context
- duplicating values independently across screens, causing reconciliation drift
- leaking customer-identity concepts into partner-facing fixtures
- embedding presentational-only state into governed response contracts

## Decisions To Force Early

- which frontend affordances need durable backend metadata versus local UI state
- which filters need selectable option contracts versus applied-filter echoes only
- whether multiple tenants will each get distinct scenario packs or share a common seed base
- which scenario becomes the default demo path for partner and admin views
- how much metric back-calculation is required versus hand-authored fact seeds

## Sub-Agent Structure

One primary orchestrator owns the final plan and later integration. Sub-agents should own only bounded, non-overlapping lanes.

### Sub-Agent 1: Contract Analyst

Ownership:

- `docs/delivery/mock-data/screen-contract-matrix.md`

Objective:

- audit current shared schemas against later frontend population needs

Deliverables:

- covered fields by screen
- missing durable fields
- fields that should remain UI-local

Constraints:

- do not change public contracts in this lane
- do not propose presentational-only backend fields without explicit justification

### Sub-Agent 2: Frontend Consumption Mapper

Ownership:

- `docs/delivery/mock-data/frontend-consumption-map.md`

Objective:

- map each screen region and component group to the exact backend data it should consume later

Deliverables:

- component-to-field matrix
- local UI state versus backend data separation
- notes on placeholder UI behaviors that should not drive contract changes

Constraints:

- do not redesign screens
- stay aligned with the existing prototype and product docs

### Sub-Agent 3: Retail Domain Modeler

Ownership:

- `docs/delivery/mock-data/mock-domain-model.md`

Objective:

- define canonical mock retail entities, fact tables, dimensions, and relationships

Deliverables:

- domain objects
- required fields
- relationship map
- metric source-of-truth mapping

Constraints:

- optimize for department-store retail realism, not generic ecommerce language
- preserve privacy-safe customer modeling

### Sub-Agent 4: Governance and Safety Reviewer

Ownership:

- review comments on `mock-domain-model.md`, `realism-rules.md`, and `scenario-catalog.md`

Objective:

- review the proposed model for entitlement, privacy, and governed-AI consistency

Deliverables:

- findings on unauthorized exposure, unrealistic scope, or contract drift
- rule additions needed for partner-safe and admin-safe views

Constraints:

- customer identity exposure is a failure
- unsupported joins or unrestricted raw-data concepts are failures

### Sub-Agent 5: Scenario Designer

Ownership:

- `docs/delivery/mock-data/scenario-catalog.md`

Objective:

- author realistic business scenarios with clear narratives and metric signatures

Deliverables:

- scenario packs with story, tenant role, scope, and expected KPI pattern
- notes on which screens and workflows each scenario should populate

Constraints:

- each scenario must explain why the numbers move
- scenarios must be distinct enough to validate multiple workflows

### Sub-Agent 6: Validation Designer

Ownership:

- `docs/delivery/mock-data/validation-checklist.md`

Objective:

- define deterministic checks that catch mock-data drift before frontend wiring

Deliverables:

- schema validations
- cross-screen consistency checks
- entitlement and privacy assertions
- fixture determinism checks

Constraints:

- prefer low-ambiguity checks that can become automated tests
- do not depend on external services

## Standard Sub-Agent Brief

Use this brief format for later delegated work:

```text
You own <lane>. Work only within that scope.

Objective:
Produce a reviewable spec for <deliverable> that supports hyper-realistic Macy's retail mock data used later to populate the frontend.

Repository context:
- Shared contracts live in packages/shared/src/index.ts
- Backend shaping lives in apps/api/src/services/intelligence.ts and apps/api/src/providers/stub.ts
- Frontend prototype lives in apps/web/app/page.tsx
- Product requirements live in docs/product/requirements/screens/README.md and docs/product/requirements/data-governance.md

Constraints:
- Do not change public APIs or schemas.
- Do not implement code unless explicitly asked.
- Keep recommendations deterministic, auditable, and reviewable.
- Distinguish clearly between governed backend data and UI-local presentation state.
- Use Macy's and department-store retail context, not generic SaaS analytics examples.
- Preserve entitlement boundaries and privacy-safe customer treatment.

Output format:
1. What exists now
2. Gaps
3. Recommended target shape
4. Risks and open questions
5. Concrete artifact(s) to produce next
```

## Done Definition For The Planning Phase

This planning effort is done when:

- the screen contract boundary is explicit enough that later mock-data work will not invent frontend-only fields by accident
- the canonical mock-domain model can explain every major KPI and table in current governed responses
- the scenario catalog is rich enough to make the UI feel operationally real
- derivation rules are clear enough to avoid one-off handcrafted payloads
- validation rules are specific enough to turn into tests without reinterpretation
- sub-agent briefs are ready for bounded execution without major rediscovery

## Recommended Next Step

Start with the `screen-contract-matrix.md` and `frontend-consumption-map.md` pair. Those two artifacts will determine whether later mock-data work should change contracts, remain within current schemas, or stay frontend-local.

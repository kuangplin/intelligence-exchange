# Data, Governance, and Commercial Requirements

## Required Source Domains

### Transactions / POS

Must include:

- transaction date and time
- basket or order identifier
- line item identifier
- SKU
- store and channel
- units sold
- gross sales
- net sales
- discounts
- returns

### Product / Item Master

Must include:

- SKU
- brand
- category hierarchy
- attributes
- MSRP
- cost where permitted
- lifecycle status

### Promotions and Pricing

Must include:

- promotion ID
- promo type
- start and end dates
- eligible products
- discount depth
- vendor funding where available

### Store / Channel / Geography

Must include:

- store ID
- region
- channel
- store cluster or format where available

### Inventory and Supply

Must include:

- on-hand inventory
- in-stock status
- stockout indicator
- days of supply
- replenishment or lead-time indicators where available

### Customer / Segment Data

Must include:

- internal or pseudonymous customer key
- segment membership
- loyalty status where approved
- approved-grain geography
- repeat and frequency measures

### Cost / Margin

Must include where approved:

- COGS
- margin
- markdown cost
- vendor funding contributions

## Derived Metric Layer

The governed semantic layer must expose at least:

- net sales
- gross sales
- units sold
- average ticket
- gross margin percentage
- sales growth percentage
- incremental sales
- lift percentage
- ROI
- in-stock percentage
- out-of-stock count and rate
- repeat purchase rate
- customer lifetime value or approved proxy
- category share and contribution
- distribution or coverage metrics where applicable

## Data Product Model

Every external-facing data product must define:

- owner
- description
- metric definitions
- grain
- freshness SLA
- entitlement rules
- allowed dimensions
- allowed joins
- privacy classification
- export policy
- version

## AI and Analytics Functional Requirements

The AI and analytics layer must:

- support natural-language questions for approved use cases
- present recommended starter prompts and workflow prompts
- map questions to approved metrics and approved dimensions only
- request clarification for ambiguous questions
- return summary narrative plus chart or table when relevant
- show visible filter context and date range
- expose metric definitions or metric info access
- recommend next-step questions
- allow users to open related dashboards
- allow users to save analysis, export results, and schedule reports where permitted
- expose enough traceability for trust: time range, scope, metrics used, and source data product or semantic source

## Security and Governance Requirements

Authentication and authorization:

- support SSO and other approved enterprise login methods
- enforce MFA where required
- enforce role-based access control
- enforce tenant-aware entitlements

Data governance:

- no unrestricted warehouse access for external users
- no unauthorized joins across protected domains
- privacy-safe customer exposure only
- threshold suppression where applicable
- audit logging for access, exports, and AI requests
- data use agreement acknowledgment before access

AI governance:

- AI must not hallucinate unsupported metrics
- AI must not expose unauthorized data
- only approved prompts and workflows may be promoted in UI
- unsupported questions must return a governed failure mode

## Non-Functional Requirements

Performance:

- primary dashboards should meet enterprise-grade interactive expectations
- common AI responses should feel interactive rather than batch-like
- exports must complete reliably for supported volumes

Reliability:

- data freshness must be visible
- report generation must be stable
- retries and failure messaging must be graceful

Scalability:

- the platform must support multiple external partner tenants
- the entitlement model must scale across brands, categories, and modules

Auditability:

- all sign-ins, exports, report schedules, and AI requests must be logged
- admin changes must be traceable

Usability:

- first-time users must be able to start from Home or AI without formal training
- the interface should guide entry rather than show blank states

## Monetization Requirements

The platform must support commercialization by:

- tenant
- partner tier
- module
- report package
- support level

Potential monetizable modules:

- supplier dashboard access
- promotion analytics
- assortment and supply analytics
- customer segment intelligence
- advanced reporting
- AI assistant premium workflows
- future premium clean-room or advanced analysis access

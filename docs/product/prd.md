# Macy's Intelligence Exchange PRD

## Product Name

Macy's Intelligence Exchange

## Product Purpose

Macy's Intelligence Exchange is a governed external-facing retail intelligence platform for approved suppliers and strategic partners. It provides curated insight products derived from Macy's retail data so external users can make better commercial decisions without direct warehouse access or raw customer-level exposure.

The product is designed to provide:

- supplier performance insights
- promotion effectiveness analysis
- assortment and supply chain visibility
- customer and segment intelligence
- AI-assisted natural language exploration
- exportable and scheduled reporting

## Business Objectives

Primary objective:

- monetize Macy's first-party retail data as a subscription-based or contract-based partner intelligence product

Secondary objectives:

- improve supplier collaboration
- improve supplier funding and trade effectiveness
- reduce friction in insight consumption
- create a foundation for future retail media and closed-loop measurement products
- position Macy's data as a strategic commercial asset

## Problem Statement

External partners need insight into Macy's sales, promotions, assortment, supply, and customer trends. Today those insights are fragmented, manually prepared, difficult to scale, and expensive to support.

Existing internal BI tooling is not appropriate for external users because it:

- requires training
- exposes too much implementation complexity
- is not tenant-safe by default
- does not guide users to the right questions
- does not package insights as monetizable products

The platform must be easy to access, easy to understand, trustworthy, governed, and commercially useful.

## Product Vision

Build a guided retail intelligence workspace for external partners that combines:

- secure access
- curated dashboards
- AI-guided Q&A
- governed reporting
- role-based data entitlements

The experience should feel like:

- a premium enterprise application
- a retailer-supplier collaboration platform
- an analyst copilot
- a trusted source of business truth

## Target Users

Primary users:

- supplier executives
- supplier account managers and sales teams
- supplier category and trade marketing teams

Secondary users:

- Macy's internal admins
- Macy's category, merchandising, and partnership teams

## Core Product Principles

1. AI-first, dashboard-supported.
2. Governed by design.
3. Decision-ready, not raw-data-first.
4. Tenant- and role-aware.
5. Enterprise-grade trust.
6. Commercially extensible.

## In Scope

Functional scope:

- sign-in and authentication
- role-based access control
- partner-specific landing page
- AI chat interface with recommended questions
- executive dashboard
- supplier dashboard
- category performance dashboard
- promotion performance dashboard
- assortment and supply chain dashboard
- customer insights dashboard
- reports and exports
- saved analyses and saved prompts
- admin controls for access and entitlements

Data scope:

- sales and POS transactions
- product hierarchy and item attributes
- promotions and pricing
- store, region, and channel
- inventory and supply metrics
- customer segments and behavioral aggregates
- cost and margin where permitted
- derived metrics and benchmark metrics

## Out of Scope for MVP

- unrestricted SQL workbench for external users
- raw customer-level exports
- self-service model training by partners
- fully open data marketplace
- advanced retail media activation workflows
- partner-authored dashboards
- partner-to-partner collaboration inside the app
- a broad external API ecosystem for all data products

## User Goals

Supplier users must be able to:

- sign in securely
- understand what data is available to them
- ask business questions in plain English
- see current brand, category, and promotion performance
- compare performance across time periods, channels, and regions
- identify risks and opportunities
- export findings or schedule reports

Macy's admins must be able to:

- manage partner access
- assign entitlements by tenant, role, and module
- control which data products are exposed
- review audit history
- manage approved prompts, workflows, and report templates

## Navigation Model

Primary navigation:

- Home
- AI Assistant
- Dashboards
- Promotions
- Assortment and Supply
- Customers
- Reports
- Admin for admin users only

## MVP Definition

MVP must include:

- sign-in page
- personalized home page
- AI assistant with recommended questions
- supplier and partner dashboard
- promotion performance dashboard
- reports and exports
- core entitlements
- audit logging
- approved semantic metrics
- Macy's branding

MVP should preferably include:

- executive dashboard
- assortment and supply dashboard
- saved analyses and recent conversations

MVP excludes:

- advanced external APIs
- broad customer deep-dive tooling
- unrestricted exploration workspace
- a full clean-room environment
- retail media activation

## MVP Acceptance Criteria

The MVP is successful when:

1. An approved external partner can securely sign in.
2. The partner lands on a personalized home page.
3. The partner can ask a natural language question and receive a trustworthy governed answer.
4. The partner can access supplier and promotion dashboards within their entitled scope.
5. The partner can export or schedule an approved report.
6. Macy's admins can manage user access and entitlements.
7. No unauthorized data is visible across screens, exports, or AI answers.
8. Core metrics remain consistent across AI, dashboards, and reports.

## Example User Stories

- As a supplier account manager, I want to log in and ask "How did my brand perform in the last 12 weeks?" so I can assess performance without navigating multiple dashboards.
- As a supplier marketing lead, I want to see which promotions drove the highest lift and ROI so I can allocate future funding more effectively.
- As a supplier planner, I want to identify SKUs at risk of stockout by region so I can address supply risk early.
- As a Macy's platform administrator, I want to assign supplier access only to approved brands and metrics so external data exposure remains controlled.

## Open Delivery Decisions

The following are still open and should be resolved during implementation planning:

- partner pricing and packaging model
- semantic layer technology choice
- AI orchestration and query guardrail architecture
- entitlement engine implementation
- export policy thresholds and suppression rules
- report scheduling infrastructure
- dashboard versus AI rendering balance
- whether the executive dashboard is in MVP or phase 2
- customer insight visibility by partner type
- whether data refresh needs to be daily or near-real-time

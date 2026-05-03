# Product Docs

This folder is the product source of truth for Macy's Intelligence Exchange.

Read in this order:

1. [PRD](/Users/kuanglin/Projects/intelligence-exchange/docs/product/prd.md)
2. [Screen Requirements Package](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/README.md)
3. [Data, Governance, and Commercial Requirements](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/data-governance.md)
4. [Delivery Board](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/board.md)

## Purpose

The structure is intentionally split so agents and humans can work in parallel without re-reading one giant brief:

- `prd.md`: business context, scope, product principles, MVP definition, and success criteria
- `requirements/`: durable functional and non-functional requirements
- `requirements/screens/`: detailed screen inventory, capability/design requirements, navigation requirements, and acceptance checklist
- `../delivery/`: execution-ready epics, workstreams, sequencing, and handoff conventions
- `requirements/screens.md`: legacy summary retained for historical reference only

## Multi-Agent Working Agreement

Use the product docs this way:

- Start with the PRD to understand business intent and scope boundaries.
- Pick one epic from the delivery board with clear dependencies and status.
- Use the epic file as the implementation contract for that lane.
- Record unresolved questions in the epic file or open-decisions list instead of keeping them in chat only.
- Hand off work by updating status, completed scope, remaining risks, and next file/module touchpoints.

## Change Rules

- Update `prd.md` only for product-level scope or policy changes.
- Update `requirements/` when a requirement becomes more specific or testable.
- Update `delivery/` when sequencing, ownership, or execution state changes.
- Avoid duplicating the same requirement in multiple places unless one copy is a deliberate execution summary.

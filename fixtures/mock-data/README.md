# Mock Data Fixtures

These fixtures provide a canonical Macy's retail mock-data corpus plus derived governed backend responses that can later populate the frontend.

## Layout

- `canonical/`: source-of-truth retail entities, aggregates, and operational facts
- `scenarios/`: reusable business narratives and scope definitions
- `derived/`: frontend-consumable governed response fixtures aligned with current shared contracts

## Usage

- Use the `canonical/` layer when adding new screens, reports, or assistant workflows.
- Use the `scenarios/` layer when selecting which business story a demo or test should present.
- Use the `derived/` layer when validating current API contracts or wiring frontend mocks quickly.

The `derived/` layer is intentionally consistent with the current governed backend contract surface in `packages/shared/src/index.ts`.

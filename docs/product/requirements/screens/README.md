# Screen Requirements Package

This folder is the durable source of truth for screen-level product requirements.

Read in this order:

1. [Screen Inventory Matrix](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/screen-inventory-matrix.md)
2. [Capability and Design Requirements](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/capability-design-requirements.md)
3. [Route and Navigation Requirements](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/route-navigation-requirements.md)
4. [Acceptance Checklist](/Users/kuanglin/Projects/intelligence-exchange/docs/product/requirements/screens/acceptance-checklist.md)
5. [Screen Completion Tracker](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/screen-completion-tracker.md)
6. [Agentic Screen Execution Packets](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/agentic-screen-execution-packets.md)

## Scope

These requirements cover every visible navigation destination in the Macy's Intelligence Exchange product:

- top-level app surfaces
- nested subnav surfaces
- operational surfaces such as Data Studio, Settings, and Help & Support
- loading, empty, error, restricted, and entitlement-aware states

The current app can render several surfaces from flat-file fixtures. New work should continue to treat `fixtures/mock-data/` as canonical sample data and `packages/shared/src/index.ts` as the governed contract boundary.

## How Agents Should Use This Package

Before implementing a screen:

1. Find the screen in the inventory matrix.
2. Read its requirements section in the capability/design file.
3. Confirm the route and nav behavior.
4. Pick the matching work packet from the delivery artifact.
5. Update the completion tracker as work moves from `planned` to `implemented` to `verified`.

Do not invent new screen behavior in code before adding the requirement here.

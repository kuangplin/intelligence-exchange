# Delivery Docs

This folder turns product requirements into bounded execution lanes.

Read in this order:

1. [Board](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/board.md)
2. [Workstreams](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/workstreams.md)
3. [Screen Completion Tracker](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/screen-completion-tracker.md) when the task touches app screens or navigation
4. [Agentic Screen Execution Packets](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/agentic-screen-execution-packets.md) when assigning or implementing screen work
5. [Mock Data Plan](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/mock-data-plan.md) when the task is fixture design, mock contracts, or scenario realism
6. An epic file under `epics/`
7. [Handoff Template](/Users/kuanglin/Projects/intelligence-exchange/docs/delivery/handoff-template.md)

## Working Model

The repo keeps one primary orchestrator responsible for the final outcome, but the execution surface is split so parallel agents can own non-overlapping lanes:

- product definition stays under `docs/product/`
- execution sequencing stays under `docs/delivery/`
- each epic is a bounded contract for one implementation lane
- screen completion status stays in `screen-completion-tracker.md`

## Agent Start Rule

Before coding, an agent should be able to answer:

- which epic owns this work
- which modules are likely to change
- what prerequisite epics must land first
- what acceptance criteria define done
- what artifacts must be updated before handoff

If those answers are unclear, fix the epic doc first instead of starting ambiguous implementation.

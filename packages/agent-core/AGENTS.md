# Agent Core Guidance

This package owns agent definitions and orchestration wiring.

- Keep the primary orchestrator explicit and ensure specialist agents have bounded, named responsibilities.
- Make orchestration behavior deterministic where possible and keep fallback behavior obvious.
- Keep tool names, agent names, and instruction text intentional because they are part of the execution contract.
- Route shared telemetry through the observability package rather than logging ad hoc.

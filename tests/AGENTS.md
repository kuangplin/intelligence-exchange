# Tests Guidance

Tests must be deterministic and describe the intended contract, not implementation details.

- Use fixtures and in-memory sinks where possible.
- Do not rely on live APIs, clocks, or network calls.
- Add regression coverage for bugs and contract changes.
- Keep assertions narrow and stable so failures point at the real behavior change.

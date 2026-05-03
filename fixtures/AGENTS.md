# Fixtures Guidance

Fixtures are canonical contracts for tests and evals.

- Keep fixtures minimal, representative, and intentionally versioned.
- Do not overwrite fixtures casually; update them only when the expected behavior changes.
- Avoid embedding environment-specific paths or timestamps.
- Prefer JSON and line-delimited formats that are easy to diff.

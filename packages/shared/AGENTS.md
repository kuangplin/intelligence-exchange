# Shared Package Guidance

This package is contracts-only.

- Keep this package limited to schemas, types, and validation helpers that are safe to share across apps.
- Do not add network calls, runtime orchestration, UI code, or logging sinks here.
- Make schema changes intentionally because they affect both apps and tests.
- Keep defaults explicit and backward-compatible unless the contract must change.

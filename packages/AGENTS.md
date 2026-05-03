# Packages Guidance

Shared packages must stay narrow and reusable.

- Keep package code free of app-specific assumptions.
- Put shared schemas, orchestration helpers, and observability primitives in the appropriate package, not in an app.
- Avoid side effects at module load time.
- Preserve stable exports and package names unless the change is coordinated.

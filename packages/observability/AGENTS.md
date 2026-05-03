# Observability Guidance

This package defines the event surface for tracing and diagnostics.

- Keep event names, payload keys, and trace context behavior stable and JSON-serializable.
- Prefer deterministic clocks or injectable `now()` functions in tests.
- Keep sinks simple and composable.
- Record workflow boundaries as structured events instead of free-form strings.

# Web App Guidance

This app is a frontend prototype and should stay visually strong, deterministic, and interaction-light.

- Keep page components focused on rendering and state transitions that are local to the UI.
- Use static assets from `public/` or the component tree; do not introduce remote dependencies unless required.
- Preserve responsive behavior on desktop and mobile.
- Keep the screen flow and hotspot logic explicit so it remains easy to review.
- Do not move business rules into the UI when they belong in shared schemas or the API.

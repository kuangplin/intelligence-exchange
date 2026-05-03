# Scripts Guidance

Scripts should be narrow operational helpers.

- Keep each script focused on one job with a clear input and output.
- Prefer deterministic behavior and explicit exit codes.
- Avoid adding application logic here; scripts should orchestrate, not implement product behavior.
- Document any required environment assumptions directly in the script or adjacent docs.

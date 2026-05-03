# Evals Guidance

Evals are replayable behavior checks and should stay canonical.

- Treat `evals/definitions/` and `fixtures/` as source-of-truth inputs.
- Keep runners deterministic and avoid hidden environment dependencies.
- Generated reports should be reproducible from the runner, not edited by hand.
- Make case names, expected specialists, and fixture references explicit.

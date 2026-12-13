Original prompt: Make the demo seed and Causality Feed collapsable to just SVG charecters. World Theater looks interesting but it can be better imoporve it

2026-02-27
- Added card-level collapsed mode for Demo Seeds and Causality Feed with icon-only SVG buttons.
- Wired collapse state in mandate-zero-mvp so both panels can be toggled independently.
- Upgraded World Theater visuals with atmospheric overlays, ring accents, tactical status pills, and connection lanes between regions.
- Hardened mobile stability by disabling postprocessing effects in coarse-pointer / narrow viewport mode.
- Validation run: typecheck, lint, unit tests, repeated mobile tapflow, and AGENT_RUN_E2E=1 agent loop all pass.

TODO / follow-up
- Consider restoring full native Bulgarian copy (transliterated text was used in two updated cards and scene overlays).
- If desired, persist panel collapsed state in localStorage so user preference survives reload.
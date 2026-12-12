# CURRENT STATE

**Updated:** 2026-12-13

| | |
| --- | --- |
| Baseline commit | `47c374b40ab35d89c39f53452febaceed8839f86` (on `main`) |
| Working branch | `enhancement/premium-3d-experience` |
| `main` | untouched, not pushed to |
| Current phase | **Phase 00 — audit, protection, persistent memory** |
| Phase status | Work complete; awaiting owner approval |
| Approval status | **Phase 01 NOT approved. Do not begin enhancing.** |

## Completed in Phase 00

- Environment inspected and recorded (Node 24.18.0, npm 11.16.0, Python 3.14.7,
  Blender 5.3.0 at `D:/blender.exe`, Chrome for Playwright, Vercel CLI 59.5.0).
- Baseline commit recorded; clean tree confirmed; no uncommitted work existed.
- Enhancement branch created from the baseline commit.
- Architecture read end to end: research notes, `parts.py`, `export.py`, the kit
  manifest, app logic, store, pricing, i18n, camera, animation, interior view,
  share encoding, the four test files and all three harnesses.
- Every claim in the provided summary verified against the repository.
- Dependencies installed from the lockfile; tests, build, dev server, screenshot
  harness, configuration enumeration and the Blender geometry audit all executed.
- 15 baseline screenshots saved to `qa/baseline/`.
- Persistent memory established: `AGENTS.md`, `CLAUDE.md`, `PROJECT_BRIEF.md`,
  `MASTER_CHECKLIST.md`, `CURRENT_STATE.md`, `DECISIONS.md`, `BASELINE_REPORT.md`.
- Folders created: `prompts/`, `qa/baseline/`, `qa/enhanced/`, `enhancement-notes/`.

## Not done, by design

- No change to any existing source file. The only additions are documentation,
  QA folders and one new helper, `qa/shot_url.mjs`.
- No enhancement, redesign, refactor or dependency change.

## Blockers

None blocking Phase 00. Two things to settle before later phases:

1. **B-01** — the predator skirt sits 60 mm below ground in 48 skids
   configurations. Must be settled before any phase that changes the ground
   plane. Needs a geometry decision, not a guess.
2. **Commercial input (B-07)** — prices, the hen-capacity conflict and the price
   conflict are owed by BioGreen. Phase 03 can present them honestly either way,
   but cannot resolve them.

## Next action

Owner reviews `BASELINE_REPORT.md` and either approves Phase 01 or redirects the
enhancement priorities. **Nothing proceeds until then.**

# STATE — mechanical fidelity and viewing experience

## Current phase
**Phase 00 — investigation. COMPLETE. Awaiting approval.** No implementation
has begun.

## Baseline
| | |
|---|---|
| branch | `mechanical/visual-polish` |
| baseline commit | **`463cb2b`** |
| branched from | `geometry/forensic-polish` (pushed) |
| `main` | `a245874` — does **not** contain `c4d3127` or `463cb2b` |
| tests at baseline | **Vitest 112 passing** |
| build at baseline | clean, 10.26 s |
| frame time, cutaway | median 5.0 ms, p95 5.6 ms, 0 frames over 33 ms |
| console errors | 0 |

## Completed in Phase 00
- Read AGENTS.md, CLAUDE.md and the prior geometry documentation.
- Preserved and committed outstanding work before branching (`c4d3127`, `463cb2b`).
- Branch created, baseline recorded.
- Browser baseline captured — `qa/mechanical/`.
- Nest mechanism investigated against the photograph.
- Blender nest assembly inspected and measured.
- Cutaway artifact reproduced and localised by five subtractive tests.
- Performance measured.
- Playwright's missing chromium found and reinstalled.

## Remaining — Phase 01 onward, not started
1. The 98.5 mm shutter gap (issue 3).
2. The cutaway artifact's actual source (issue 5) — experiment named in QA_REPORT.
3. The nest grid against the photograph (issue 4).
4. A clean raw interior view and a ghosted exterior view (issue 7).
5. Step Inside opening facing a wall.
6. Stuttering (issue 6) — not reproduced; needs the reporter's conditions.

## Modified files, Phase 00
Investigation only. New: `qa/shot_mechanical.mjs`,
`qa/isolate_artifacts.mjs`, `qa/mechanical/*`, `docs/mechanical-visual-polish/*`.
**No change to `blender/`, `configurator/src/` or the kit.**

## Blockers
- **The brief's three screenshots were not attached.** IMAGE 01 and 03
  substituted with fresh captures. See REFERENCE_EVIDENCE.md.
- **No renderer handle in the production build**, so draw calls, triangle
  counts and live toggles are unavailable. `qa/isolate_artifacts.mjs` is
  ready for when one exists.
- **Stuttering not reproduced** on this machine.

## Reference uncertainties
Listed in REFERENCE_EVIDENCE.md. The important ones: whether the lever and
lid are mechanically coupled (**assumed not**), and how far the lid really
opens (**G-011**, unresolved).

## Screenshots
`qa/mechanical/` — `01-exterior`, `02-cutaway`, `03-stepinside`,
`05-lids-opening`, `06-lids-open`, `07-lids-shut-again`, `dpr-1`, `dpr-2`,
`zoom-far`, `zoom-near`, `angle-front`, `angle-side`, `angle-top`,
`baseline.json`.

## Last verified commit
`463cb2b` — audits clean, Vitest 112, build clean.

## Next required action
**Present Phase 00 and wait for approval.** Do not begin implementation.

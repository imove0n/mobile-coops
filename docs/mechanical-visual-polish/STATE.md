# STATE — mechanical fidelity and viewing experience

## Current phase
**Phase 01 — the nesting assembly. COMPLETE. Awaiting approval.**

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

## Phase 01 — what changed, and what it corrected

**The reference images were in the repository the whole time** - 782 of
them. `30-Q0040-SP-05-nestaustrieb.jpg` at full size settles in one look
what two phases guessed at: the nest roof is **two panels**, a fixed rear
one overhanging a moving front one. "Nest roof half-opens inside for
cleaning" was RIGHT; what was misread was WHICH half. See D-119.

| | before | after |
|---|---|---|
| roof | one full-depth slab | **two panels**, rear fixed, front moving |
| hinge | wall edge | **the seam**, y -0.9156 z 1.816, axis +X |
| material | `zinc_sheet` | **`lid_board`**, grey-faced ply, tan edge |
| cheek top | straight slope | **stepped**, following both panels |
| shutters | 98.5 mm below the lid | **reach it**, 400 mm, folded lip |
| nest floor | dark matting | **green mesh lattice**, 38 bars |
| swing | 36.1 deg | **54.4 deg** |

Two bugs found and fixed, both mine: the legs loop uses `sy` as its
iterator and **clobbered the seam**, building the leaf a metre outside the
coop; and a 30 mm step let the sloping rear panel dip 5 mm into the leaf.
Now 42 mm, 9.1 mm measured clearance.

Verified: audit **0 unexpected**, nothing added to `EXPECTED`; audit_deep
35 / **0 outside it**; audit_mount **908 of 908, 0 floating / 0 inside out
/ 0 duplicate**; check_attachment nest_lid **0.00 mm flat**; manifest still
**6 openings**; Vitest **117**; build clean; 0 console errors.

Open and recorded, not faked: **MV-009** the shutters are rigid so they
project instead of hanging; **MV-010** 54.4 deg against the photograph's
~120, blocked on G-011.

## Next required action
**Present Phase 01 and wait for approval.** Steps 6 and 7 (lever, landing rails) were verified against the photograph and left alone; MV-009 and MV-010 are the named gaps.

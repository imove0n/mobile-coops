# CHECKLIST

No box is ticked without evidence. A box with a path beside it has that
evidence on disk.

## Phase 00 — investigation
- [x] AGENTS.md and prior documentation read
- [x] Git status inspected, user changes preserved — `c4d3127`, `463cb2b` committed and pushed
- [x] Baseline commit recorded — `463cb2b`
- [x] Development branch created — `mechanical/visual-polish`
- [x] Baseline tests — Vitest **112 passing**
- [x] Baseline performance — `qa/mechanical/baseline.json`
- [x] Baseline browser screenshots — `qa/mechanical/*.png`
- [x] Persistent task memory created — this directory
- [x] Nesting mechanism investigated — REFERENCE_EVIDENCE.md
- [x] Confirmed separated from assumed — REFERENCE_EVIDENCE.md
- [x] Blender nest assembly inspected and measured — QA_REPORT.md
- [x] Cutaway artifacts reproduced — `qa/mechanical/02-cutaway.png`, `dpr-2.png`
- [x] Cutaway artifacts isolated one variable at a time — QA_REPORT.md, 5 tests
- [ ] **Cutaway artifact root cause CONFIRMED** — localised, not identified; experiment named
- [x] Stuttering investigated — **not reproduced**, 0 frames over 33 ms
- [ ] **Draw calls / triangle counts** — blocked, no renderer handle
- [x] Prioritised implementation checklist — MASTER_PLAN.md
- [x] Remaining uncertainties listed — REFERENCE_EVIDENCE.md

## Phase 01 — the nesting assembly
- [x] Correct assembly structure — two panels, rear fixed, front moving
- [x] Correct hinge axis — on the seam, +X, from one source (`nest_roof()`)
- [x] Hinge stationary relative to the enclosure — barrel is in `nest`
- [x] Cover stays attached — `check_attachment` 0.00 mm, flat at every pose
- [x] Cover does not intersect the side panels or the fixed rear panel — 9.1 mm clearance
- [x] No ceiling collision — swing 54.4 deg against a measured 56.6 deg limit
- [x] Shutters joined to the lid they hang from — MV-001 closed
- [x] Internal green grid is a lattice, not a rectangle — 38 bars
- [x] Materials corrected — `lid_board` grey-faced ply, not metal sheet
- [x] No floating components — audit_mount 0 floating, 908 of 908 measured
- [x] No unexplained intersections — audit 0 unexpected, nothing added to EXPECTED
- [x] Existing configurations functional — 192, manifest still 6 openings
- [x] Existing tests pass — Vitest 117, up from 112
- [ ] **Curtains respond to gravity when raised** — MV-009, touches the manifest contract
- [ ] **Open-state silhouette matches the photograph** — MV-010, blocked on G-011
- [ ] Side lever re-derived from the photograph — verified, not rebuilt

## Phase 02 onward — NOT STARTED
- [ ] Cutaway artifact source confirmed, then fixed
- [ ] Nest grid compared to the photograph
- [ ] Clean raw interior view
- [ ] Ghosted exterior view
- [ ] Step Inside no longer opens facing a wall
- [ ] Stuttering reproduced on the reporter's machine, or closed as not-reproducible

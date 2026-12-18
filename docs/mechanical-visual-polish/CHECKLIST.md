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

## Phase 01 onward — NOT STARTED
- [ ] Shutters joined to the lid they hang from
- [ ] Cutaway artifact source confirmed, then fixed
- [ ] Nest grid compared to the photograph
- [ ] Clean raw interior view
- [ ] Ghosted exterior view
- [ ] Step Inside no longer opens facing a wall
- [ ] Stuttering reproduced on the reporter's machine, or closed as not-reproducible

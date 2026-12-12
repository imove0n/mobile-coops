# CURRENT STATE

**Updated:** 2026-12-13 (end of Phase 01)

| | |
| --- | --- |
| Baseline commit | `47c374b40ab35d89c39f53452febaceed8839f86` (on `main`) |
| Working branch | `enhancement/premium-3d-experience` |
| `main` | untouched, not pushed to |
| Current phase | **Phase 01 — product research and experience audit** |
| Phase status | Work complete; awaiting owner approval |
| Approval status | Phase 00 approved. Phase 01 delivered. **Phase 02 NOT approved — no enhancement may begin.** |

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

## Completed in Phase 01

- Existing research reviewed, not repeated: 333-line spec note, `addons.md`,
  21 captured pages. No page re-fetched, no access restriction touched.
- 797 reference images confirmed present locally and correctly untracked; the
  key photographs inspected for material and detail. None redistributed.
- All 23 named components verified against the 31 parts in the repository.
- Verified, estimated and unresolved specifications separated and recorded.
- The running application explored at 1440×900, 834×1112 and 390×844, in German
  and English, including a throttled first load; 12 further shots in
  `qa/baseline/`, reproducible with `qa/shot_experience.mjs`.
- 8 defects and 10 opportunities recorded, kept apart.
- 18 enhancements scored and ordered into six blocks.
- Commercial discrepancies preserved; no price invented, no conflict settled.
- Deliverables: `enhancement-notes/PRODUCT_UNDERSTANDING.md`, `UX_AUDIT.md`,
  `MATERIAL_REFERENCE.md`, `ENHANCEMENT_OPPORTUNITIES.md`.

## Not done, by design

- No change to any existing source file, in either phase. The additions are
  documentation, the QA folders, and two helpers: `qa/shot_url.mjs` and
  `qa/shot_experience.mjs`.
- No enhancement, redesign, refactor or dependency change.

## Blockers

None blocking Phase 01. Three things to settle before later work:

1. **B-01 / E-09** — the predator skirt sits 60 mm below ground in 48 skids
   configurations. It is invisible today and becomes visible the moment the
   ground changes, so the geometry fix must come **before** Block E's ground
   work. Needs a product decision: shorten the skirt, or hang it from the frame.
2. **Commercial input (B-07)** — prices, the hen-capacity conflict and the price
   conflict are owed by BioGreen. E-12 can *show* the conflict; nothing here can
   settle it.
3. **Payload budget** — any textured material work needs an agreed ceiling, or
   the 123 KB kit quietly becomes megabytes.

## Next action

Owner reads `enhancement-notes/ENHANCEMENT_OPPORTUNITIES.md` and chooses which
block to approve first. The recommendation is Block A (five small fixes, almost
no risk) followed by Block B (the premium look). **Nothing proceeds until then.**

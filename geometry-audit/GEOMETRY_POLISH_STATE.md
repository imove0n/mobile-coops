# Geometry polish — state

**Updated:** 2026-12-18 (Phase 01, exterior correction)

| | |
| --- | --- |
| Baseline commit | `2f8e1e4` — `Independent QA against the production build, and one flicker it found` |
| Branch | `geometry/forensic-polish`, cut from that commit |
| `main` | `e38a647` (PR #3). Untouched by this phase; nothing pushed. |
| Current phase | **Phase 01 — exterior geometry correction** |
| Phase status | Corrections applied and verified; **awaiting approval** |
| Production deployment | Untouched. Nothing deployed from this branch. |

## Baseline, recorded before anything was looked at

| | |
| --- | --- |
| Vitest | 89 passed, 8 files |
| Reachable configurations | 192, 128 distinct part sets |
| `blender/audit.py` | 456 co-visible pairs, 6 leaves, **0 unexpected intersections** |
| Ground clearance | skirt −0.060 m on skids in 48 configurations (BE-R01, pre-existing) |
| `coop_kit.glb` | 376,956 B — matches the manifest's `kitBytes` |
| Production bundle | 1,287.88 kB JS / 365.46 kB gzipped, 28.27 kB CSS |
| Browser | 0 console errors, 0 failed requests across the audit's own capture run |

## What this phase produced

| | |
| --- | --- |
| `blender/forensic.py` | Intra-part penetration and mesh health. **New instrument.** |
| `blender/audit_deep.py` | Depth-measuring collision audit, 36-step sweeps, leaf-vs-leaf. **New instrument.** |
| `geometry-audit/glb_forensic.py` | What the shipped GLB actually contains. **New instrument.** |
| `blender/render_forensic.py` | Fit-to-bounds close-ups of the audited assemblies. |
| `qa/shot_geometry.mjs` | The same places, in the browser. |

`blender/audit.py` is **unchanged**. It is the gate every earlier phase was
measured against, and replacing it would make those results incomparable.
The new instruments run beside it.

## Phase 01

| issue | outcome |
| --- | --- |
| **G-001** pop hole hinge | **VERIFIED** — axis 16.45 → 5.41 mm, worst gap 33.24 → 1.73 mm, series flat. Manifest pivot changed on photographic evidence. |
| **G-004** `revolve()` | **VERIFIED** — 52 zero-area faces → 0 |
| **G-004b** skid profile | **VERIFIED** — 16 → 0. New; found by the same scan, different cause. |
| **G-005** bevel multiplier | **VERIFIED** — 242 → 2, both made by the bevel itself |
| **G-006** coplanar | **INVESTIGATING** — 358 → 45; 290 were consequences of G-004 |
| **G-003** egg hatch surround | **BLOCKED** — the two *Eierklappe* photographs are the same image, and it is of the nest's egg channel, not the hatch |
| **G-002** nest lid | OPEN — interior, out of this phase's scope |
| G-007 / G-008 / G-009 | OPEN — coverage and the 211 unreviewed groups |

Kit 376,956 → **375,540 B**. 89 tests, 192 configurations, `audit.py` 0
unexpected with **nothing added to EXPECTED**, `audit_deep.py` 35 rows and
0 unexempt, five browser harnesses clean.

## Next action

Present Phase 01 and wait for approval.

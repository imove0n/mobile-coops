# Geometry polish — state

**Updated:** 2026-12-18 (Phase 00, forensic audit)

| | |
| --- | --- |
| Baseline commit | `2f8e1e4` — `Independent QA against the production build, and one flicker it found` |
| Branch | `geometry/forensic-polish`, cut from that commit |
| `main` | `e38a647` (PR #3). Untouched by this phase; nothing pushed. |
| Current phase | **Phase 00 — forensic geometry and assembly audit** |
| Phase status | Audit complete; **no geometry corrected, awaiting approval** |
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

## Next action

Present the audit and wait for approval. No geometry is to be corrected
until the issue register has been read and the correction sequence agreed.

# Geometry polish — regression report

**Phase 00 changed no geometry.** This records the baseline the corrections
will be measured against, and confirms that the audit itself moved nothing.

## Nothing was touched

| | |
| --- | --- |
| `blender/parts.py` | unchanged |
| `blender/detail.py`, `materials.py`, `textures.py`, `export.py` | unchanged |
| `blender/audit.py` | **unchanged** — the gate every earlier phase was measured against |
| `configurator/public/models/coop_kit.glb` / `.json` | unchanged, 376,956 B |
| `configurator/src/**` | unchanged |

Everything this phase added is new: four instruments, one browser harness,
five documents and the evidence they produced.

## Baseline

| measurement | value | instrument |
| --- | --- | --- |
| Vitest | 89 passed, 8 files | `npx vitest run` |
| Reachable configurations | 192, 128 distinct part sets | `audit_configs.mjs` |
| Co-visible pairs | 456, 6 leaves | `blender/audit.py` |
| Unexpected intersections | **0** | `blender/audit.py` |
| Unexpected intersections, 36-step sweeps and leaf-vs-leaf | **0** | `blender/audit_deep.py` |
| Penetrations ≥ 0.3 mm, part level | 35, all exempt | `blender/audit_deep.py` |
| Penetrations ≥ 0.3 mm, inside parts | **643 in 268 groups** | `blender/forensic.py` |
| Zero-area faces, pre-join | 68 in 4 builders | `blender/forensic.py` |
| Zero-area faces, as exported | 242 | `blender/forensic.py` |
| Loose vertices / edges used by 3+ faces | 0 / 0 | `blender/forensic.py` |
| Worst leaf-to-host gap through travel | **33.24 mm** (`pop_hole_leaf`) | `blender/check_attachment.py` |
| Ground clearance | skirt −0.060 m on skids, 48 configurations | `blender/audit.py` |
| GLB nodes / meshes / materials | 31 / 31 / 30, all identity transforms | `glb_forensic.py` |
| Production bundle | 1,287.88 kB JS, 365.46 kB gzipped | `npm run build` |
| Browser console errors | 0 | `qa/shot_geometry.mjs` |

## What a correction has to keep

Any Phase 01 change must leave all of these where they are:

- 89 tests, 192 configurations, 128 part sets
- `audit.py`: 0 unexpected intersections — **and the EXPECTED set must not
  grow to accommodate a fix**
- `audit_deep.py`: no row that is not already exempt
- `check_attachment.py`: every leaf under 1 mm at every step
- `forensic.py`: zero-area faces 0, group count not growing unexplained
- `glb_forensic.py`: nodes, meshes, manifest agreement, identity transforms
- The manifest contract, except where a pivot change is explicitly approved
  (G-001 proposes one)
- 0 console errors in the browser

## Re-running it

```
node audit_configs.mjs
blender --background --factory-startup --python blender/audit.py-equivalent   # import audit; audit.run()
blender --background --factory-startup --python blender/audit_deep.py
blender --background --factory-startup --python blender/forensic.py
blender --background --factory-startup --python blender/check_attachment.py
blender --background --factory-startup --python blender/render_forensic.py
python -I geometry-audit/glb_forensic.py configurator/public/models/coop_kit.glb
python -I geometry-audit/build_issues.py
node qa/shot_geometry.mjs
```

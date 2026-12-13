# PHOTOREALISM STATE

**Updated:** 2026-12-13 (end of photorealism Phase 04)

| | |
| --- | --- |
| Baseline commit | `683fd41` (end of photorealism Phase 03) |
| Working branch | `photorealism/product-accuracy` |
| `main` | untouched at `47c374b` |
| Current phase | **Photorealism Phase 04 — studio lighting and camera** |
| Phase status | Complete; evidence in `qa/photorealism/studio/` and `.../comparisons/` |
| Approval status | **Awaiting approval.** Nothing merged, nothing pushed |

## Done in this phase

- `blender/studio.py` — a reusable product-photography scene: cyclorama,
  key/fill/rim at real sizes, neutral gradient world, AgX. The evidence rig
  in `render_views.py` is untouched, so every earlier before/after stays
  reproducible. D-073.
- **Exposure calibrated against the manufacturer's own studio shot** —
  lit green within 2%, shaded green within 3%, contrast 4.03 against 3.85.
  Closes PR-030. D-075.
- **AgX chosen by measurement**, not preference: it lands the green exactly
  where Filmic runs 20% hot and flattens the galvanising. D-074.
- Thirteen reference renders and thirteen side-by-side composites.
- A real interior cutaway: the ceiling comes off, not just the roof. D-077.

## The calibration, in one table

| | render | photograph | ratio |
| --- | --- | --- | --- |
| lit wall | 0.1714 **0.2195** 0.1500 | 0.1248 **0.2159** 0.1470 | 1.37 / **1.02** / 1.02 |
| shaded wall | 0.0423 **0.0545** 0.0382 | 0.0331 **0.0561** 0.0409 | 1.28 / **0.97** / 0.93 |
| lit : shade | **4.03** | **3.85** | 1.05 |

Red runs 1.3x high and is reported rather than chased: the three reference
photographs disagree with each other about R/G by more than that, and this
render sits inside their spread.

## Nothing in the application changed

No geometry, no materials, no kit, no app source. The kit is still
376,956 B, the audit still 456 pairs with 0 unexpected, 192 configurations,
76 tests. This phase is Blender-side only, which is what the brief asked
for - it defers the browser explicitly.

## Blockers

1. **PR-024 — the water tank.** Four photographs, three of them official
   spec cards, against one untitled CAD illustration. The model still
   follows the drawing. BioGreen's call; the recommendation is to build what
   the photographs show.
2. **Blender MCP**, if you want work done in your open session rather than
   headless.

## Next action

Owner reviews `qa/photorealism/comparisons/` - thirteen composites, the same
camera under the old rig and the new studio - and approves or redirects.

Next after that is the **browser**: three.js will not reproduce these numbers
from the same settings, because it rasterises against an environment map
where Cycles path-traces. That is the calibration the brief defers, and
PR-032 (zoom-to-component for capture) belongs with it.

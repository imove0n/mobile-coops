# PHOTOREALISM STATE

**Updated:** 2026-12-13 (end of photorealism Phase 03)

| | |
| --- | --- |
| Baseline commit | `5c12a9b` (end of photorealism Phase 02) |
| Working branch | `photorealism/product-accuracy` |
| `main` | untouched at `47c374b` |
| Current phase | **Photorealism Phase 03 — interior equipment** |
| Phase status | Complete; evidence in `qa/photorealism/interior/` |
| Approval status | **Awaiting approval.** Nothing merged, nothing pushed |

## Done in this phase

- Five product-page spec cards opened for the first time: `28-lieferumfang`,
  `29-saubere-eier`, `30-nestaustrieb`, `31-artgerecht`, `32-trinksystem`.
  They are photographs of the delivered product and they settle most of the
  interior.
- Perches rebuilt: rectangular battens on white painted steel with a bracket
  under every rung. Centre lines unchanged. D-066.
- The droppings grid is light grey plastic, brighter than the floor it
  stands on. D-067.
- The nest gains its two red shutters, ply cheeks, a coated-ply lid, batten
  landing rails, tube legs and a black lever grip. D-068.
- The bell drinker hangs, with adjuster, cord, translucent hose and ceiling
  valve. The pan does not move. D-069.
- The audit caught the hose running through the interior lamp, and the fix
  was also the more accurate route. D-072.
- `qa/shot_interior.mjs` now measures the restore in pixels instead of
  hashing the file, and reports 0 pixels moved. D-071.

## Measurements

| | Phase 02 | Phase 03 |
| --- | --- | --- |
| Kit | 371,000 B | **376,956 B** of 400 KB |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** |
| Configurations | 192 / 128 | **192 / 128** |
| Tests | 76 | **76** |
| Harnesses | 8, 0 failures | **8, 0 failures, 0 console errors** |
| Draw calls / frame | 263 / 230 | **279 / 246** |
| inside @6x throttle | 64.7 fps | **56.1 fps** |

Interior pixel movement against Phase 02: 40% to 86% across nine cameras.

## Blockers

1. **PR-024 — the water tank.** No longer evenly balanced: **four
   photographs, three of them official spec cards, against one untitled CAD
   illustration.** The model still follows the drawing and this phase did not
   change it, because moving the tank changes the interior layout and the
   audit, and because it was called BioGreen's decision twice in writing.
   **The recommendation is to build what the photographs show.** One commit.
2. **Blender MCP**, if you want work done in your open session rather than
   headless. Still not registered with this CLI.

## Next action

Owner reviews `qa/photorealism/interior/` — nine before-and-after pairs — and
either approves, or answers PR-024.

What is left in the matrix after this phase is lighting: PR-029 the studio
preset, PR-030 exposure calibrated against the hero photograph, PR-031 an
ambient-occlusion term, PR-032 zoom-to-component for capture.

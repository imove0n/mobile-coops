# PHOTOREALISM STATE

**Updated:** 2026-12-13 (end of photorealism Phase 02)

| | |
| --- | --- |
| Baseline commit | `9f86a1b` (end of photorealism Phase 01) |
| Working branch | `photorealism/product-accuracy` |
| `main` | untouched at `47c374b` |
| Current phase | **Photorealism Phase 02 — PBR materials and texture production** |
| Phase status | Complete; evidence in `qa/photorealism/materials/` |
| Approval status | **Awaiting approval.** Nothing merged, nothing pushed |

## Done in this phase

- `blender/textures.py` — six tileable families as twelve maps, generated
  here. Nothing downloaded, no photograph projected. D-059.
- One UV layer in metres, projected per VERTEX so nothing splits, with each
  material scaling its own tile through `KHR_texture_transform`. D-060.
- Spangle on the galvanising, orange peel on the coat, the Siebdruck mesh on
  the floor, a true 156 mm cell grid on the PV module, moulding texture on
  seven plastics.
- The green albedo **measured and left alone**: three photographs disagree
  with each other by more than any disagrees with the model. D-061.
- Glazing is transparent in the kit as well as the renderer, so a Cycles
  render and the browser finally show the same window. D-063.
- **The door's window had never been cut through the leaf.** D-064.
- Two verification tools, both of which found real bugs: `glb_report.py`
  caught the roughness factors exporting wrong (D-062), and
  `check_textures.mjs` watches the browser's own WebGL uploads.

## Measurements

| | Phase 01 | Phase 02 |
| --- | --- | --- |
| Kit | 215,332 B | **371,000 B** of a 400 KB budget |
| of which images | 0 | 72,336 B — 12 WebP |
| of which UVs | 0 | ~87,000 B |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** |
| Configurations | 192 / 128 | **192 / 128** |
| Tests | 76 | **76** |
| Harnesses | 8, 0 failures | **8, 0 failures, 0 console errors** |
| Draw calls / frame | 263 / 230 | **263 / 230 — unchanged** |
| inside @6x throttle | 74.9 fps | **64.7 fps** |

Texturing costs about 14% of the interior frame rate and no draw calls: the
cost is in the fragment shader, not the scene graph. Across the whole
photorealism programme the interior has gone 80.2 to 64.7 fps at a 6x CPU
throttle, against a 30 fps target.

## Blockers

1. **PR-024** — the water tank. Two manufacturer sources disagree. BioGreen's
   call, not engineering's. Still the only category-D item.
2. **Blender MCP**, if you want work done in your open session rather than
   headless. Still not registered with this CLI.

## Next action

Owner reviews `qa/photorealism/materials/` — nine before-and-after pairs,
same camera, same neutral studio — and approves or redirects.

What is left in the matrix after this phase is lighting: PR-029 the studio
preset, PR-030 exposure calibrated against the hero photograph, PR-031 an
ambient-occlusion term, PR-032 zoom-to-component for capture. That is Wave 1,
and it is where the resemblance to the manufacturer's product photography is
actually won.

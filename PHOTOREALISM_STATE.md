# PHOTOREALISM STATE

**Updated:** 2026-12-13 (end of photorealism Phase 01)

| | |
| --- | --- |
| Baseline commit | `8311a39` (end of photorealism Phase 00) |
| Working branch | `photorealism/product-accuracy` |
| `main` | untouched at `47c374b` |
| Current phase | **Photorealism Phase 01 — hard-surface geometry and manufacturing detail** |
| Phase status | Complete; evidence in `qa/photorealism/` |
| Approval status | **Awaiting approval.** Nothing merged, nothing pushed |

## Done in this phase

- `blender/detail.py` — a new module holding every fitting, called from
  thirteen sites in `parts.py`. Cosmetic geometry kept apart from
  collision-critical geometry in the source, which is the only place the
  manifest contract allows it to be kept apart.
- **Shading, not just bevelling.** `join_part` now smooths by angle and bakes
  weighted normals, so the approved 1.5 mm chamfer carries a gradient instead
  of a facet line. D-054.
- Remodelled: door furniture, butt hinges on the published axis, door seal,
  window guard, window hood and jamb straps, window sash, tyres, rims,
  drawbar coupling, chassis gussets, skid brackets, wing knobs, gutter lip,
  egg-hatch rolled edge, perch ends, feeder lid grip, trim screws.
- **The interior lamp is modelled**, from a photograph. D-056.
- Two research readings corrected in place and marked as superseded. D-055.
- A defect in our own evidence found and fixed: two close-ups had been
  rendering bare wall since Phase 03.

## Measurements

| | before | after |
| --- | --- | --- |
| Faces | 23,010 | 33,202 |
| Kit | 274,620 B | **215,332 B** |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** |
| Manifest diff | — | `kitBytes` only |
| Configurations | 192 / 128 | 192 / 128 |
| Tests | 76 | 76 |
| Harnesses | 8 | 8, 0 failures, 0 console errors |
| Draw calls / frame | 247 | 263 |
| inside @6x throttle | 80.2 fps | 74.9 fps |

**The payload question is answered.** The kit is smaller than it was while
carrying 44% more geometry, so 215 KB of the 400 KB allowance is used and
Wave 3's ~140 KB of textures fits with room over.

**The frame-rate cost is real and reported**: about 7% inside, from the three
new materials, because a merged mesh draws once per material group and the
shadow pass draws each again. Still 74.9 fps against a 30 fps target.

## Blockers

1. **PR-024** — the water tank. Two manufacturer sources disagree. BioGreen's
   call, not engineering's. The only category-D item.
2. **UV layers** for Wave 3 textures: mesh data, so approval. The payload
   objection that stood beside it is gone.
3. **Blender MCP**, if you want work done in your open session rather than
   headless. Still not registered with this CLI.

## Next action

Owner reviews `qa/photorealism/enhanced/` against `qa/showcase/beveled/` and
`qa/photorealism/baseline/views/`, then approves or redirects. The natural
next step is **Wave 1** — the lighting and material work, which is where the
resemblance to the manufacturer's product photography is actually won, and
which now includes real transmission for the window sash and the glazing.

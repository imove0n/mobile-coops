# Photorealism Phase 02 — PBR materials and texture production

**Branch** `photorealism/product-accuracy` · **baseline** `9f86a1b` ·
`main` untouched at `47c374b`.

---

## 1. What changed, in one sentence

Six families of tileable PBR maps, generated here and applied at world scale
through a single UV layer, so that galvanising has spangle, a powder coat has
orange peel, a Siebdruck floor has its anti-slip mesh and a PV module has
cells — inside the 400 KB budget, with every claim read back out of the
exported file and out of the browser's own WebGL calls.

## 2. The colour was measured, and the answer was "leave it alone"

`qa/photorealism/tools/sample_colour.py` reads the coated green and the
galvanising straight off the photographs. It decodes sRGB explicitly —
Blender hands back an 8-bit image in its own colour space whatever the docs
imply, and the first run reported 0.3843 for a pixel that is byte 98, which
is 98/255 exactly — and it white-balances the studio shot on its own
background, which measures a true 1.000/1.000/1.000.

| photograph | green, R/G and B/G | condition |
| --- | --- | --- |
| `26-...-hauptbild` | 0.58 / 0.68 | studio, white backdrop |
| `27-...-wetterfest` | 0.66 / 0.24 | full sun |
| `35-...-versetzbar` | 0.83 / 0.78 | overcast |
| **the model** | **0.58 / 0.42** | — |

**The three photographs disagree with each other by more than any of them
disagrees with the model** — the blue ratio alone spans 0.24 to 0.78. There
is no defensible way to pick one, so the albedo does not move. That is what
PR-002 instructed; this is the measurement that backs it rather than
repeating it. Galvanising fares better and is confirmed: the studio corner
post reads neutral, the skirt close-up slightly cool, and the model sits
between them.

## 3. The maps

| family | maps | tile | res | wears it |
| --- | --- | --- | --- | --- |
| paint | normal + roughness | 0.40 m | 512 | the four coated materials, and seven mouldings at a tighter tile |
| zinc | normal + roughness | 0.50 m | 512 | all four galvanising grades |
| rubber | normal + roughness | 0.16 m | 256 | the tyres |
| ply | normal + roughness | 0.30 m | 512 | the Siebdruck floor |
| turf | normal + roughness | 0.10 m | 128 | the nest matting |
| pv | base colour + roughness | 0.156 m | 512 | the solar module |

**Spangle is the one that matters.** Galvanising is crystal, so it is not a
bump: each grain is a facet with its own tilt and its own gloss, which is why
a galvanised post flashes as you walk past it. It is modelled as a wrapping
Voronoi at a 12 mm grain, each cell given a flat random tilt and a random
gloss, with the grain boundaries roughened. Compare `m2-galvanised-before`
with `-after`: the before is a flat grey-green stripe that reads as painted
aluminium.

**Orange peel is deliberately almost invisible.** A coated panel has no
grain, no scratches and no dirt. What it has is a shallow, slow undulation
left by the spray, which is why a real one shows a soft wobble in the
highlight running down it and a CG one shows a straight band.

**The PV tile IS one cell**, 156 mm, so box projection lays a true cell grid
across the module without the panel needing its own unwrap.

**Ply gets a mesh, not grain.** A Siebdruck board is screen-printed with a
fine anti-slip mesh pressed into the phenolic film. It is the one wood
product whose surface is a grid, and plank grain on this floor would be the
error the brief names.

## 4. Two measurements that decided the architecture

**Per-vertex projection, not per-face — worth 134 KB.** A per-face box
projection is the textbook answer and it is discontinuous wherever the
dominant axis changes, which on a model assembled from several thousand small
boxes is nearly every edge. glTF can only store that by duplicating the
vertex, and the duplicate costs the position and the normal again as well as
the UV.

| UV layer | kit |
| --- | --- |
| none | 312,080 B |
| per face | 532,720 B — **220,640 B of UVs, more than the entire geometry** |
| per vertex | 399,036 B — **86,956 B** |

What it costs instead is a little skew where three faces meet and their
vertices disagree about the axis. Every map here is tileable noise with no
horizon and no lettering, and the one map with structure sits on a flat slab.

**WebP, not PNG.** The twelve maps are 925 KB as PNG and 72 KB in the kit as
WebP at quality 82. That is the difference between fitting the budget and
not. It needs `EXT_texture_webp`, which three.js reads — verified below.

## 5. Verified, not assumed

The brief says to verify the exported assets rather than trust that Blender's
materials transfer. Two tools do that, and both found something.

**`glb_report.py`** parses the GLB and prints every material. It caught the
roughness wiring being wrong: `coop_green` was exporting at `roughnessFactor`
0.83 where Phase 03 had measured 0.38, and `panel_white` was hitting the
clamp at 1.00. A roughness map here is a modulation hovering just under
white, with the material's own number riding in front of it as a MULTIPLY
that the exporter writes as the factor — and the divisor has to be the map's
actual mean, which was hand-written and wrong for all six families.
`ensure()` now measures it.

**`check_textures.mjs`** hooks `texImage2D` *and* `texSubImage2D` in a real
browser and records every upload that carries an image. Parsing the file
proves the bytes are there; it does not prove three.js accepted the
extension, decoded the WebP and uploaded it.

```
512x512  8     256x256  2     128x128  2     console errors: none
```

Both of its first runs were wrong, and both are worth recording. It hooked
only `texImage2D` and reported zero uploads on a page whose textures were
perfectly fine — three.js allocates with `texStorage2D` and fills with
`texSubImage2D` on WebGL2. Then it failed on the PV maps, because the default
configuration has no solar panel and a texture on a part that is not in the
scene is never uploaded.

## 6. A window that had never been cut

The material close-up aimed at the door's glazing came back flat green.

**The pane and both its frames have been in `_door` since the door was
built, and the leaf behind them had no hole in it.** The glass was embedded
in 45 mm of green steel, so what a customer saw through that galvanised
surround was the door. At any ordinary distance a green rectangle inside a
frame reads as a window with something dark behind it, which is how eleven
phases of screenshots went past it.

It is cut now. A boolean cut only removes material, so no clearance can get
worse; the audit was re-run regardless — 456 pairs, 0 unexpected.

The glazing itself is alpha rather than `KHR_materials_transmission`:
transmission in three.js means re-rendering the scene into a buffer, for one
0.40 × 0.44 m pane seen against a dark interior. What changed is that the kit
now carries the same 0.28 the renderer has used since Block B, instead of an
opaque stand-in only Cycles ever saw — so a Blender render and the browser
finally show the same window. The physical glazing stays separate from the
interior view's ghosting, which fades the real materials and restores them
from a saved base state.

## 7. Measurements

| | Phase 01 | Phase 02 |
| --- | --- | --- |
| Kit | 215,332 B | **370,992 B** |
| of which images | 0 | 72,336 B (12 WebP) |
| of which UVs | 0 | ~87,000 B |
| Budget | 400 KB | **370,992 B — inside, 38 KB spare** |
| Faces | 33,202 | 33,202 + the window cut |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** |
| Configurations | 192 / 128 | **192 / 128** |
| Tests | 76 | **76** |
| Harnesses | 8, 0 failures | **8, 0 failures, 0 console errors** |
| Draw calls / frame | 263 / 230 | **263 / 230 — unchanged** |
| iso @6× throttle | 168.5 fps | **139.2** |
| inside @6× throttle | 74.9 fps | **64.7** |

**Texturing costs about 14% of the interior frame rate** and no draw calls:
the cost is in the fragment shader and the texture fetches, not in the
scene graph. Across the whole photorealism programme the interior has gone
80.2 → 64.7 fps at a 6× CPU throttle, against a 30 fps target.

## 8. Still open

- **PR-024 / PR-025, the water tank.** Unchanged and still the only
  category-D item: the CAD cutaway and the photograph disagree about what it
  is and where it goes. BioGreen's call.
- **PR-016b, tyre sidewall lettering.** Dropped, not deferred: the brief
  forbids invented branding and none is authorised.
- **Perch grain.** The poles would want a map aligned to their axis, and a
  box projection cannot give them one. Left alone rather than smeared.
- **BE-R01**, the predator skirt 60 mm below ground on skids in 48
  configurations. Untouched by this phase.
- The **perch stringers** are galvanised in the model and white-painted steel
  in `21-q40--wasser.jpg`. A one-line change, still not made.

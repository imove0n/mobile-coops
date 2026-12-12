# PHASE 03 — Blender asset visual enhancement

**2026-12-13.** Materials only. **No geometry changed**: not a dimension, not an
origin, not a hinge, not a placement, not a clearance.

---

## 1. How the work was routed, and why

The phase asked which of four routes to use. The answer is set by what glTF
actually carries, which was verified against the exporter rather than assumed:

| Route | Verdict |
| --- | --- |
| **Existing procedural Blender scripts** | **Chosen for the values.** `parts.py` builds everything from script, so a material defined there ships in the GLB and survives every rebuild |
| **Separate material enhancement script** | **Chosen for the structure.** Materials moved to `blender/materials.py`; `parts.M()` delegates. The material work can now be read, reviewed and reverted without a line of geometry moving |
| **Browser-side overrides** | **Deferred, deliberately.** Environment response, real glass and any per-surface variation belong to the renderer phase. Doing them here would put the same figure in two places |
| **Additional web-compatible textures** | **Not used.** See M-02: textures need UV layers, which this kit does not carry, which is a mesh change and needs approval |

The decisive constraint: **a procedural noise node in Blender does not export.**
glTF carries base colour, roughness, metalness and a few KHR extensions, plus
*image* textures. So this phase sets values that the browser actually receives,
and does not build node graphs that would look right in Blender and ship
nothing.

Reproducibility is intact: `materials.build()` is called by `parts.M()`, which
is called by `build_all()`, which `export.build_and_export()` calls. Nothing was
hand-edited in a .blend; re-running the pipeline reproduces this exactly.

## 2. What changed

**New file** `blender/materials.py` — every material, with its source cited.
**`blender/parts.py`** — three changes, all material-only:
1. `M()` delegates to `materials.build()`; `mat()` is a thin alias.
2. The six colour constants are no longer duplicated — they re-export
   `materials.*`, so one figure lives in one place.
3. Four call-site groups re-keyed to the new split materials: window mesh,
   predator skirt, feeder pan/hopper/lid, wheel rims.

### The central fix

One galvanised material was doing **fifteen jobs** — chassis, trim, corner
posts, window mesh, hinges, wheel rims, the feeder — at **roughness 0.34,
metalness 0.9**, which is the response of *polished chrome*. Hot-dip galvanising
is a diffuse metal: bright, but it scatters. The feeder rendered as a stainless
milk churn. It is now four materials:

| Key | Role | Base (linear) | Rough | Metal |
| --- | --- | --- | --- | --- |
| `zinc` | structure, trim, frames, chassis, drawbar | 0.455 / 0.500 / 0.535 | **0.52** | 0.85 |
| `zinc_sheet` | predator skirt, feeder body | 0.470 / 0.515 / 0.550 | 0.46 | 0.80 |
| `zinc_mesh` | welded window guard | 0.420 / 0.455 / 0.480 | 0.60 | 0.72 |
| `zinc_rim` | wheel rims | 0.360 / 0.385 / 0.405 | 0.42 | 0.90 |

Base colour comes from the sampled `#b4bfc3` on `12-Q-Raubtierschutz-Boden.jpg`
(linear ≈ 0.46/0.53/0.56). The old single value was slightly brighter and warmer
than the photograph.

### Everything else

| Material | Before | After | Reason |
| --- | --- | --- | --- |
| `siebdruck` (floor) | 0.050/0.040/0.032, r 0.45 | **0.085/0.062/0.042, r 0.38** | Film-faced ply is dark **brown** and semi-gloss. The old value rendered as a hole in the floor |
| `perch_pine` | 0.40/0.29/0.14, r 0.78 | **0.26/0.175/0.085, r 0.70** | Planed softwood, not pale cream plastic |
| `kotrost` | 0.38/0.40/0.38, r 0.70 | **0.20/0.21/0.20, r 0.62** | The grid was lighter than the galvanising around it, which is backwards |
| `coop_green` | r 0.42 | **r 0.38** | Satin powder coat; the photographs show a sheen down each rib crown. **Base colour untouched** |
| `roof_green` | r 0.48 | **r 0.46** | Marginal |
| `panel_white` | 0.74/0.75/0.73, r 0.60 | **0.76/0.77/0.755, r 0.55** | Brighter lining, as `17-Q40-grosse-Tuer.jpg` shows |
| `glazing` | r 0.15 | **r 0.06**, darker | Reads as glass by reflection. **Still opaque** — see M-01 |
| `pv_panel` | r 0.20 | **r 0.10** | Glass over cells: the one genuinely glossy panel |
| `water_tank` | 0.030/0.120/0.380, r 0.35 | **0.040/0.105/0.300, r 0.42** | Deeper, less "baby blue" |
| `tyre` | r 0.85 | **r 0.92** | Dusty matt rubber |
| `drinker_red`, `handle_green`, `cee_blue`, `door_abs` | — | roughness nudged for moulded plastic | Small |
| `nest_turf`, `nest_curtain`, `lamp_*`, `pir_lens`, `shadow` | — | **unchanged** | Already correct |

**No verified base colour was altered.** The Phase 02 finding stands: the
albedos were right, and the gap was lighting.

## 3. Protection — evidence, not assertion

| Check | Result |
| --- | --- |
| Part names | **31, identical.** `auto_blank … windows` |
| Manifest diff | **`kitBytes` only.** `parts`, `base`, `lift`, `openings`, `body`, `footprint`, `clear`, `drawbarReach` byte-identical |
| Hinges | Untouched — `openings()` not edited |
| Collision audit | **192 configurations, 456 co-visible pairs, 6 leaves, 0 unexpected intersections** — identical to the Phase 00 baseline |
| Ground clearance | Unchanged, including the known B-01 skirt case (−0.060 m), which is geometry and belongs to its own phase |
| App tests | **48 passed** |
| Production build | clean |
| Browser harness | 13 states, **0 console errors, 0 404s** |
| `.blend` | 32 objects before and after (31 mesh + sun), same collections, 21 → 24 materials. The file shrank 1.82 MB → 0.26 MB because the previous copy was a GUI-session save carrying editor state; **no object was lost**, and the old file remains in Git history |

## 4. Asset sizes

| | Before | After | Change |
| --- | --- | --- | --- |
| `coop_kit.glb` | 125,640 B | **127,676 B** | +2,036 B (+1.6%) |
| `coop_kit.json` | 2,688 B | 2,688 B | — |
| Textures | 0 | **0** | — |
| Kit total | 128,328 B | **130,364 B** | well inside the 400 KB budget |

The +2 KB is the three additional materials. No texture was added.

## 5. Renders — and how much actually moved

Nine views, `qa/materials/<view>-before.png` and `-after.png`, from
`blender/render_views.py`: front, rear, left, right, three-quarter, roof,
interior, running gear, mechanical. Cycles, 48 samples, identical lighting and
cameras in both sets; the only difference between them is the material file.

Measured difference (mean per-channel, and share of pixels that moved by more
than 6/255):

| View | Mean | Pixels moved |
| --- | --- | --- |
| interior | 5.34 | **40.7%** |
| running gear | 4.81 | 22.6% |
| mechanical | 3.43 | 13.2% |
| three-quarter | 2.52 | 15.0% |
| front | 2.54 | 10.2% |
| left / right / rear | 1.3–1.8 | 7–9% |
| **roof** | **0.26** | **0.3%** |

Region samples on the three-quarter view:

```
corner post (galv)   #576155 -> #5c675e      base frame (galv)  #5a615c -> #676f6e
window mesh          #383d39 -> #484d4d      wheel rim          #595d5a -> #515654
tyre                 #414342 -> #3c3e3e      green wall         #36452e -> #35452e
```

**Read honestly:** the interior and the running gear changed a great deal; the
green wall changed by one value in one channel, because its albedo was correct
and was deliberately left alone; the roof view barely changed at all, because
from directly above there is nothing for a roughness change to catch.

### A rig mistake worth recording

The first pass of these renders used a **flat grey world** and the two sets came
out nearly identical. A uniform environment gives a metal nothing to reflect, so
roughness stops changing anything and galvanising reads as painted aluminium
whatever its values say. `_world()` now builds a ground-horizon-sky gradient, and
the interior fill was cut from 28 W to 9 W because it was blowing out the very
surfaces the renders exist to show. **Both sets were re-rendered** with the
corrected rig, from the pre-change `parts.py` taken out of Git for the "before".

## 6. In the browser — where it actually ships

`qa/materials/browser-after-*.png` against the Phase 00 baselines, canvas area
only (the UI rail is identical and would dilute the figure):

| State | Mean | Pixels moved |
| --- | --- | --- |
| inside | 2.26 | **11.7%** |
| everything | 1.08 | 6.1% |
| side | 1.31 | 4.8% |
| default | 0.93 | 5.0% |

**The payoff is smaller in the browser than in Cycles, and that is the finding of
this phase.** three.js lights this scene with a code-generated `RoomEnvironment`
at **0.35** intensity, so a metal has very little to reflect; roughness and
metalness can only show what the environment gives them. The kit's values are
now right. How much of that the customer sees is gated by the renderer's
lighting — exactly what Phase 02 predicted, and exactly what Block B is for.

## 7. Findings

**M-01 — real glass is blocked by the app's ghosting, not by the kit.**
`Coop.tsx` ghosting runs `if (!m.transparent && !on) continue; m.transparent =
on; m.opacity = on ? GHOST : 1`. A material that ships *already* transparent
therefore gets `transparent = false, opacity = 1` the moment the interior view is
left — working glass would turn opaque after one toggle. Glazing is consequently
shipped **opaque and very glossy**. The renderer must learn to leave
already-transparent materials alone before transmission can be used. Renderer
work, no geometry.

**M-02 — per-surface variation needs UVs, which is a mesh change. Approval
requested.** Spangle on galvanising, grain on the ply and a cell grid on the PV
module cannot be done with values alone; they need an image texture, which needs
a UV layer, which this kit does not carry. Unwrapping the affected parts would
change mesh data, grow the GLB and require a fresh audit. Estimated cost: three
tileable maps ≤ 140 KB total, UVs on roughly 12 parts, kit to ~270 KB — inside
the 400 KB budget but **not inside this phase's "materials only" mandate**.
Recommended **after** Block B, so the lighting is settled first and we can see
whether it is still needed.

**M-03 — the `.blend` is a snapshot, not a source.** It is regenerated by
`parts.preview()` and was re-saved so it carries the new materials. The pipeline,
not this file, is the source of truth.

## 8. Not done, deliberately

- No weathering, dirt, rust, scratches or decals. The references show a **new**
  product and the brief says not to make it look old.
- No bevels, no edge geometry, no added detail meshes.
- No change to any verified dimension, origin, hinge, placement or clearance.
- No texture files, pending M-02.
- No renderer-side material work; that is Block B.

# 3D ENHANCEMENT PLAN

**Phase 02 · 2026-12-13.** Design only.

The governing fact from Phase 01: **the model's colours are right; the lighting
is what makes it read as CAD.** Photographic samples of the real coop
(`DESIGN_BLUEPRINT.md` §2.2) sit in the same family as the model's albedos. So
almost everything below is renderer work, and almost none of it is Blender work.

---

## 1. Renderer or Blender — the split

| Improvement | Where | Touches geometry? | Kit rebuild? | Audit re-run? |
| --- | --- | --- | --- | --- |
| Roughness / metalness / env-intensity per part | **Renderer** (`useKit.ts`) | no | no | no |
| Procedural normal + roughness detail (spangle, panel sheen, ply film) | **Renderer** | no | no | no |
| Real glass: windows, tank, the inlet's clear lid | **Renderer** | no | no | no |
| Lighting, environment, tone mapping, shadows | **Renderer** (`Scene.tsx`) | no | no | no |
| Camera framing, transitions, presentation orbit | **Renderer** | no | no | no |
| Hotspots, highlight, interior labels | **Renderer** | no | no | no |
| Exploded view (optional) | **Renderer** | no — a transform per part | no | no |
| PV cell grid, tyre sidewall, roof fixings | **Blender** | yes (additive) | yes | **yes** |
| **B-01 skirt ground reach** | **Blender** | yes | yes | **yes** |

Only the last two rows require `parts.py`, a re-export and a fresh collision
audit. Everything in the Essential scope except B-01 is renderer-only.

**Why this is safe:** `useKit.ts` already clones every material per part, so
each part can be addressed without touching its neighbours. That hook exists
today and is why the highlight does not light up every green surface.

---

## 2. Material strategy

A **material profile table**, keyed by part name, applied once at load. No
texture files unless §4 says so.

| Profile | Parts | Target behaviour |
| --- | --- | --- |
| `panel_coated` | `shell`, `door*`, `egg_hatch*`, `pop_hole*`, `auto_blank` (green faces) | Satin powder coat: roughness ~0.38 with a subtle procedural variation across the surface, so a flat wall is not one dead value. Env intensity moderate |
| `panel_lining` | white inner faces | Matt, slightly brighter than now; must still read as white under the ghosting |
| `galvanised` | `chassis`, `skids`, `skirt`, `drawbar*`, `wheels` hubs, every frame | **Spangle**: a procedural mottle in roughness (0.25–0.5) over the existing metal 0.9. This single change does more for realism than any other, because galvanising is on every silhouette edge |
| `roof_coated` | `roof` | As `panel_coated`, a touch rougher; slight sky-reflection bias |
| `glass_clear` | window glazing, tank, inlet lid | Transmissive, low roughness, correctly depth-sorted |
| `rubber` | tyres | Very rough, near-black, faint sheen on the crowns |
| `ply_film` | floor | Brown film-faced ply: semi-gloss, visibly brown rather than near-black |
| `plastic_moulded` | `nest_slider`, drinker, `door_abs`, lamp | Moulded sheen, already close |
| `fabric_turf` | nest matting | High roughness, slight sheen variation so it reads as pile, not paint |

Nothing here changes a **base colour**. If a colour must move, it goes to the
owner with the photograph beside it.

## 3. Lighting environment

Target: **flat German overcast**, which is what every real photograph of this
product was taken in, plus enough directionality to keep the ribs and arrises
legible.

- **Key**: one directional sun, softened, from high and slightly off-axis, so
  the vertical ribs catch a highlight along their crowns.
- **Sky fill**: a hemisphere matched to the sampled sky `#CDC5C8` over the
  sampled ground, which is what actually lifts the dark olive out of black.
- **Rim**: a low, cool back-light to separate the coop from the background —
  the one piece of pure product-photography staging we allow.
- **Environment**: a code-generated environment (as now), raised and tuned so
  galvanising has something to mirror. **No CDN HDRI, ever** — offline is a
  hard constraint.
- **Tone mapping and colour space set explicitly** (today they are defaults):
  ACES-style filmic or neutral, decided by comparing a render against
  `35-…-versetzbar.jpg` side by side.
- **Exposure as one named value**, so the whole scene can be tuned in one place
  rather than by nudging four light intensities.

## 4. Textures — requirements and budget

Default is **no texture files**. Procedural noise in the shader costs bytes only
in code. Textures are proposed only where procedural cannot do the job:

| Candidate | Why | Budget |
| --- | --- | --- |
| Galvanised spangle | Could be procedural; a 512² greyscale tiling map may read better | ≤ 60 KB, KTX2/basis or a compressed PNG |
| PV cell grid | A repeating grid is cheap and reads instantly | ≤ 40 KB |
| Ply floor film | Grain | ≤ 40 KB |

**Hard budget: the kit plus all textures stays under 400 KB.** Today the kit is
123 KB. Anything that would exceed this goes back to the owner with the figure.
*No baked lightmaps* — the scene is dynamic and bakes would undo the small kit.

## 5. Contact shadows

Keep drei's `ContactShadows` — it is cheap and correct — but: tighten the blur,
raise the resolution to match the new lighting, and make its extent follow the
configuration, because the deployed drawbar makes the object 1.42 m longer on
one side. Combined with the sun's own shadow map, already enabled.

## 6. Camera framing and transitions

- **Fit to bounds, not fixed eye positions.** Compute the configuration's
  bounding box (the parts actually shown, plus the lift), then solve the camera
  distance for the canvas's aspect and the area not covered by interface. This
  is what fixes the phone (**UX-02**) and the drawbar overhang in one move.
- Presets become **directions**, not positions; the distance is derived.
- **"Oben" gets an explicit up-vector** so the coop sits square (**UX-04**).
- Transitions ease (`UI_BLUEPRINT.md` §7); `prefers-reduced-motion` cuts.
- **Option feedback (E-05)**: on a change, if the affected part is not currently
  facing the camera, orbit the shortest way to it, hold, then release control.
  Never fights a drag in progress.

## 7. Hotspots and highlighting

**Hotspots (E-19).** The four openings are already described in the manifest
(`part`, `host`, `label`, pivot or travel). A marker is placed at each leaf's
bounds centre, projected to screen space, rendered as a real HTML button with
the i18n label. Click = the existing `toggleOpen`. They fade out while a leaf is
moving and in presentation mode. **No new geometry, no new data.**

**Highlighting (replaces UX-05's emissive wash).** An outline or rim treatment
rather than emissive tint, because emissive at 0.22 turns galvanised parts beige
and reads as a material change. The outline keeps the part's own material, works
equally on dark green and bright zinc, and restores exactly.

## 8. Interior visualization

- Keep `cutaway()` exactly as it is — it is correct and tested.
- Improve the **ghosting**: the four properties still move together, but with a
  cooler, more glass-like treatment so the white lining stops reading as grey.
- **Name the fittings (E-07)**: labels on nest, droppings grid, perches, feeder,
  tank, bell drinker — the same six the product's own CAD cutaway labels. Text
  from i18n, anchors from the kit's node bounds.
- Interior gets its own light balance: a box with the roof off is lit from
  above, and the current setup leaves the far corners flat.

## 9. Mechanical animation presentation

The hinge data does not change — not the pivots, not the axes, not the angles,
not the slide. What changes is presentation:

- A short ease at the end of a swing instead of a linear approach.
- The egg hatch's quarter-turn is the product's best detail: when it is opened
  from a hotspot, the camera holds on the tray.
- "Alles öffnen" staggers the four leaves by ~80 ms instead of firing them
  together — it reads as mechanism rather than a glitch.

## 10. Optional — exploded view (E-22)

Presentation only, and only after the essential set. Each shown part is offset
along a vector derived from its bounds relative to the body centre, scaled by one
"explode" factor driven 0 → 1. No geometry changes, no manifest changes, nothing
persisted, nothing in the share URL. It is a **view**, like the interior.

## 11. Optional — outdoor showroom (E-23)

A pasture-and-sky setting instead of the flat plane. **Blocked by B-01**: the
moment the ground stops being an opaque slab, the predator skirt's 60 mm of
buried sheet becomes visible in 48 configurations.

## 12. Performance budget and how it is measured

| | Budget |
| --- | --- |
| Kit + textures | ≤ 400 KB total |
| JS bundle | no worse than today after code-splitting (E-16); three.js in its own chunk |
| Cold load, throttled | first meaningful frame of the product under 4 s |
| Frame rate | 60 fps desktop, ≥ 30 fps on a mid-range laptop, in the interior view with everything on |
| Draw calls | no increase from highlighting or hotspots — hotspots are DOM, not meshes |

Measured before and after each block, with the figures recorded in
`MASTER_CHECKLIST.md`. A change that costs more than its budget is reverted or
re-scoped, not shipped.

# FINAL VISUAL AUDIT — photorealism Phase 06

**Audited:** branch `photorealism/product-accuracy` at Phase 05 (`57a8626`),
in a real browser against Hühnerbaron's own photographs.
**Method:** nothing below is taken from a previous phase's report. Every
number was re-measured and every image re-opened.

**Scores are out of 10 and each carries the observation that produced it.**
A score without evidence is an opinion, and the brief asks for neither.

---

## 1. Scores

| # | Category | Score | What the evidence shows |
| --- | --- | --- | --- |
| 1 | Product silhouette | **9** | Dimensions researched and unmoved through six phases: the manifest diff across the whole programme is `kitBytes` and nothing else. Roof pitch, overhangs and the 1.42 m drawbar reach all hold. **−1:** window count and position are still an unconfirmed research assumption |
| 2 | Exterior construction | **8** | Ribbed sandwich panels with the panel-course seam, corner posts, base trim, gutter with a rolled lip and three brackets, drip, fascia screw line, window drip hood and jamb straps. **−2:** fasteners exist only where a photograph resolves them, so large areas of trim are plain |
| 3 | Edge treatment | **8** | 1.5 mm chamfer on every arris, with weighted normals so it carries a gradient rather than a facet line. **−2:** the window guard and droppings grid are deliberately unbevelled on cost, and at browser resolution the chamfer is often sub-pixel |
| 4 | Exterior colour | **9** | Measured in the browser against the hero photograph: lit green within **2%**, shaded green **exact**, contrast 3.91 against 3.85. **−1:** red runs 1.48× the photograph's — inside the spread of the three references, but not matched |
| 5 | Galvanised steel | **8** | Voronoi spangle at a 12 mm grain across four grades; the corner posts flash as the camera moves, which is what zinc does. **−2:** the tile repeats every 0.5 m, so a 2.4 m post carries five repeats |
| 6 | Rubber | **7** | Charcoal rather than black, fine moulding grain, two staggered tread rows inside the crown, a shoulder and a bead on the carcass. **−3:** the tread is blocks added to the surface, not grooves cut into it, so the silhouette shows discrete lumps; no sidewall lettering (forbidden, and correctly so) |
| 7 | Window realism | **7** | Round welded wire at the photographed ~60 mm aperture, cross wires lying on the uprights, drip hood, jamb straps. The sash now measures **0.33 of the lit wall against Blender's 0.30** — it was 1.51, a flat white rectangle. **−3:** the sash is opaque where the product is translucent polycarbonate |
| 8 | Roof realism | **5** | **The weakest category, and an open defect.** The roof measures **1.58 of the lit wall where the approved Blender render has 0.50** — three times too bright, on the largest surface in a three-quarter view. Its fascia, drip and screws resolve in Cycles and wash out in the browser. See §4 |
| 9 | Mechanical fittings | **8** | Lever pair on a long backplate, brass forend with latch and deadbolt, brass key barrel, butt hinges with the barrel on the published axis and the leaf plate swinging with the leaf, ball coupling with its release lever, three-lobe wing knobs, rolled edge on the egg-hatch tray. **−2:** the driven pop hole still reads as a flat dark panel |
| 10 | Interior equipment | **8** | Red nest shutters, dark ply cheeks, pale coated lid, rectangular perch battens on white painted steel with a bracket under every rung, light grey grid, drinker hanging through a yellow adjuster on a green cord. **−2:** the water tank still follows the CAD drawing against four photographs (PR-024, blocked); the feeder has no close reference to be judged against |
| 11 | Texture scale | **8** | One UV layer in metres; spangle at 12 mm, the Siebdruck anti-slip mesh at ~3 mm, the PV cell at a true 156 mm. **−2:** the per-vertex projection skews where three faces meet, and a repeat is findable on long runs if you look for it |
| 12 | Lighting | **9** | Calibrated, not chosen: contrast **3.91** against the photograph's 3.85, with key, fill and rim at studio ratios and the fill at a sixth of the key. **−1:** a directional light has no falloff, which is very likely what §4 is about |
| 13 | Shadows | **8** | Variance shadow map with a 26-texel blur plus live contact shadows; **neither is frame-capped, so neither can depict a stale configuration.** **−2:** the penumbra is a constant width, where a real one widens with distance from the contact |
| 14 | Camera perspective | **8** | fov 38 by default, fit-to-bounds framing, and every configuration fits including the deployed drawbar at x = 2.79. **−2:** wider than the 85 mm the Blender reference set uses, so the corner posts converge more than a product photograph's would |
| 15 | Overall photographic appearance | **8** | The browser now reads as a studio product shot: seamless sweep, grounded soft shadow, modelled form, metal that behaves as metal. §3 lists what still gives it away |

**Mean 7.9.** The two scores holding it down are the roof (§4) and the
tyre tread, and both are specific and actionable rather than diffuse.

## 2. Close-up audit

Checked against the brief's artefact list, in the browser and in the
approved Cycles close-ups:

| Artefact looked for | Found? |
| --- | --- |
| Unrealistically sharp edges | No — every arris carries a chamfer with weighted normals |
| Excessive bevels | No — 1.5 mm, clamped, with per-part overrides down to 0.8 mm on 8 mm sheet |
| Floating geometry | No — 456 co-visible pairs audited, 0 unexpected intersections |
| Incorrect scale | No — one UV layer in metres; tile sizes are physical |
| Texture stretching | **Minor** — the per-vertex box projection skews where three faces meet a corner. Deliberate (D-060) and invisible on tileable noise |
| Repeating texture artefacts | **Minor** — zinc tiles at 0.5 m; five repeats on a corner post |
| Incorrect material response | **Yes, one** — the roof. §4 |
| Z-fighting | No — none seen in 20 browser states or 30 Cycles renders |
| Transparency artefacts | No — the only transparent material is the door glazing; `shot_interior` reports the exterior restoring with **0 pixels moved** |
| Clipping | No — all 13 studio framings and all 20 browser states hold the whole product |
| Incorrect normal orientation | No — prism winding was derived rather than fixed up (D-059's `prism`), and no black faces appear |
| Excessive weathering | No — there is none at all, by instruction |

**One limitation of this audit, stated plainly:** PR-032, zoom-to-component
for capture, is still open. Browser close-ups are therefore limited to what
the hotspot framing gives, which is wider than the Cycles close-ups. Items
13–16 on the brief's close-up list (feeder, tank, nest, perches) were judged
from the interior view and the Cycles renders, not from a tight browser
crop. That is a gap in the evidence, not a pass.

## 3. What still reads as computer-generated

In descending order of how much each costs:

1. **The selection outline is a white wireframe box.** Whenever a component
   is selected — which is most of the close-up states — a CAD bounding box is
   drawn over a studio photograph. It is the single most synthetic element on
   screen. It is a deliberate Phase 06 choice (an emissive wash turned
   galvanising beige) and it works as an affordance, but corner brackets or a
   silhouette outline would read as a camera focus indicator instead.
2. **The roof.** §4.
3. **A perfectly uniform floor.** The studio sweep has no texture, no seam,
   no variation. Real cyclorama floors are scuffed.
4. **No part-to-part variation.** Every green panel is exactly the same
   green. Real painted assemblies vary slightly batch to batch. The brief
   forbids weathering, and this is the honest cost of that instruction.
5. **Hotspot markers are perfect white discs.** UI, not product — but they
   are in every frame.

## 4. The roof: an open defect this audit could not close

**Measured:** the roof sits at **1.58 of the lit wall** in the browser. The
approved Blender render has it at **0.50**. It is the largest surface in a
three-quarter view and it reads flat and pale at grazing angles.

**What was tried, and what each did:**

| Change | Effect on the measured roof |
| --- | --- |
| `envMapIntensity` 0.5 → 0.22 | none |
| `envMapIntensity` → 0.0 (with roughness 0.95) | −13% |
| hemisphere light 0.26 → 0.08 → 0.0 | none |
| key light height 6.6 → 4.2 → 3.0 | −7%, but it broke the wall calibration (contrast 3.91 → 5.04) |
| a tint scaling the albedo by 5× | −11% |

**Whatever is lighting that surface is not its reflection, its ambient or its
base colour.** A nudge that measures as a no-op is worse than no nudge, so
**nothing was changed**, and `scene/materials.ts` carries the finding in a
comment where the next person will meet it.

**This audit's own measurement was also unreliable for a while, and that is
recorded rather than hidden.** The first roof patch straddled the slab's
lower edge, so two thirds of it was wall and trim; blacking the roof out
entirely still left it reading 0.23, which is what exposed the error. The
patch was moved and the pattern persisted. The honest conclusion is that the
cause is understood only to the point of ruling three things out.

**Recommended next step:** compare a single flat upward-facing test quad in
both renderers under one light, with no environment and no texture. That
isolates the directional-light response, which is the remaining suspect, and
it is a measurement this audit did not have time to build.

## 5. What was corrected in this phase

**The window sash.** Measured at **1.51 of the lit wall against Blender's
0.30** — five times too bright, rendering as a flat white rectangle where
Blender shows corrugation. `env` 1.0 → 0.30, roughness pinned at 0.24 and a
tint of 0.15 bring it to **0.33**. The flutes are visible in the browser now.

The `tint` nudge is new on the `Profile` type. It compensates the
**renderer**, not the product: the kit's albedo is untouched, so the Blender
renders, the exported GLB and the sampled values all stay true.

# COMPONENT REFERENCE MATRIX — Q0040 photorealism

**Phase 00 · 2026-12-13.** Every row was written after looking at **two things
side by side**: a screenshot of the live configurator
(`qa/photorealism/baseline/`) and the manufacturer's own photograph in
`reference/images/` (local, gitignored, never redistributed).

**Change categories**
**A** material / lighting only — renderer or `materials.py`, no mesh touched.
**B** texture or normal map — needs a UV layer, which is mesh data: **approval**.
**C** non-functional visual geometry — added detail, no dimension changes.
**D** functional geometry correction — dimensions, positions, hinges: **approval**.

**Confidence** — how certain the reference reading is: high / medium / low.

---

## Exterior shell

| ID | Component | Product reference | Model today | Verified material | Missing detail | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-001 | `shell` panel faces | `26-…-hauptbild.jpg`, `35-…-versetzbar.jpg` | Flat colour, uniform roughness; reads as matte plastic | Powder-coated steel sandwich panel, dark olive | Micro-variation, fine orange-peel, slight sheen change across a face | Tileable roughness + normal map | **B** | Needs UVs on `shell` → mesh data | high |
| PR-002 | Panel green, as rendered | Product photos are studio-lit on white; ours is overcast on grass | Reads near-black on shaded walls | `#444942` lit, `#2B2D2A` shaded (sampled) | — | **Do not change the albedo.** Add a product-photography lighting preset | **A** | None | high |
| PR-003 | Panel fixings | `26-…-hauptbild.jpg` — screw heads along panel edges and corner posts | Absent | Zinc-plated self-drilling screws | The screws themselves | Small instanced screw heads along trim lines | **C** | Poly count | medium |
| PR-004 | Door surround corners | `26-…-hauptbild.jpg` — top corners cut at 45° | Square | Galvanised folded section | The chamfer | Chamfer the surround; already noted in the research as "not modelled" | **C** | Geometry near the door opening | high |
| PR-005 | `roof` | `35-…-versetzbar.jpg` | Flat near-black slab; no detail from any angle | Coated steel, same family as walls | Fascia reveal, fixing line, slight sheen | Lighten value in-scene, add fascia edge + fixings | **A**+**C** | Low | high |
| PR-006 | Gutter + downpipe | `35-…-versetzbar.jpg` | Simple swept tube, correct position | Coated steel | Rolled lip, brackets, joint at the shoe | Add lip and two brackets | **C** | Low | medium |

## Galvanised steel

| ID | Component | Product reference | Model today | Verified material | Missing detail | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-007 | All `galvanised*` | `12-Q-Raubtierschutz-Boden.jpg` — clear spangle | Four grades, correct response, **no spangle** | Hot-dip zinc, `#B4BFC3` | The crystalline mottle | Tileable spangle map (roughness + subtle normal) | **B** | Needs UVs | high |
| PR-008 | Zinc tone | same | Linear 0.455/0.500/0.535 | Sampled `#B4BFC3` | — | Verify in-scene against the photo; adjust only if it reads wrong | **A** | None | high |
| PR-009 | Predator skirt wing nuts | `12-Q-Raubtierschutz-Boden.jpg` | Black cubes | Black moulded plastic wing nuts | The wing shape | Model a wing nut, instance it | **C** | None | high |

## Openings and furniture

| ID | Component | Product reference | Model today | Verified material | Missing detail | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-010 | Door furniture | `17-Q40-grosse-Tuer.jpg` | One extruded green bar | Green moulded lever pair, **brass lock case**, key barrel | Lever shape, lock case, escutcheon, keyhole | Model the lever + lock case | **C** | None — fittings only | high |
| PR-011 | Door hinges | `26-…-hauptbild.jpg` | Plain blocks | Galvanised butt hinges, three per leaf | Knuckle, pin, leaf plates | Model one hinge, instance ×3 | **C** | Must not move the hinge AXIS (manifest) | high |
| PR-012 | `egg_hatch` | `07-Q40-Eierklappe.jpg` | Flat frame + thin lip | Galvanised folded channel with a **rolled edge**, screws | Depth, rolled edge, chain anchor plates | Deepen the section, add the rolled edge | **C** | Sweep path is audited — re-run | high |
| PR-013 | Nest matting | `07-Q40-Eierklappe.jpg` | Flat dark grey | **Dark artificial grass**, visible pile | The pile | Normal map, or a low instanced tuft field | **B** | Needs UVs | high |
| PR-014 | Window mesh | `35-…-versetzbar.jpg`, `15/16-Q-Fenster` | Square bars in a flat lattice | **Round welded wire** with weld nubs | Wire section, nubs | Replace bars with cylinders | **C** | Poly count — currently unbevelled on purpose | high |
| PR-015 | Glazing | `35-…-versetzbar.jpg` | Opaque, very glossy | Clear glass behind the guard | Transmission | Real transparency — unblocked since the ghosting fix | **A** | Interior ghosting interaction — tested | high |

## Running gear

| ID | Component | Product reference | Model today | Verified material | Missing detail | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-016 | Tyres | `13-Q40-Deichsel.jpg`, hero | Smooth torus + 14 flat lug slabs | Black rubber, block tread, lettered sidewall | Tread pattern, sidewall relief, bead | Model one tread block, instance round; sidewall normal map | **C** (+**B** for lettering) | Poly count | medium |
| PR-017 | Rims | hero | Smeared cone with a slot | Painted/galvanised steel rim | Dish, bolt circle, valve stem | Model the dish and bolts | **C** | None | medium |
| PR-018 | Chassis + drawbar | `09-Q100-Aufbau.jpg`, `13-Q40-Deichsel.jpg` | Clean box sections | Welded square hollow section, **gussets**, bolt heads | Gussets, welds, bolts | Add gussets and bolt heads | **C** | Audited pairs — re-run | high |
| PR-019 | Towing eye | `13-Q40-Deichsel.jpg` | Simple ring | Forged eye on a plate | Plate, weld bead | Model the plate | **C** | None | medium |

## Electrical

| ID | Component | Product reference | Model today | Verified material | Missing detail | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-020 | `power` CEE inlet | `35-…-versetzbar.jpg` + close-up | Enclosure, RCD, MCB, blue CEE — already detailed | IP65 enclosure, **clear lid** | Lid transparency | Make the lid transmissive | **A** | None | high |
| PR-021 | `light` exterior lamp | `26-…-hauptbild.jpg` | Oval + seam + PIR — good | Moulded polycarbonate | Slight diffusion | Minor material tune | **A** | None | high |
| PR-022 | **Interior lamp** | **`21-q40--wasser.jpg` — an IP65 fluorescent batten on the ceiling** | **Absent.** Phase 07 recorded it as unmodelled | Sealed tube fitting | The whole fitting | Model a batten on the ceiling | **C** | None — interior only | **high** |

## Interior equipment

| ID | Component | Product reference | Model today | Verified material | Missing detail | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-023 | `kotrost` | `25-…CAD cutaway` (perforated mat) | Square lattice of bars | **Moulded plastic honeycomb mat** | The honeycomb | Remodel as a perforated mat | **C** | Clearances to perches — re-run audit | high |
| PR-024 | `water_tank` | **CONFLICT.** CAD `25-…`: **blue box on the raised platform**. Photo `21-q40--wasser.jpg`: **white translucent tank strapped to a wall bracket near the ceiling** | Blue box on a floor stand — follows the CAD | HDPE | Shape, colour, **position** | **None without BioGreen.** Two manufacturer sources disagree | **D** | Changes interior layout and the audit | — |
| PR-025 | Tank mounts | `21-q40--wasser.jpg` | None | Black webbing straps, blue buckles, white steel bracket, yellow valve, filter | All of it | Only if PR-024 resolves to the photo | **C** | depends on PR-024 | high |
| PR-026 | `feeder` | `28-…-lieferumfang.jpg` | Plain cone + pan | CLUCK-O-MATIC 6: ribbed hopper, lid handle, six openings, level window | Openings, lid, ribs | Model the openings and lid | **C** | None | medium |
| PR-027 | Floor ply | `17-Q40-grosse-Tuer.jpg` | Brown, semi-gloss (Phase 03) | Film-faced ply | Grain | Grain map | **B** | Needs UVs | medium |
| PR-028 | `perches` | CAD `25-…` shows **five** round poles | Five dowels, flat sawn ends | Planed softwood | Grain, eased ends | Ease the ends; grain map | **C**+**B** | None | high |

## Scene (not a component)

| ID | Subject | Observation from the baseline shots | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- |
| PR-029 | Lighting vs product photography | The manufacturer shoots on **white, studio-lit**; we light overcast daylight on grass, so the same green reads far darker | Add a **studio preset** beside the daylight one — brighter key, neutral backdrop, stronger fill | **A** | None | high |
| PR-030 | Exposure / tone calibration | Shaded walls crush toward black; the roof is near-black from every angle | Calibrate exposure against `26-…-hauptbild.jpg` | **A** | None | high |
| PR-031 | Contact shadow and AO | One soft contact shadow; no crevice darkening at panel joints or under trim | Add a cheap AO term | **A** | Frame rate | medium |
| PR-032 | Close-up framing (tooling) | Hotspot selection frames the **whole coop**, so component "close-ups" in this baseline are wide shots with a wheel-zoom | Add a zoom-to-component for capture, or a dolly in the harness | **A** | None | high |

---

## Summary

| Category | Count | Needs approval |
| --- | --- | --- |
| **A** material / lighting / renderer | 10 | no |
| **B** texture or normal map | 5 | **yes — all need UV layers** |
| **C** non-functional visual geometry | 16 | no, but each re-runs the audit |
| **D** functional correction | 1 (PR-024, the water tank) | **yes — and BioGreen must settle the source conflict** |

The single highest-value group is **A** — the product reads dark because the
scene is a field at dusk and the manufacturer's photographs are a studio.
Nothing in category A touches geometry, the manifest, or any protected contract.

---

# ADDENDUM — photorealism Phase 01, 2026-12-13

Three requirements were added during Phase 01, all of them from photographs
that were in `reference/images/` all along and that no earlier phase had
opened. They are numbered on from PR-032 and carry the same categories.

| ID | Component | Product reference | Model before | Missing detail | Proposal | Cat | Risk | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-033 | Window drip hood | `15-Q-Fenster.jpg` (end-on), `13`, `35` (the shadow it throws) | **Absent** | A galvanised canopy on the head of the frame, projecting ~75 mm and falling outwards, with its own screw line | Model the hood, the jamb straps and their screws | **C** | None — outside the opening | high |
| PR-034 | Door weatherstrip | `17-Q40-grosse-Tuer.jpg` | **Absent** | A black seal down both jambs and across the head | A dark strip in the reveal | **C** | None | high |
| PR-035 | Window sash material | `15-Q-Fenster.jpg` | White steel ribbed panel | It is **clear corrugated polycarbonate** — the yard is legible through it. Flutes are shallower and finer than a wall rib | New `window_poly` material, finer flutes. **Real transmission is Wave 1**, with PR-015 | **A**+**C** | Interacts with interior ghosting | high |

## Rows this phase settled

| ID | Outcome |
| --- | --- |
| PR-003 | **Done** — screws on corner posts, base trim, roof fascia, window jambs. Nowhere else; see D-057 |
| PR-004 | Already present (the surround chamfer was modelled in an earlier phase) |
| PR-005b | **Done** — fascia screw line |
| PR-006 | **Done** — rolled gutter lip and three brackets |
| PR-009 | **Done** — three-lobe wing knobs replace the cubes |
| PR-010 | **Done** — long backplate, lever pair with downturned tip, brass key barrel, brass forend with latch and deadbolt |
| PR-011 | **Done** — butt hinges on the published axis; the leaf-side plate swings with the leaf |
| PR-012 | **Done** — rolled edge on the tray flange |
| PR-014 | **Done** — round welded wire; aperture corrected to ~60 mm, see D-055 |
| PR-016 | **Done** (geometry) — shoulder and bead on the carcass, two staggered rows of tread. Sidewall lettering stays in Wave 3 |
| PR-017 | **Done** — dished rim, five-bolt circle, centre cap, valve stem |
| PR-018 | **Done** — corner gussets and bolt heads on the chassis; brackets and bolts at the skid-to-frame junctions |
| PR-019 | **Done** — ball coupling with its release lever, on both the stowed and the deployed drawbar; eye plate and hitch gussets |
| PR-022 | **Done** — the interior batten, see D-056 |
| PR-026 | **Done** — lid grip. The six feed openings were already there as dividers |
| PR-028 | **Done** — eased perch ends |
| PR-023 | **Not done, by decision** — see D-058 |
| PR-024 / PR-025 | **Still blocked on BioGreen.** Two manufacturer sources disagree about the water tank |

---

# ADDENDUM — photorealism Phase 02, 2026-12-13

## Rows this phase settled

| ID | Outcome |
| --- | --- |
| PR-001 | **Done** — orange peel on the coated panels, deliberately at the edge of visible |
| PR-002 | **Verified and unchanged.** The albedo is measured now, not asserted: three photographs disagree with each other by more than any of them disagrees with the model. See D-061 |
| PR-007 | **Done** — zinc spangle as a wrapping Voronoi at a 12 mm grain, each cell its own tilt and gloss. The single biggest change of the phase |
| PR-008 | **Verified and unchanged** — the model sits between the studio and close-up zinc readings |
| PR-013 | **Done** — nest matting pile |
| PR-015 | **Done** — the glazing is alpha, in the kit as well as the renderer. D-063 |
| PR-016b | **Dropped** — tyre sidewall lettering. The brief forbids invented branding and none is authorised |
| PR-020 | **Done** — the CEE enclosure lid is a separate material and reads as a window |
| PR-027 | **Done**, and not as grain: a Siebdruck board is screen-printed with an anti-slip MESH, which is what the map carries |
| PR-035 | **Done** — the sash has its own polycarbonate material and fine flutes. Real translucency stays out: it would need depth sorting against its own ribs for a gain that only shows at arm's length |

## New this phase

| ID | Subject | Finding | Cat | Conf |
| --- | --- | --- | --- | --- |
| PR-036 | Door glazing | **The pane had never been cut through the leaf** — the glass sat inside 45 mm of green steel, so the window showed the door. Cut; audit unchanged. D-064 | **C** | high |
| PR-037 | Tyre base colour | Charcoal, not black: at 0.014 linear the sidewall had no shading left to read. D-065 | **A** | high |
| PR-038 | Perch stringers | Galvanised in the model, **white painted steel** in `21-q40--wasser.jpg`. Not changed: this phase was materials for surfaces that carry maps, and this is a one-line value | **A** | high |

---

# ADDENDUM — photorealism Phase 03, 2026-12-13

Five product-page spec cards were opened for the first time in this phase:
`28-lieferumfang`, `29-saubere-eier`, `30-nestaustrieb`, `31-artgerecht` and
`32-trinksystem`. They are photographs of the delivered product, and between
them they settle most of the interior.

| ID | Component | Finding | Cat | Conf |
| --- | --- | --- | --- | --- |
| PR-039 | Perch rungs | **Rectangular planed battens**, laid flat, arrises eased — not round poles. Centre lines unchanged. D-066 | **C** | high |
| PR-040 | Perch stringers | **White painted steel**, with an angle bracket under every rung. Four photographs. Closes PR-038 | **A**+**C** | high |
| PR-041 | Droppings grid | **Light grey plastic**, brighter than the floor it stands on. The model had it darker. D-067 | **A** | high |
| PR-042 | Nest shutters | **Two rigid RED flaps** on the room side with a finger gap — the *manueller Nestaustrieb*. Absent from the model. D-068 | **C** | high |
| PR-043 | Nest cheeks and lid | Cheeks are **dark film-faced ply**, lid and front a **pale coated ply**. Both were white steel | **A** | high |
| PR-044 | Nest landing rails | **Rectangular battens on galvanised brackets**, not round poles | **C** | high |
| PR-045 | Nest legs | **Round galvanised tube**, not square posts | **C** | high |
| PR-046 | Nest lever grip | **Black rubber**, not green | **A** | high |
| PR-047 | Bell drinker | **Suspended** from the ceiling on a green cord through a yellow adjuster, translucent supply hose, yellow ceiling valve. The pan still rests on the floor. D-069 | **C** | high |
| PR-024 | Water tank | **Now four photographs against one untitled drawing.** Still not changed; still BioGreen's call. D-070 | **D** | — |

---

# ADDENDUM — photorealism Phase 04, 2026-12-13

| ID | Outcome |
| --- | --- |
| PR-029 | **Done** — a studio preset beside the daylight one, as its own scene. `blender/studio.py`. D-073 |
| PR-030 | **Done** — exposure calibrated against `26-...-hauptbild.jpg`: lit G within 2%, shaded G exact, contrast 3.91 against 3.85. D-075 |
| PR-031 | **Done, and not as an AO term.** The brief warns against artificial ambient occlusion and it is right: what reads as contact here is a 4 × 3 m key at a real distance and a fill at a sixth of it, path-traced. No AO node, no baked map, so no double shadows |
| PR-005a | **Done** — the roof is out of near-black. `s07` resolves the fascia, the drip and the fixing line |
| PR-032 | **Still open** — zoom-to-component for capture is a renderer/app feature, not a Blender one. It belongs with the browser calibration |

---

# ADDENDUM — photorealism Phase 05, 2026-12-13

| ID | Outcome |
| --- | --- |
| PR-002 | **Closed in the browser too.** The albedo is still untouched; the browser's lighting is calibrated against the same photograph, and the lit green lands within 2% with the shaded green exact. D-078 |
| PR-029 | **Done in the browser** — the studio environment replaces the overcast sky, generated in code so it ships in the bundle and works offline |
| PR-030 | **Done in the browser** — exposure 1.75 under AgX, measured, not chosen |
| PR-031 | **Done** — VSM shadows with a 26-texel blur plus live contact shadows. Still no AO term, baked or otherwise |
| PR-032 | **Still open** — zoom-to-component for capture. It is a capture convenience, not a customer-facing feature, and nothing in this phase needed it |

# MATERIAL REFERENCE — what the real surfaces do, and what the model does now

**Phase 01 · 2026-12-13.** Read off the local reference photographs, which are
**not** redistributed: each row cites the filename under `reference/images/`,
which is gitignored. Current values are from `M()` in `blender/parts.py`.

Everything in the kit is **flat PBR** — base colour, roughness, metalness, and
nothing else. No textures, no normal maps, no variation across a surface. That
is a deliberate, documented decision (it is why the kit is 123 KB and why there
is no bake step), and it is also the single biggest gap between the render and
the photographs.

---

## 1. The surfaces, photograph against model

| Surface | What the photographs show | Model now | Gap |
| --- | --- | --- | --- |
| **Exterior panel** (`coop_green`) | Satin powder-coated steel, **dark olive**, greyer and darker than the hero render. Vertical ribs catch a hard highlight along each crown; panel seams read as a fine dark line; visible fixings along the edges. `35-…-versetzbar.jpg` | `(0.030, 0.052, 0.022)`, rough 0.42, metal 0 | No sheen variation; ribs are geometry only, so the surface itself is perfectly uniform. Reads as matte plastic in flat light |
| **Roof** (`roof_green`) | Same family, slightly darker and flatter; weathers first; screws visible along the fascia. `26-…-hauptbild.jpg` | `(0.022, 0.038, 0.018)`, rough 0.48 | No weathering, no fixing detail. From "Oben" it is one unbroken slab |
| **Galvanised steel** (`galvanised`) | **Spangle** — a mottled crystalline pattern, patches at different angles catching light differently, bluish-grey, matt at the edges and bright on the flats. Dark seams where sheets meet. `12-Q-Raubtierschutz-Boden.jpg` is the clearest | `(0.52, 0.55, 0.57)`, rough 0.34, metal 0.9 | One flat metal over every galvanised part. Uniform metal with nothing to reflect goes dark or plasticky — the whole chassis, skirt, frames and drawbar share it |
| **White inner lining** (`panel_white`) | Bright white ribbed skin, soft specular roll-off along each rib, slightly warm in sunlight. `17-Q40-grosse-Tuer.jpg` | `(0.74, 0.75, 0.73)`, rough 0.60 | Close. Reads flat grey in the interior view because the ghosted walls dim it |
| **Floor** (`siebdruck`) | Dark brown film-faced ply, semi-gloss, a visible grain-printed film. `17-…` through the open door | `(0.050, 0.040, 0.032)`, rough 0.45 | Nearly black in render; the real one is clearly brown and shinier |
| **Tyre** (`tyre`) | Deep black block-tread rubber, dusty matt, grey sidewall lettering | `(0.016, 0.016, 0.017)`, rough 0.85 | No sidewall detail; reads as a solid black disc at distance |
| **Door furniture** (`handle_green`) | **Green lever handles both sides** of a brass lock case, gloss moulded. `17-…` | `(0.045, 0.085, 0.030)`, rough 0.4 | Good; the brass case is not separately coloured |
| **Exterior lamp** (`lamp_white`, `lamp_seam`, `pir_lens`) | Glossy moulded polycarbonate oval, a dark seam across the middle, **PIR module slung underneath**. `26-…-hauptbild.jpg` | 0.86 white, rough 0.26 + seam + lens | Already the most carefully built fitting on the coop |
| **230 V inlet** (`cee_blue`) | IP65 enclosure with a **clear lid**, RCD and MCB behind it, blue CEE connector angled 34°. `35-…-versetzbar.jpg` | Flat blue, rough 0.4 | The clear lid is not transparent in the model |
| **PV module** (`pv_panel`) | Dark blue-black cells behind glass, strong specular sheet, white frame | `(0.012, 0.016, 0.035)`, rough 0.20 | No cell grid, no glass reflection. From above it is one navy rectangle |
| **Glazing** (`glazing`) | Clear glass behind a welded mesh guard | `(0.02, 0.025, 0.03)`, rough 0.15, opaque | Not transparent at all — a dark pane standing in for glass |
| **Nest turf** (`nest_turf`) | Dark **artificial grass** matting over the roll-away tray — most of what `07-Q40-Eierklappe.jpg` shows | `(0.055, 0.058, 0.050)`, rough 0.95 | Flat dark grey; no pile, so it reads as a painted slope |
| **Nest curtain** (`nest_curtain`) | Slitted green PVC strips over the nest entrance | `(0.075, 0.115, 0.040)`, rough 0.55 | Strips are geometry; fine |
| **Droppings grid** (`kotrost`) | Moulded plastic honeycomb mat, mid grey | `(0.38, 0.40, 0.38)`, rough 0.70, square lattice | Known simplification |
| **Perches** (`perch_pine`) | Planed softwood, warm | `(0.40, 0.29, 0.14)`, rough 0.78 | No grain; the only wood on the coop, so a texture here would carry |
| **Water tank** (`water_tank`) | Blue moulded plastic, translucent enough to show the level | `(0.030, 0.120, 0.380)`, rough 0.35 | Opaque |
| **Bell drinker** (`drinker_red`) | Bright red moulded plastic bell on a pan | `(0.420, 0.030, 0.020)`, rough 0.45 | Good |
| **Driven pop hole** (`door_abs`) | Dark moulded ABS, a moulding not a void | `(0.034, 0.035, 0.038)`, rough 0.40 | Good — and deliberately not the `shadow` black |

## 2. The environment the surfaces sit in

| | Now | Photographs |
| --- | --- | --- |
| Light | One sun at 2.6, a cool fill at 0.9, hemisphere 1.5, ambient 0.45 | Overcast German daylight: soft, high, slightly cool, with the green reading darker than the render makes it |
| Reflections | `RoomEnvironment` PMREM at 0.35 intensity, generated in code | Sky and ground, which is what galvanising actually mirrors |
| Ground | Flat `#5b6b3f` plane, 60 × 60, one contact shadow | Pasture, or farmyard paving. The coop always sits **on** something |
| Background | `#aeb9c4` flat colour with fog from 24 m | Overcast sky, buildings, trees |
| Tone mapping | three.js default (no explicit tone mapping or colour space set) | — |

Keeping the scene offline-capable is a hard constraint and a good one: no CDN
HDRI, no external fetch. Anything added has to be generated in code or shipped.

## 3. Where a material change can safely happen

`scene/useKit.ts` already **clones every material per part** when the kit loads,
precisely so that tinting one green surface does not light up all of them. That
means roughness, metalness, env-map intensity, clearcoat, transparency and
normal maps can be set **app-side, at load, without touching `parts.py`, the
manifest or the geometry at all**.

That is the lowest-risk route to a material upgrade: no Blender rebuild, no new
kit bytes, no re-run of the collision audit, no manifest change. A Blender-side
change is only needed where **geometry** is missing (PV cell grid, tyre
lettering, roof fixings).


---

# Addendum — photorealism Phase 00 (2026-12-13)

Re-read against the **live** build rather than the Blender renders, and against
the manufacturer's photographs. Three things changed in this document's
conclusions:

1. **The albedos are still right, and the scene is still wrong — more so than
   Phase 02 realised.** Hühnerbaron photograph the coop studio-lit on white.
   Our daylight-on-grass scene drives the same verified green to near-black on
   shaded walls. The fix is a lighting preset, not paint.
2. **The interior lamp exists in the references.** `21-q40--wasser.jpg` shows
   an IP65 fluorescent batten on the ceiling. Phase 07 recorded it as
   unmodelled and refused to invent one; the photograph now supports modelling
   it (PR-022).
3. **The water tank is contested between two manufacturer sources** — blue box
   on the platform in the CAD cutaway, white wall-mounted tank in the
   photograph. The model follows the CAD and will not move without BioGreen
   (PR-024).

Per-surface proposals are in `COMPONENT_REFERENCE_MATRIX.md`; this file stays
the record of what each material **is**.

# PRODUCT UNDERSTANDING — Hühnermobil Q0040

**Phase 01 · 2026-12-13.** Built from the existing research
(`reference/spec-huehnerbaron-40.md`, `reference/addons.md`, `urls.txt`) and from
the 797 reference images, which **are present locally** under `reference/` and
are correctly excluded from Git. The research was not repeated: 21 pages were
captured on 2026-12-07 by `grab_coop.mjs` / `grab_pages.mjs` and that capture is
intact, so no page was re-fetched in this phase.

---

## 1. What the thing is

Not a timber hut. An **insulated sandwich-panel box on a hot-dip galvanised
steel frame**, mono-pitch roof, flat faces, crisp arrises, a visible galvanised
platform under the green, and a seam at every panel joint. Dark olive green
outside, **white ribbed inside**. It is moved by forklift, front loader, or —
on request — wheels and a folding drawbar.

---

## 2. Component list — the brief's 23 against the repository's 31 parts

Every component named in the Phase 01 brief exists in the model. The repository
carries 31 glTF parts because four things are split in two (a fixed surround
plus a moving leaf), two running-gear states are modelled separately, and one
blanking panel exists so the shell need not be re-cut per configuration.

| Component (brief) | Part(s) in `parts.py` | Notes |
| --- | --- | --- |
| Exterior shell | `shell` | Walls, ribs, panel seams, white inner lining, window and door openings, and the **gutter + downpipe + swept shoe** on the back wall |
| Roof | `roof` | Mono-pitch, ~9.4°, overhang and fascia |
| Chassis | `chassis` | Base frame 2.73 across, square hollow section |
| Skids | `skids` | Runners 2.74 long with upturned ski tips. **Standard** |
| Wheels | `wheels` | Option. ~0.57 m dia; modelled low by `LIFT` so one group transform lands the tyres |
| Drawbar | `drawbar`, `drawbar_stowed` | Folding galvanised A-frame, towing eye; deployed adds 1.42 m, stowed lies flat on the drawbar wall |
| Windows | `windows` | Sliding, welded mesh predator guard; the slid-across half is ribbed panel |
| Access doors | `door` + `door_leaf`, `door_large` + `door_large_leaf` | Standard 0.80 m; large 1.10 m. Both hang on the **same** hinge line at the corner post |
| Manual pop hole | `pop_hole` + `pop_hole_leaf` | **Back wall, on every coop.** Top-hinged, swings up like an awning past vertical (1.95 rad) |
| Powered pop hole | `pop_hole_auto` + `pop_hole_auto_leaf`, `auto_blank` | **Drawbar wall, a different and narrower hole.** Lifts in guides, does not swing. `auto_blank` fills the hole when not ordered |
| Egg hatch | `egg_hatch` + `egg_hatch_leaf` | Bottom-hinged, falls exactly 90° to become the egg tray; chain stay to the coop |
| Nest and nest lid | `nest`, `nest_lid` | Roll-away family nest; lid hinges on a line that **falls** towards the room, 50° before it meets the roof |
| Lever and slider | `nest_lever`, `nest_slider` | Hand ejector (standard) and its automatic replacement (option, interior-only) |
| Droppings grid | `kotrost` | Raised 0.30 m over half the floor; stands **on** the solid floor, does not replace it |
| Perches | `perches` | 5 rungs modelled; the spec says a 3-step ladder — see §4 |
| Feeder | `feeder` | CLUCK-O-MATIC 6, galvanised, on the bare-floor half |
| Water tank | `water_tank` | 100 l tank **and the bell drinker** are one part, as the spec lists them as one line |
| Bell drinker | part of `water_tank` | Red bell on a pan; visible through the pop hole in `34-…-ausstiegsklappe.jpg` |
| Solar equipment | `solar` | Roof PV module + distribution box. Elite |
| Electrical inlet | `power` | IP65 enclosure, clear lid, RCD + B6 MCB, blue CEE angled 34° so rain runs off. Pro and Elite |
| Lamp | `light` | Oval bulkhead lamp with the PIR module slung underneath. Pro and Elite |
| Predator protection | `skirt` | Galvanised sheets on the base rail, black wing nuts, hanging to ground |

---

## 3. Specifications that are VERIFIED (stated by the source)

| | Value | Source |
| --- | --- | --- |
| Floor, inside | 2.24 × 2.14 m | product page table |
| Inside area | 4.79 m² | both tables |
| Body, outside | 2.40 × 2.30 × 2.40 m | collection page |
| Chassis footprint | 2.73 × 2.74 m | product page |
| Drawbar, folded out | + 1.42 m | product page |
| Clear height | 2.10 front / 1.72 back | product page |
| Weight | ca. 700 kg | product page |
| Panels | 40 mm sandwich | product page |
| Floor build | 18 mm Siebdruckplatte | product page |
| Frame | hot-dip galvanised steel | product page |
| Pack ladder | Starter → + 230 V inlet, interior light, exterior PIR light → + automatic pop hole, PV | product page |
| Standard fittings | roll-away family nest with egg hatch, hand ejector, CLUCK-O-MATIC 6, 100 l tank + bell drinker, manual pop hole, 3-step perch ladder, sliding windows with mesh, lockable door | product page |
| Running gear | skids standard; wheels + drawbar **auf Anfrage** | collection page |

One published figure is **wrong at source** and must not be copied: the
marketing graphic `36-Q0040-SP-11-technische-daten.jpg` claims "Innenfläche
4 m²" where 2.24 × 2.14 = 4.79 m², which is what both tables say.

## 4. Specifications ESTIMATED from photographs

Scaled against the known 2.40 m body width. Each is recorded in `parts.py` with
its reasoning. They are good enough to model and should be replaced if BioGreen
supplies drawings.

| | Model value | Note |
| --- | --- | --- |
| Door | 0.80 × 1.95 m, window 0.40 × 0.44 | `DOOR_WIN` |
| Large door | **1.10 m** | Set by the corner post. Supersedes the spec note's 1.26 m guess, which drove the leaf into the egg hatch |
| Egg hatch | **0.98 × 0.22 m**, centre 1.15 m | Supersedes the spec note's 0.78 m: the hatch must finish where the nest finishes |
| Side window | 1.37 × 0.58 m, centre 1.32 m | |
| Manual pop hole | 0.35 × **0.50** m, sill on the floor | Height read off `08-Q40--Tuer.jpg`; no figure published |
| Driven pop hole | 0.26 × 0.36 m | Its own size, read off the automatic-door photo |
| Wheels | ~0.57 m dia, lift 0.17 m | |
| Roof pitch | 9.4° | Falls out of the stated clear heights |
| Panel width | ~1.15 m, one vertical seam per wall | |

> **Drift worth knowing about.** `reference/spec-huehnerbaron-40.md` still quotes
> the older estimates for the large door (1.26 m) and the egg hatch (0.78 m).
> `blender/parts.py` carries the later figures **with the reason written beside
> them**. The code is the current source of truth for estimated dimensions; the
> research note is the source for *published* ones. The note should be annotated,
> not the code changed.

Two parts also differ from the spec text and are deliberate simplifications
already recorded in the research: the droppings grid is a square lattice where
the real one is a moulded honeycomb mat, and the nest is one group nest with no
dividers. The perch ladder is modelled with **5 rungs** where the spec says
3 steps — worth confirming before any phase that re-models the interior.

## 5. STILL UNRESOLVED — needs BioGreen, not another photograph

1. **The RAL number of the green.** The single most visible unconfirmed value in
   the entire model. The hero render is colour-boosted; the model follows the
   real site photographs.
2. Wheel diameter, count, type; axle width and position.
3. Whether there is a ramp at the pop hole at all.
4. Nest box count and exact position; perch heights and spacing.
5. Window count and position per elevation.
6. **Commercial:** see §6.

## 6. Commercial discrepancies — preserved, not resolved

Both values of each pair stay recorded. Nothing here is chosen.

| | Product page | Collection page |
| --- | --- | --- |
| Hens, free range | **40** | **45** |
| Hens, organic | **26** | **33** |
| Price | **7.999 €** (reg. 8.999 €) | **ab 7.499 €** |

`product.json` holds both: `hens` 40/26, `hensAlt` 45/33, `hensConflict: true`,
`packs[].price` 7499 / 7999 / null, each with `confirmed: false` and a `_source`
line. A lone **450,00 €** also appears on the captured page, unattributed —
recorded in the research note, deliberately not used.

**Audit finding:** `hensAlt` and `hensConflict` are stored but **never read by
the application** — the customer only ever sees 40 / 26, with no sign that a
second published figure exists. The data preserves the conflict; the interface
hides it. See `UX_AUDIT.md` UX-07.

Every option price, and the wheels, remain `null` = "auf Anfrage". No accessory
price was invented in this phase.

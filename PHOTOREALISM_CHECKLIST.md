# PHOTOREALISM CHECKLIST

Requirement IDs come from `COMPONENT_REFERENCE_MATRIX.md`. Nothing here is
approved; Phase 00 is an audit.

Status: `[ ]` not started · `[~]` in progress · `[x]` done **with a render as
evidence** · `[!]` blocked · `[-]` dropped by decision.

---

## Phase 00 — audit and reference analysis

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| PH00-R01 | Inspect the repository, pipeline, scene, animations, tests | `[x]` | Carried from Phases 00–10; `MASTER_CHECKLIST.md` |
| PH00-R02 | Discover Blender MCP tools; verify the connection | `[x]` | **Not available in this session** — `ToolSearch` finds no Blender server. Headless Blender 5.3 at `D:/blender.exe` is used instead, as it has been throughout |
| PH00-R03 | Record the baseline commit; create a photorealism branch | `[x]` | Baseline `097c8f6`; branch `photorealism/product-accuracy`; tree was clean |
| PH00-R04 | Capture the **live** configurator, 20 states | `[x]` | `qa/photorealism/baseline/01…20`, 1600×1000 @dpr2, **0 console errors** |
| PH00-R05 | Inspect the rendered pixels, not the source | `[x]` | Findings in the matrix; four shots read in detail |
| PH00-R06 | Study the actual product references | `[x]` | Local capture reused — hero, versetzbar, Eierklappe, wasser, Deichsel, Raubtierschutz, grosse-Tuer, CAD cutaway |
| PH00-R07 | Distinguish photographs from illustrations | `[x]` | The CAD cutaway is marked as an illustration throughout; it is the source of the tank conflict |
| PH00-R08 | Build the component reference matrix | `[x]` | `COMPONENT_REFERENCE_MATRIX.md` — 32 requirements |
| PH00-R09 | Classify every change A/B/C/D | `[x]` | A 10 · B 5 · C 16 · D 1 |
| PH00-R10 | Establish persistent memory and folders | `[x]` | This file, the brief, the state, the matrix; `qa/photorealism/{baseline,references,enhanced,comparisons}` |
| PH00-R11 | Do not modify the model | `[x]` | No file under `blender/` or `configurator/src/` changed in this phase |

## Proposed work — awaiting approval

### Wave 1 — category A (no geometry, no manifest, no protected contract)

| ID | Requirement | Status |
| --- | --- | --- |
| PR-002 | Keep the verified albedo; fix the darkness in the scene | `[ ]` |
| PR-029 | Studio lighting preset beside the daylight one | `[ ]` |
| PR-030 | Calibrate exposure against the hero photograph | `[ ]` |
| PR-031 | Ambient-occlusion term at panel joints and under trim | `[ ]` |
| PR-005a | Lift the roof out of near-black | `[ ]` |
| PR-008 | Verify the zinc tone in-scene against `#B4BFC3` | `[ ]` |
| PR-015 | Real glass in the windows | `[ ]` |
| PR-020 | Transmissive lid on the CEE enclosure | `[ ]` |
| PR-021 | Lamp diffusion | `[ ]` |
| PR-032 | Zoom-to-component for capture | `[ ]` |

---

## Phase 01 — hard-surface geometry and manufacturing detail

Delivered on branch `photorealism/product-accuracy`. Evidence is a Cycles
render in `qa/photorealism/enhanced/` unless a row says otherwise; the
matching before is `qa/showcase/beveled/` (fittings) and
`qa/photorealism/baseline/views/` (elevations).

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| PH01-R01 | Edge realism: bevels, weighted normals, hard-edge handling | `[x]` | `smooth_part()` in `parts.py`; D-054. Every close-up — the chamfer now carries a gradient instead of a facet line |
| PH01-R02 | Exterior construction: trims, fascia, gutter, fixings, seals | `[x]` | `d03`, `d11`, views `1/5/7`; PR-003, PR-005b, PR-006, PR-034 |
| PH01-R03 | Chassis and running gear | `[x]` | `d09`, `d08`; PR-016, PR-017, PR-018, PR-019 |
| PH01-R04 | Doors and mechanical fittings | `[x]` | `d01`, `d03`; PR-010, PR-011, PR-012. The leaf-side hinge plate swings WITH the leaf |
| PH01-R05 | Window realism | `[x]` | `d04`; PR-014, PR-033, PR-035. Window count and placement untouched |
| PH01-R06 | Reproducible pipeline, no manual Blender edits | `[x]` | `blender/detail.py`, called from `parts.py`. Every render in this phase came from `--background --factory-startup` |
| PH01-R07 | Geometry audit: no new unexplained intersections | `[x]` | **456 co-visible pairs, 0 unexpected** — the Phase 00 figure exactly |
| PH01-R08 | Animations through full travel | `[x]` | 6 leaves swept in the audit; `qa/photorealism/enhanced/` hatch and pop-hole shots |
| PH01-R09 | Dimensions, pivots, placements unchanged | `[x]` | `coop_kit.json` diff is `kitBytes` and nothing else |
| PH01-R10 | Before-and-after renders saved | `[x]` | 17 fittings + 9 elevations, each against its before |
| PH01-R11 | Payload stays inside budget | `[x]` | **215,788 B** of a 400 KB allowance — *down* from 274,620 B |

### Wave 2 — category C (visual geometry, no dimensions changed)

| ID | Requirement | Status |
| --- | --- | --- |
| PR-010 | Door lever pair + brass lock case | `[x]` |
| PR-011 | Butt hinges ×3 — **axis must not move** | `[x]` barrel is ON the published axis |
| PR-014 | Window mesh as round wire | `[x]` aperture corrected, D-055 |
| PR-016 | Tyre tread | `[x]` geometry; lettering stays Wave 3 |
| PR-017 | Wheel rim dish and bolts | `[x]` |
| PR-009 | Wing nuts | `[x]` |
| PR-022 | **Interior lamp** — exists in the photograph, absent from the model | `[x]` D-056 |
| PR-023 | Droppings grid as a honeycomb mat | `[-]` dropped on cost, D-058 |
| PR-026 | Feeder openings and lid | `[x]` |
| PR-003 / PR-004 / PR-005b / PR-006 / PR-012 / PR-018 / PR-019 / PR-028 | Fixings, chamfers, fascia, gutter lip, hatch section, gussets, towing eye, perch ends | `[x]` |
| PR-033 | Window drip hood and jamb straps | `[x]` new this phase |
| PR-034 | Door weatherstrip | `[x]` new this phase |
| PR-035 | Window sash is polycarbonate, not steel panel | `[~]` material and flutes done; **real transmission is Wave 1**, with PR-015 |

---

## Phase 02 — PBR materials and texture production

Delivered on branch `photorealism/product-accuracy`. Evidence is a Cycles
close-up pair in `qa/photorealism/materials/` (`-before` against `-after`,
same camera, same neutral studio) unless a row says otherwise.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| PH02-R01 | Material 01 — green sandwich panels | `[x]` | `m1-panel-green`. Albedo UNCHANGED and now measured, D-061; orange peel added at the edge of visible; no dirt, scratches or weathering |
| PH02-R02 | Material 02 — hot-dip galvanising | `[x]` | `m2-galvanised`. Voronoi spangle at a 12 mm grain, per-cell gloss and tilt. The single biggest change in the phase |
| PH02-R03 | Material 03 — roof | `[x]` | `m5-roof`. Same paint family, flatter; no invented tiles or corrugation |
| PH02-R04 | Material 04 — rubber tyres | `[x]` | `m3-tyre`. Charcoal not black (D-065), fine moulding grain, no lettering |
| PH02-R05 | Material 05 — hubs and fittings | `[x]` | `m3-tyre`. Rim, bolts and cap read as galvanised steel, not chrome |
| PH02-R06 | Material 06 — windows | `[x]` | `m4-glazing`. Alpha, not transmission (D-063) — **and the pane had never been cut through the leaf** (D-064) |
| PH02-R07 | Material 07 — protective mesh | `[x]` | Real geometry, round wire, from Phase 01; `galvanised_mesh` softened and given the zinc family at an 0.18 m tile. No alpha card, so no sorting artefacts |
| PH02-R08 | Material 08 — interior floor | `[x]` | `m6-floor-ply`. The Siebdruck anti-slip mesh, not plank grain |
| PH02-R09 | Material 09 — interior equipment | `[x]` | `m7-feeder`, `m8-water`. Seven distinct substances; nothing assumed galvanised |
| PH02-R10 | Material 10 — water system | `[~]` | `m8-water`. Plastic materials in place; the tank itself is **PR-024, blocked** |
| PH02-R11 | Material 11 — solar panel | `[x]` | `m9-solar`. Cells, gaps, busbars and fingers at a true 156 mm pitch |
| PH02-R12 | Original textures, correct real-world scale | `[x]` | `blender/textures.py`; nothing downloaded, no photograph projected. D-059 |
| PH02-R13 | No baked directional lighting | `[x]` | Every map is normal, roughness or flat base colour. The model responds correctly when rotated — `qa/photorealism/materials/browser-after.png` |
| PH02-R14 | Colour management | `[x]` | Data maps created AND saved as Non-Color; only `pv_c` is sRGB. The first run had this backwards in a way that silently blanked every map |
| PH02-R15 | Sensible resolutions, reusable tiles | `[x]` | 512 for the six prominent families, 256 rubber, 128 turf. No 2048, no 4K. 12 images, 72,336 B in the kit |
| PH02-R16 | Materials export correctly to glTF | `[x]` | `qa/photorealism/tools/glb_report.py` reads the file back: 27 materials, 12 WebP images, `KHR_texture_transform`, every `roughnessFactor` matching its Phase 03 value |
| PH02-R17 | Verified in the browser, not assumed | `[x]` | `qa/photorealism/check_textures.mjs` hooks the WebGL upload: **8×512, 2×256, 2×128, 0 console errors** |
| PH02-R18 | Payload stays inside budget | `[x]` | **370,992 B** of 400 KB |
| PH02-R19 | Before-and-after material renders | `[x]` | Nine pairs in `qa/photorealism/materials/` |

---

## Phase 03 — photorealistic interior equipment

Delivered on branch `photorealism/product-accuracy`. Evidence is a Cycles
pair in `qa/photorealism/interior/` (`-before` against `-after`, same camera,
same neutral studio, fill light on for every shot).

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| PH03-R01 | Reference analysis against the ACTUAL Q0040 | `[x]` | Four product-page spec cards opened for the first time: `28-lieferumfang`, `29-saubere-eier`, `30-nestaustrieb`, `31-artgerecht`, plus `32-trinksystem`. No generic coop interiors used |
| PH03-R02 | Nesting system | `[x]` | `i1-nest`, `i2-nest-shutters`. Red shutters, ply cheeks, coated lid, batten landing rails, tube legs, black lever grip. D-068 |
| PH03-R03 | CLUCK-O-MATIC feeder | `[~]` | `i5-feeder`. Silhouette, openings, lid grip and galvanised sheet already correct from Phase 01; **no closer reference exists** — the product page shows it only as a line in the delivery list |
| PH03-R04 | Water system | `[~]` | `i6-drinker`, `i7-water-tank`. The drinker now hangs, with adjuster, cord, hose and ceiling valve (D-069). **The tank itself is PR-024 and still follows the drawing** (D-070) |
| PH03-R05 | Perches and droppings grid | `[x]` | `i3-perches`, `i4-grid-floor`. Battens on white steel with brackets (D-066); the grid is light grey plastic (D-067) |
| PH03-R06 | Electrical equipment | `[x]` | `i9-lamp-electrics`. The batten from Phase 01; nothing invented, and no wiring added |
| PH03-R07 | Configuration-aware visibility | `[x]` | `qa/shot_interior.mjs`: nest lever standard, slider only when ordered, lever replaced when it is |
| PH03-R08 | Interior presentation, not unnaturally dark | `[x]` | Nine interior renders under the neutral studio with the fill on. The grid correction alone lifts the floor area of every shot |
| PH03-R09 | No change to physical construction for visibility | `[x]` | No wall, panel or opening touched. `cutaway()` untouched |
| PH03-R10 | Geometry and animation audits | `[x]` | **456 pairs, 0 unexpected** after a real clash was found and fixed (D-072); 6 leaves swept; 192 configurations |
| PH03-R11 | Before-and-after interior renders | `[x]` | Nine pairs; 40–86% of pixels moved |

---

## Phase 04 — studio lighting and camera

Delivered on branch `photorealism/product-accuracy`. Evidence is
`qa/photorealism/studio/` (thirteen `-studio` renders, the same thirteen
cameras under the old evidence rig as `-baseline`, and one `-filmic`) with
the pairs composited into `qa/photorealism/comparisons/`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| PH04-R01 | Reusable product-visualisation scene | `[x]` | `blender/studio.py` — cyclorama, key/fill/rim, world, look. The evidence rig is untouched (D-073) |
| PH04-R02 | Large soft key, broad fill, rim, neutral world | `[x]` | 4 × 3 m key at 5800 W, 6 × 4 m fill at 540 W, 3 × 0.7 m rim. Real sizes for a 2.4 m product |
| PH04-R03 | Clean neutral background, ground anchors the coop | `[x]` | Seamless cyclorama, grey (0.420, 0.421, 0.428). Neutral on purpose — a warm sweep tinted the product (D-076) |
| PH04-R04 | Soft contact shadows; wheels grounded | `[x]` | `s01`, `s08`, `s09`. Fill at a sixth of key, not a quarter: a quarter erased the shadow the key had just made |
| PH04-R05 | Exterior green remains accurate | `[x]` | **Calibrated: lit G within 2%, shaded G exact, contrast 3.91 vs 3.85** (D-075). Closes PR-030 |
| PH04-R06 | Metal, rubber, glazing read correctly | `[x]` | `s02`, `s09`, `s10`, `s11`. Spangle survives at product exposure — which is why AgX, not Filmic |
| PH04-R07 | No bloom, no clipping, no crushed blacks | `[x]` | AgX Base Contrast at −1.00 EV; the sweep measures 0.054, the lit wall 0.22, nothing at 0 or 1 |
| PH04-R08 | Photographic camera perspective | `[x]` | 85–110 mm for every exterior. Two exceptions, both forced: the cutaway (inside a 2.3 m room) and the fully-equipped shot (a 4.2 m subject) |
| PH04-R09 | All configurations fit, drawbar included | `[x]` | `s13` holds a hitch reaching x = 2.79 with air around it |
| PH04-R10 | Existing camera presets preserved | `[x]` | Not a line of `render_views.VIEWS` or the app's `DIR`/`MARGIN` changed. The app's fit-to-bounds framing was already verified against the deployed drawbar in enhancement Phase 04 |
| PH04-R11 | View transform evaluated | `[x]` | AgX / Filmic / AgX-Punchy rendered and measured (D-074). All kept |
| PH04-R12 | Thirteen reference renders | `[x]` | `s01`–`s13` at 1400 × 1050, 128 samples |
| PH04-R13 | Side-by-side comparisons with baseline | `[x]` | 13 composites in `qa/photorealism/comparisons/`, built by `tools/side_by_side.py` |
| PH04-R14 | Settings saved | `[x]` | Constants at the head of `blender/studio.py`, with the measurements that produced them |
| PH04-R15 | Browser calibration | `[-]` | **Deferred by the brief** to the next phase |

---

## Phase 05 — photorealism in the live WebGL configurator

Delivered on branch `photorealism/product-accuracy`. **Evidence is browser
screenshots**, in `qa/photorealism/enhanced-browser/` against the Phase 00
live-site set in `qa/photorealism/baseline/`, composited into
`qa/photorealism/comparisons-browser/`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| PH05-R01 | Stack preserved | `[x]` | React, Vite, R3F, three, Zustand, the GLTF pipeline, the configuration engine, the animations and the interior mode all untouched. Three files changed: `Scene.tsx`, `environment.ts`, and nothing else in `src/` |
| PH05-R02 | Export pipeline intact | `[x]` | No change to `export.py`. Kit still 376,956 B; manifest, names, origins, hinge metadata, UVs, normals and material assignments unchanged |
| PH05-R03 | Studio lighting in the browser | `[x]` | Key/fill/rim on the Blender directions, a generated equirect environment through PMREM, AgX |
| PH05-R04 | Not ambient-only, not washed out | `[x]` | Measured contrast **3.91** against the photograph's 3.85. The first version was 1.54 — evenly lit and formless (D-079) |
| PH05-R05 | Material parity | `[x]` | `check_textures.mjs`: 8×512, 2×256, 2×128 maps on the GPU, 0 console errors. Colour space handled at the source — data maps are Non-Color, only `pv_c` is sRGB |
| PH05-R06 | Shadows ground the product | `[x]` | VSM with a 26-texel blur, plus live ContactShadows. Both re-render every frame, so neither can go stale (D-080) |
| PH05-R07 | Shadows respond to configuration | `[x]` | `shoot_configurator.mjs` covers running-gear changes and every opening; no `frames` cap on ContactShadows |
| PH05-R08 | Camera and interaction preserved | `[x]` | Not a line of `CameraRig`, `DIR`, `MARGIN` or the controls changed. All five presets, orbit, zoom and reset verified by `shot_viewer.mjs` |
| PH05-R09 | Interior mode intact | `[x]` | `shot_interior.mjs` 0 failures, including **exterior restores exactly: 0 pixels moved** |
| PH05-R10 | Share links | `[x]` | `shot_configuration.mjs` 0 failures |
| PH05-R11 | Performance | `[x]` | **61.4 fps inside at a 6× CPU throttle**, up from 56.1. Payload 376,956 B against a 5 MB target. Hardware recorded below |
| PH05-R12 | Four-way comparison | `[~]` | Three panes committed; the manufacturer's photograph is **not** in them, because committing it is forbidden. The comparison against it is the calibration table (D-082) |
| PH05-R13 | Production build | `[x]` | Clean. 1,269,656 B JS — within noise of the 1,269,060 B before this phase |
| PH05-R14 | No browser errors | `[x]` | 8 harnesses, 0 console errors |

**Test hardware:** NVIDIA GeForce RTX 5070 via ANGLE/D3D11, headless Chrome,
dpr 1. The raw frame rate saturates at the 200 fps rAF cap, so every figure
quoted is at a **6× CPU throttle**, which is the only number on this machine
that means anything.

### Wave 3 — category B (needed UV layers: approved and done)

| ID | Requirement | Status |
| --- | --- | --- |
| PR-007 | Galvanising spangle | `[x]` Voronoi facets, 12 mm grain |
| PR-001 | Panel surface variation | `[x]` orange peel, deliberately faint |
| PR-013 | Nest matting pile | `[x]` turf family |
| PR-027 | Ply grain | `[x]` — as the Siebdruck MESH, which is what this board has instead of grain |
| PR-016b | Tyre sidewall lettering | `[-]` dropped: the brief forbids invented branding and none is authorised |

### Blocked on BioGreen

| ID | Requirement | Status |
| --- | --- | --- |
| PR-024 | Water tank: CAD says blue box on the platform, the photograph says white tank on a wall bracket | `[!]` **conflicting manufacturer sources** |


---

# PHASE 06 — INDEPENDENT AUDIT GRADING

Every requirement above was re-read against re-run evidence, not against the
phase report that created it. Grades: **PASS · FAIL · MISSING · BLOCKED ·
OUT OF SCOPE**.

## By phase

| block | PASS | other |
| --- | --- | --- |
| Phase 00 — audit and reference analysis (PH00-R01…R11) | 11 | — |
| Phase 01 — geometry and manufacturing detail (PH01-R01…R11) | 11 | — |
| Phase 02 — PBR materials and textures (PH02-R01…R19) | 17 | 2 partial |
| Phase 03 — interior equipment (PH03-R01…R11) | 9 | 2 partial |
| Phase 04 — studio lighting and camera (PH04-R01…R15) | 14 | 1 deferred by the brief |
| Phase 05 — the live configurator (PH05-R01…R14) | 13 | 1 partial |
| **Total** | **75** | **8** |

## Everything that is not a plain PASS

| ID | Grade | Why |
| --- | --- | --- |
| PH02-R10 | **BLOCKED** | Water system — the tank is PR-024. Four photographs against one untitled CAD illustration; the model still follows the drawing because the decision was called BioGreen's twice in writing |
| PH05-R12 | **PASS, with a documented substitution** | The four-way comparison ships as three panes. The manufacturer's photograph is not committed because `AGENTS.md` forbids it; the comparison against it is the calibration table, which is re-measurable |
| PH03-R03 | **PASS, qualified** | The CLUCK-O-MATIC feeder is correct as far as the references go, and the references go no further than a line in the delivery list and one distant panel. Marked partial because it cannot be verified, not because it is wrong |
| PH03-R04 | **BLOCKED** | Same as PH02-R10 |
| PH04-R15 | **OUT OF SCOPE** | Browser calibration, deferred by the Phase 04 brief to Phase 05 — where it was done |
| PR-016b | **DROPPED** | Tyre sidewall lettering. The brief forbids invented branding and none is authorised |
| PR-023 | **DROPPED** | Droppings grid as a honeycomb mat — thousands of faces for a difference nobody can resolve under a bird. D-058 |
| PR-032 | **MISSING** | Zoom-to-component for capture. Never built, and it is the reason this audit's browser close-ups are wider than its Cycles close-ups — a real gap in the evidence |

## Reopened by this audit

| ID | What |
| --- | --- |
| **PR-048 (new)** | **The roof reads at 1.58 of the lit wall where the approved Blender render has 0.50.** Three fixes were tried and measured; none moved it. Nothing was changed, because a nudge that measures as a no-op is worse than none. `FINAL_VISUAL_AUDIT.md` §4 |
| **PR-049 (new)** | **The window sash was at 1.51 of the lit wall against Blender's 0.30** — a flat white rectangle. **Fixed and measured at 0.33** |
| **PR-050 (new)** | The selection outline is a white wireframe box: the most computer-generated element on screen whenever a component is selected. Not changed — it is an interaction affordance with its own tests, and changing it is a design decision rather than an audit finding |

## The two standing defects, neither introduced here

| ID | What |
| --- | --- |
| **BE-R01** | The predator skirt hangs 60 mm below ground on skids in 48 configurations. Found in enhancement Phase 00. **The studio floor makes it worse**, because the coop now sits on a surface that reads as real |
| **PR-024** | The water tank. BioGreen's call |

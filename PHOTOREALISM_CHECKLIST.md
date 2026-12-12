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

### Wave 3 — category B (needs UV layers: mesh data, approval required)

| ID | Requirement | Status |
| --- | --- | --- |
| PR-007 | Galvanising spangle | `[!]` needs UV approval + payload budget |
| PR-001 | Panel surface variation | `[!]` same |
| PR-013 | Nest matting pile | `[!]` same |
| PR-027 | Ply grain | `[!]` same |
| PR-016b | Tyre sidewall lettering | `[!]` same |

### Blocked on BioGreen

| ID | Requirement | Status |
| --- | --- | --- |
| PR-024 | Water tank: CAD says blue box on the platform, the photograph says white tank on a wall bracket | `[!]` **conflicting manufacturer sources** |

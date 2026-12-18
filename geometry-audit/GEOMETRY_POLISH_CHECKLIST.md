# Geometry polish — checklist

Phase 00 requirements, each with the evidence that closed it. Nothing in
Phase 01 onward has been started; those rows are the proposed work and carry
no status.

## Phase 00 — forensic audit

| ID | Requirement | Status |
| --- | --- | --- |
| GP00-R01 | Git inspected, baseline commit recorded, user changes preserved | `[x]` — clean tree at `2f8e1e4`; branch `geometry/forensic-polish` cut from it |
| GP00-R02 | Dedicated branch; production and `main` untouched | `[x]` — `main` is `e38a647`, not written to; nothing deployed |
| GP00-R03 | Baseline screenshots | `[x]` — `qa/geometry/browser/` (13), `qa/geometry/renders/` (30) |
| GP00-R04 | Baseline automated test results recorded | `[x]` — 89 tests, 192 configurations, 456 pairs / 0 unexpected, 376,956 B kit, 1,287.88 kB bundle |
| GP00-R05 | Existing research reviewed before fetching anything | `[x]` — nothing re-fetched; no page opened |
| GP00-R06 | Current model compared against manufacturer references | `[~]` — the hatch against 86/89; the hatch's open state is **unresolved**, see §5 |
| GP00-R07 | Existing geometry tests audited for what they do NOT detect | `[x]` — eight-row coverage table, §1 |
| GP00-R08 | Collision exemptions examined | `[x]` — 44 whole-pair exemptions; the deepest hidden penetration inside one is 29.6 mm (G-008) |
| GP00-R09 | Every component and child mesh inspected | `[x]` — 859 pieces across 31 parts, `blender/forensic.py` |
| GP00-R10 | Duplicate vertices, degenerate and zero-area faces | `[x]` — 68 zero-area pre-join in 4 builders, 242 after; 528 duplicate vertex positions |
| GP00-R11 | Coplanar surfaces and z-fighting | `[~]` — 358 **candidates**; the test needs sharpening (G-006) |
| GP00-R12 | Non-manifold, loose and degenerate geometry | `[x]` — 0 loose vertices, 0 edges used by 3+ faces, across all 31 parts |
| GP00-R13 | Transforms, origins and animation pivots | `[x]` — every GLB node identity; all five pivots inside their leaf's bounds |
| GP00-R14 | Intentional construction distinguished from defects | `[x]` — 58 classified A/B/C with a written reason; 210 explicitly **not** cleared |
| GP00-R15 | Nothing merged, deleted or repaired during the audit | `[x]` — no geometry file changed; `parts.py` untouched |
| GP00-R16 | Every assembly audited individually | `[~]` — all 31 parts by instrument; the **nest** was not inspected visually to standard (§7) |
| GP00-R17 | The reported exterior hatch investigated | `[x]` — G-003, with five renders and a measurement that cleared the hinge |
| GP00-R18 | The reported nesting system investigated | `[~]` — G-002 measured; the visual pass is incomplete |
| GP00-R19 | Intersections classified A–G | `[x]` — plus **H**, added for separation |
| GP00-R20 | Exported glTF inspected, not only the Blender source | `[x]` — `geometry-audit/glb_forensic.py`; export clean |
| GP00-R21 | Defect origin attributed to Blender, export or application | `[x]` — export cleared, so every finding is in `parts.py` |
| GP00-R22 | Configuration count verified | `[x]` — 192 / 128, unchanged |
| GP00-R23 | Finer sweep sampling | `[x]` — 36 steps against 8; **no new collisions** |
| GP00-R24 | Two leaves open at once | `[x]` — 12×12 poses; **no new collisions** |
| GP00-R25 | Ground clearance and running gear | `[x]` — skirt −0.060 m on skids, 48 configurations, pre-existing (BE-R01) |
| GP00-R26 | Blender renders of every named view | `[~]` — 30 close-ups; the nine elevations in `qa/photorealism/studio/` are current and unchanged |
| GP00-R27 | Browser screenshots | `[x]` — `qa/geometry/browser/`, 0 console errors |
| GP00-R28 | Persistent audit documentation | `[x]` — the five files in `geometry-audit/` |
| GP00-R29 | Issue register with the fields the brief lists | `[x]` — `GEOMETRY_ISSUES.json`, 9 issues, generated so no number is typed twice |
| GP00-R30 | No issue marked VERIFIED without evidence | `[x]` — none is marked FIXED or VERIFIED at all |
| GP00-R31 | No geometry corrected | `[x]` — that is Phase 01, and it is not approved |

`[~]` is partial, and §7 of `GEOMETRY_AUDIT.md` says what is missing in each
case rather than rounding it up.

## Phase 01 — exterior corrections

| ID | Requirement | Status |
| --- | --- | --- |
| GP01-R01 | Guard `revolve()` against a profile edge with both points at radius zero | `[x]` — 52 zero-area faces → 0 |
| GP01-R02 | Re-measure G-005 and G-006 afterwards | `[x]` — 242 → 2; 358 → 45 |
| GP01-R03 | The exterior hatch: manufacturer assembly inspected | `[x]` — both *Eierklappe* files are the same photograph of the nest's egg channel; **G-003 BLOCKED**, nothing guessed |
| GP01-R04 | Move the manual pop hole's hinge onto the leaf's hinge edge | `[x]` — axis 16.45 → 5.41 mm, gap 33.24 → 1.73 mm, series flat |
| GP01-R05 | Hinge axis backed by reference | `[x]` — `34-Q0040-SP-09-ausstiegsklappe.jpg`, Hühnerbaron's own card |
| GP01-R06 | Every visible fitting has a meaningful mounting | `[x]` — the hinge is now knuckle, wall plate, arm, strap and eight screws, not one floating box |
| GP01-R07 | Full opening and closing movement verified | `[x]` — 13 steps measured; `audit_deep.py` at 36 steps, 0 unexempt |
| GP01-R08 | Verified dimensions unchanged | `[x]` — every researched constant untouched; only the two numbers locating the hinge moved |
| GP01-R09 | Wall panels, roof, doors, windows, chassis, running gear | `[x]` — no unexpected intersection at part level, before or after; nothing needed changing |
| GP01-R10 | Edge quality, normals and shading | `[x]` — bevel and weighted normals unchanged; the degenerate faces they were working on are gone |
| GP01-R11 | No duplicate or coplanar artefacts | `[~]` — 45 candidates remain, narrowed from 358 and still INVESTIGATING |
| GP01-R12 | Corrected model exported and inspected in the browser | `[x]` — 375,540 B, GLB clean, 0 console errors |
| GP01-R13 | Collision and animation tests | `[x]` — `audit.py` 0 unexpected with **nothing added to EXPECTED**; five harnesses clean |
| GP01-R14 | Existing tests pass | `[x]` — 89, 192 configurations / 128 part sets |
| GP01-R15 | Before-and-after close-ups | `[x]` — `qa/geometry/compare/`, seven pairs |
| GP01-R16 | Issue register updated | `[x]` — `GEOMETRY_ISSUES.json`, statuses and `measuredAfter` |
| GP01-R17 | Corrections tracked separately, not batched | `[x]` — G-001, G-004, G-004b each with its own cause, change and measurement |

## Still proposed

| ID | Work | Depends on |
| --- | --- | --- |
| GP02-R01 | Seat the nest lid on its box (G-002) | interior phase |
| GP02-R02 | Split the egg hatch surround (G-003) | a photograph that is not in the set |
| GP02-R03 | Explain or clear the 45 coplanar candidates (G-006) | — |
| GP02-R04 | Review the 211 unclassified intra-part groups (G-009) | — |
| GP02-R05 | Adopt `forensic.py` and depth ceilings as standing checks | — |
| GP02-R06 | A dedicated visual pass on the nest, camera placed by hand | — |

## Phase 04 — independent manufacturing-level QA

| id | requirement | state |
| --- | --- | --- |
| GP04-R01 | Reopen every issue marked FIXED or VERIFIED and re-inspect it | `[x]` — `check_attachment.py` reproduces Phase 01's numbers exactly; 32 close-up renders |
| GP04-R02 | Enumerate every reachable configuration; verify the 192 count | `[x]` — 192 / 128 part sets, `shots/configs.json` byte-identical |
| GP04-R03 | Collision checks across all reachable configurations | `[x]` — `audit.py` 0 unexpected, nothing added to `EXPECTED` |
| GP04-R04 | Intra-component geometry | `[x]` — `forensic.py`, carried forward |
| GP04-R05 | Animation intermediate states | `[x]` — `audit_deep.py` 36 steps, leaf-vs-leaf 12×12: 0 outside `EXPECTED` |
| GP04-R06 | Ground clearance | `[x]` — unchanged; BE-R01 still open and still the user's call |
| GP04-R07 | Intentional contacts reported separately from unintended ones | `[x]` — `EXPECTED` and `sharedByAlternatives`; nothing added to either |
| GP04-R08 | Detect intra-component intersections | `[x]` — existing |
| GP04-R09 | Detect duplicate geometry | `[x]` — new, configuration-aware: **0**, with 13 shared by alternatives counted separately |
| GP04-R10 | Detect coplanar surfaces | `[x]` — existing; 45 candidates remain unexplained (G-006) |
| GP04-R11 | Detect incorrect mounting transforms | `[x]` — **new**: 12 floating → **0** |
| GP04-R12 | Detect invalid normals | `[x]` — **new**: 163 inside out → **0**, two independent tests agreeing |
| GP04-R13 | Mechanical sweep collisions | `[x]` — existing, re-run clean |
| GP04-R14 | Tolerances appropriate to physical scale, no broad exemptions | `[x]` — `TOUCH_MM` 0.3 read from `forensic.py`; `FLOAT_MM` 2.0; nothing exempted by name |
| GP04-R15 | Regression test for the exterior hatch defect | `[x]` — `geometry.test.ts` |
| GP04-R16 | Regression test for the nesting assembly defect | `[x]` — `geometry.test.ts` |
| GP04-R17 | No existing test weakened | `[x]` — 109 passing; none deleted or relaxed |
| GP04-R18 | Close-up inspection of every listed fitting | `[x]` — 32 renders in `qa/geometry/renders/` |
| GP04-R19 | Exterior mode regression | `[x]` — 41 PASS |
| GP04-R20 | Cutaway mode regression | `[x]` — readable, no stacked transparency, no flickering walls, hotspots correct |
| GP04-R21 | Step Inside regression | `[x]` — camera inside, walls solid, exit restores |
| GP04-R22 | Mechanical animation regression | `[x]` — `qa/animation/`: five cycles return **0.0000**, every leaf returns exactly after a close-all |
| GP04-R23 | Existing application regression | `[x]` — packs, gear, options, rules, DE/EN, pricing, share links, hotspots, camera, responsive |
| GP04-R24 | Performance verification | `[x]` — `qa/perf-phase04.json`: +1,940 B, **no extra draw calls** |
| GP04-R25 | Final evidence package | `[x]` — `geometry-audit/PHASE04_QA.md` |
| GP04-R26 | No unresolved visible Z-fighting | `[~]` — none observed in any sweep; G-006's 45 coplanar candidates remain unexplained rather than observed |
| GP04-R27 | Deploy to a Vercel preview | `[ ]` — **blocked and unapproved** (D-105) |

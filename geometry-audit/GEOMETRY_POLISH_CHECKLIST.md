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

## Proposed Phase 01 — corrections, in the order of §6

| ID | Work | Depends on |
| --- | --- | --- |
| GP01-R01 | Guard `revolve()` against a profile edge with both points at radius zero | — |
| GP01-R02 | Re-measure G-005 and G-006 afterwards | GP01-R01 |
| GP01-R03 | Seat the nest lid on its box | — |
| GP01-R04 | Move the manual pop hole's hinge onto the leaf's hinge edge | approval; manifest change |
| GP01-R05 | Split the egg hatch surround into wall side and leaf side | reference answer |
| GP01-R06 | Review the 210 unclassified intra-part groups in depth order | — |
| GP01-R07 | Adopt `forensic.py` and depth ceilings as standing checks | — |
| GP01-R08 | A dedicated visual pass on the nest, camera placed by hand | — |

# Geometry polish — state

**Updated:** 2026-12-18 (Phase 02, interior)

| | |
| --- | --- |
| Baseline commit | `2f8e1e4` — `Independent QA against the production build, and one flicker it found` |
| Branch | `geometry/forensic-polish`, cut from that commit |
| `main` | `e38a647` (PR #3). Untouched by this phase; nothing pushed. |
| Current phase | **Phase 02 — interior geometry and mechanical assembly** |
| Phase status | Inspected and diagnosed; one fix attempted, measured and **reverted**. Awaiting approval. |
| Production deployment | Untouched. Nothing deployed from this branch. |

## Baseline, recorded before anything was looked at

| | |
| --- | --- |
| Vitest | 89 passed, 8 files |
| Reachable configurations | 192, 128 distinct part sets |
| `blender/audit.py` | 456 co-visible pairs, 6 leaves, **0 unexpected intersections** |
| Ground clearance | skirt −0.060 m on skids in 48 configurations (BE-R01, pre-existing) |
| `coop_kit.glb` | 376,956 B — matches the manifest's `kitBytes` |
| Production bundle | 1,287.88 kB JS / 365.46 kB gzipped, 28.27 kB CSS |
| Browser | 0 console errors, 0 failed requests across the audit's own capture run |

## What this phase produced

| | |
| --- | --- |
| `blender/forensic.py` | Intra-part penetration and mesh health. **New instrument.** |
| `blender/audit_deep.py` | Depth-measuring collision audit, 36-step sweeps, leaf-vs-leaf. **New instrument.** |
| `geometry-audit/glb_forensic.py` | What the shipped GLB actually contains. **New instrument.** |
| `blender/render_forensic.py` | Fit-to-bounds close-ups of the audited assemblies. |
| `qa/shot_geometry.mjs` | The same places, in the browser. |

`blender/audit.py` is **unchanged**. It is the gate every earlier phase was
measured against, and replacing it would make those results incomparable.
The new instruments run beside it.

## Phase 01

| issue | outcome |
| --- | --- |
| **G-001** pop hole hinge | **VERIFIED** — axis 16.45 → 5.41 mm, worst gap 33.24 → 1.73 mm, series flat. Manifest pivot changed on photographic evidence. |
| **G-004** `revolve()` | **VERIFIED** — 52 zero-area faces → 0 |
| **G-004b** skid profile | **VERIFIED** — 16 → 0. New; found by the same scan, different cause. |
| **G-005** bevel multiplier | **VERIFIED** — 242 → 2, both made by the bevel itself |
| **G-006** coplanar | **INVESTIGATING** — 358 → 45; 290 were consequences of G-004 |
| **G-003** egg hatch surround | **BLOCKED** — the two *Eierklappe* photographs are the same image, and it is of the nest's egg channel, not the hatch |
| **G-002** nest lid | OPEN — interior, out of this phase's scope |
| G-007 / G-008 / G-009 | OPEN — coverage and the 211 unreviewed groups |

Kit 376,956 → **375,540 B**. 89 tests, 192 configurations, `audit.py` 0
unexpected with **nothing added to EXPECTED**, `audit_deep.py` 35 rows and
0 unexempt, five browser harnesses clean.

## Phase 02

| issue | outcome |
| --- | --- |
| **G-010** window sash | **BLOCKED** — opaque from inside is a real defect; transparency made the exterior five times too bright (0.46 → 1.65) because alpha hands you the sky through the far window. Needs `transmission`, which is a performance decision. Kit reverted, byte-identical to Phase 01. |
| **G-002** nest lid | **INTENTIONAL_CONNECTION** — the 8.02 mm is the hinge bar's own half-section and the 2.47 mm is clearance. Phase 00 ranked a number without asking what it was made of. |
| **G-013** nest black band | **INTENTIONAL_CONNECTION** — the red shutters in shadow, proved by a ray probe. Lighting, not geometry. |
| **G-011** nest carcass height | **OPEN** — legs half again as tall as the carcass where the photograph shows half. Moving it moves the tray the egg hatch depends on. |
| **G-012** nest lever | **OPEN** — at the top of the carcass; the photograph puts it at the bottom. |
| **G-014** calibration patches | **OPEN** — fixed fractions against a fit-to-bounds camera |

The nest was inspected properly for the first time: 28 renders, each
assembly alone and then installed. Nothing in the perch ladder, the feeder
or the water system measured as a defect.

## Phase 03 — rendering artifacts and surface finishing

**Step 4 only.** Steps 1, 2, 3 and 6 were not started; 5 was partly done;
7 and 8 were done as regression. `geometry-audit/PHASE03_REPORT.md` has it.

The cutaway no longer makes anything see-through. The one or two walls
between the camera and the inside are cut away with clipping planes and
everything else stays as solid as it is outside. Measured: the cutaway 56%
faster at 6× throttle, 21 draw calls cheaper; the exterior 16% slower for
carrying parked planes it does not use, taken deliberately (D-107).

Two corrections the first implementation needed, both found by looking at
the render rather than the code: the cut had to clear the lining's ribs
(D-108) and the ceiling had to become addressable (D-109).

`audit.py` 0 unexpected, nothing added to EXPECTED; manifest byte-identical
apart from `kitBytes`; Vitest 100 passed; `stress_interaction` 40 of 40;
`shot_transitions` all pass; share links and prices unchanged.

**G-010 is now more visible and one reason recorded against it is stale.**
With the far wall solid instead of hazed, the window reads as a black
rectangle from inside. The ghosting that `materials.py` cites as the reason
transmission could not ship no longer exists. The performance question does.

## Phase 04 — independent manufacturing-level QA

Run autonomously. `geometry-audit/PHASE04_QA.md` has it in full.

The harness could tell you that two parts intersect, how deeply a part
intersects itself, that a leaf clears its host, and that no pair collides
over a 36-step sweep. All four ask the same thing: **does this touch too
much?** Nothing asked whether a piece touches **anything**, whether it had
been built **twice**, or whether it was wound **inside out**.

`blender/audit_mount.py` asks those three. First honest run:

| | found | now |
| --- | --- | --- |
| wound inside out | **163** | **0** |
| attached to nothing | **12** | **0** |
| duplicated in a reachable configuration | 0 | **0** |

| issue | outcome |
| --- | --- |
| **G-012** nest lever | **FIXED** — the photograph puts the grip at the tray, lying horizontal, not standing up by the lid. Open since Phase 02. |
| **G-015** `bar_between()` winding | **FIXED** — a left-handed frame wound 163 pieces inside out. `t = d.cross(s)`; no vertex moves. |
| **G-016** nest under-tray brace | **FIXED** — the one piece in the kit with no neighbour within 20 mm. |
| **G-017** egg hatch chain | **FIXED** — links stood 8 mm apart; they interlock now. |
| **G-018** wheel hub | **FIXED** — the rim had a 58 mm hole through it with the square axle stub showing through. A flange carries the bolts. |
| **G-019** Nestschieber cable | **FIXED** — 5 mm clear of its own drive. |
| **G-020** hub stub 321 mm short of the axle | **INTENTIONAL_CONNECTION** — the claim that nobody can see it was tested against the camera's own clamp, and held. |

Three faults in this phase's own instrument, all caught before they lied:
it built the coop twice (879 duplicates, all its own); `(x or 1) < 0.5` is
False when x is 0.0, so the winding cross-check reported agreement on none
of 163 when it agreed on all; and the duplicate check was over-broad until
it took co-visibility from the application's own enumeration.

The audit's conclusions are now asserted in `npm test`
(`configurator/src/scene/geometry.test.ts`), so Phase 01's hinge correction
cannot come undone quietly. **Vitest 109.**

## G-021, found by eye after Phase 04

The user looked at the nest from inside the coop and asked whether the shape
was right. It was not. The side cheeks were rectangles - flat-topped at
z 1.850 across the full 560 mm depth - under a lid that falls 16.5 degrees,
so each cheek stood **153.2 mm proud of the lid at the room side** and the
lid's edge cut a diagonal across the cheek's face. The real part is a
trapezoid: 580 mm at the wall, 414 mm at the front.

Fixed with a new `plate_x()` helper that extrudes a `(y, z)` profile along x.
Clearance under the lid is now **-12.6 mm at both ends**, where it was -12.6
and +153.2. No researched dimension moved.

**Four instruments pass this defect and always would.** A cheek that is too
tall penetrates nothing, touches the lid correctly, and is a closed,
correctly wound solid: `audit`, `audit_deep`, `audit_mount` and
`check_attachment` are all satisfied by it. Dimensionally wrong,
topologically perfect. See D-117.

Re-verified after the change: audit 0 unexpected, audit_deep 35 / 0 outside
`EXPECTED`, audit_mount 0 floating / 0 inside out / 0 duplicate with 868 of
868 measured, check_attachment unchanged on all six leaves, forensic 653 rows
in 275 groups unchanged, manifest changed in `kitBytes` only, Vitest 109,
build clean.

## G-022 and G-023, the nest lid

The owner photographed the nest OPEN and said it was different. It was, in
four ways at once: the lid was SPLIT with half of it welded into the static
nest, it folded SIDEWAYS on a centre hinge, it was brown ply where the
photographs show galvanised sheet, and the red shutters sat in the static
part so they never moved. It is now one zinc_sheet slab hinged along its
wall edge on a plain +X axis, with the shutters carried on it.

All four rested on one unsourced paraphrase - "Nest roof half-opens inside
for cleaning" - the only line in that list with no German original beside
it. See D-118.

**It swings 36.1 degrees, not the ~120 the photograph shows.** 248 mm of
headroom over the hinge; `lid_grip` reaches the ceiling at 38.2, measured on
the built mesh. Going further means lowering the nest, which is G-011 and
not settled.

**G-023 is open and deliberately unfixed.** Giving the lid its own part
surfaced an 8 mm overlap with the left window's reveal that
`('nest', 'windows')` in EXPECTED had been covering. The lid was held 9 mm
clear rather than exempted; the carcass still passes through it, and the
cure moves a researched position.

Re-verified: audit 0 unexpected, **nothing added to EXPECTED**; audit_deep
35 penetrations, 0 outside it; audit_mount 867 of 867 measured, 0 floating /
0 inside out / 0 duplicate; check_attachment nest_lid **improved** - host
gap 2.47 -> 0.00 flat at every pose, axis 8.02 -> 5.58; forensic 650 rows in
273 groups; manifest still 6 openings; Vitest 112; build clean.

## Next action

Present Phase 04 and wait for release approval. Four things still need the
user: `transmission` for the window sash (G-010), whether the nest's
proportion may move (G-011), the skirt's ground clearance (BE-R01), and
deployment, which is still blocked and unapproved.

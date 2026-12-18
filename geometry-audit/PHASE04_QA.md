# Phase 04 — Independent manufacturing-level quality assurance

Branch `geometry/forensic-polish`. Phase 03 was `fcc9162`.

Run autonomously on the user's instruction of 18 December 2026. Nothing
below is taken from an earlier phase's word for it.

---

## What this phase found that six phases of auditing had not

The harness could already tell you that two parts intersect (`audit.py`),
how deeply a part intersects itself (`forensic.py`), that a leaf clears its
host through its travel (`check_attachment.py`) and that no pair collides
over a 36-step sweep (`audit_deep.py`).

All four ask the same shape of question: **does this touch too much?**

Nothing asked whether a piece touches **anything at all**, whether it had
been built **twice**, or whether it was wound **inside out**. A bracket
that misses its wall by 4 mm intersects nothing and passes every one of
them. So does a box whose normals point into the solid, because for a
symmetric section that is invisible in the silhouette.

`blender/audit_mount.py` asks those three. On its first honest run it found
**163 pieces wound inside out, 12 attached to nothing, and the rim of each
wheel open to daylight**.

| | first run | now |
|---|---|---|
| pieces measured | 866 of 866 | **868 of 868** |
| inside out | **163** | **0** |
| attached to nothing | **12** | **0** |
| duplicated in a reachable configuration | 0 | **0** |

### G-015 · 163 pieces built inside out

`bar_between()` builds a box from a frame `(s, t, d)` with `s = d × u` and
`t = s × d`. That frame is **left handed**, so every face built from it
comes out with its normal pointing into the solid. Every chain link, every
chamfer, both drawbar legs, the braces and the coupling levers — 163 pieces
across 11 parts.

It survived four instruments and six phases because for a symmetric `w × h`
section it is invisible in the outline: the box sits in exactly the same
place. Two independent tests found it — the signed volume of each closed
piece, and what fraction of its faces point away from its own centroid —
and they agreed on all 163.

`t = d.cross(s)`. Flipping `t` mirrors a section that is symmetric about
it, so **no vertex moves**; only the winding changes.

### G-018 · the wheel had a hole in it

The rim profile bottoms out at radius 58 mm, and `rim_detail()` put a 30 mm
centre cap and a 49 mm bolt circle on a face 12 mm inside it. Between the
cap and the rim: nothing. A dark ring you can see into, with the 70 mm
**square** silhouette of the axle stub showing through it — on the outside
of the wheel, in plain view, and the first thing the eye lands on at close
range.

`rim_detail()` modelled everything that sits on a hub and never modelled
the hub. A 62 mm galvanised flange now carries the bolts.

Before and after: `qa/geometry/renders/f31-hub-cap-BEFORE.png`,
`qa/geometry/renders/f31-hub-cap.png`.

### G-016, G-017, G-019 · three things attached to nothing

- **The nest's under-tray brace** sat half way between the two leg lines,
  139 mm clear of the back legs and 159 mm clear of the front ones. The one
  piece in the whole kit with no neighbour within 20 mm. Moved to the back
  leg line — the back, because the front is the way in and a bar across the
  approach battens at that height would be in the hens' path.
- **The egg hatch's stay chain** was shortened 4 mm at both ends of every
  link, so consecutive links stood 8 mm apart over a 316 mm run: a dotted
  line, not a chain. The sign is reversed and they interlock.
- **The Nestschieber's cable** hung 5 mm behind the drive box it comes out
  of.

### G-012 · the nest lever, closed against the photograph

Open since Phase 02. `30-Q0040-SP-05-nestaustrieb.jpg` carries a
hand's-length close-up of this exact fitting and disagrees with what was
modelled on two counts:

- **Where.** The grip stood at z 1.75–1.84, above the red shutters (1.595)
  and up by the lid. Scaled off the photograph against those shutters —
  whose 300 mm height the model and the picture agree on — the pivot boss
  is at z 1.30 and the grip at 1.35. At the **tray**, not the lid.
- **What.** The grip was a post standing vertically off the end of the arm.
  In the photograph it is a black rubber hand grip lying **horizontal**,
  pointing out of the nest, which is the only way a lever like this is
  pulled.

`nest_lever` is static geometry — not one of the six leaves, no opening, no
hinge, no manifest entry. `qa/geometry/renders/f26-nest-lever-end.png`.

### G-020 · a claim tested rather than taken

`parts.py` keeps the wheel's hub stub 321 mm short of the axle and says of
it: *"a stub nobody can see the inboard end of anyway."*

Tested. `OrbitControls` clamps `maxPolarAngle` to `π/2 − 0.04`, so the
camera can never get under the coop; at the clamp, skirt off and zoomed in,
the chassis rail hides the whole under-floor region
(`qa/geometry/underside/`). The Blender render of the same place comes back
almost black, because nothing lights it. **Accepted, not fixed** — and
since G-018 the flange hides the outboard end as well.

---

## Two faults in this phase's own instrument, both caught before they lied

Recorded because four of the five instrument faults in the Phase 10 audit
would have been filed as defects against the application.

**It built the coop twice.** `forensic.py` calls `main()` at module scope,
so `import forensic` builds it — and then `audit_mount.main()` built it
again. 1732 pieces instead of 866. Every piece had a twin at zero distance,
so it reported **879 duplicates, all its own**, and the floating check
passed by finding each piece's own copy. A check that cannot fail is not a
check (D-104), and that is twice now. It no longer imports `forensic`; it
reads `TOUCH_MM` out of the source text instead, and asserts a piece count
under 1000.

**`(x or 1) < 0.5` is False when x is 0.0.** The summary line comparing the
two winding tests reported that they agreed on **none** of 163 pieces, when
in fact they agreed on all of them — 0.0 is falsy, so `or 1` replaced every
true reading with 1. Had I trusted it, the winding fault would have been
written off as one test's noise.

**And a third, in the duplicate check, which was over-broad rather than
wrong.** All 13 of its findings were pieces shared between `door` and
`door_large` — alternatives, never on the coop together. The check now
takes co-visibility from `shots/configs.json`, the application's own
enumeration, so it cannot drift from the real rules: **0 duplicates, and 13
shared between parts that never appear together**, reported separately.

---

## Step 2 · complete configuration audit

| | |
|---|---|
| reachable configurations | **192**, 128 distinct part sets — `shots/configs.json` byte-identical |
| `audit.py` | **0 unexpected intersections**, and **nothing added to EXPECTED** |
| `audit_deep.py`, 36-step sweeps, leaf-vs-leaf 12×12 | 35 penetrations, **0 outside EXPECTED** |
| `audit_mount.py` | 0 floating, 0 inside out, 0 duplicate |
| `check_attachment.py`, 13 poses per leaf | all six leaves, values unchanged from Phase 01 |
| ground clearance | unchanged: the skirt on skids is 60 mm below ground in 48 configurations — **BE-R01, still open, still yours to decide** |

Intentional contacts are reported separately from unintended ones, by
`EXPECTED` in `audit.py` and by `sharedByAlternatives` in `audit_mount.py`.
**Nothing was added to either.**

### The seven joints the corrections made

A fitting that touches nothing is a defect, and the cure for it is an
intersection — so the corrections were expected to add intra-part groups.
They added exactly seven, and every one is a piece meeting the piece it is
attached to:

| | depth | what it is |
|---|---|---|
| `rim_d±_hub` × `hub_arm_y±` | 12.40 mm | the hub flange seated on the axle stub |
| `rim_y±` × `rim_d±_hub` | 4.00 mm | the flange bedded into the rim throat — the 62 mm against the rim's 58 |
| `nest_lever` `lever` × `rod` | 5.00 mm | the arm and the shaft meeting at the pivot boss |
| `egg_hatch_leaf` `leaf_out` × `chain` | 4.39 mm | the top link anchored to the leaf |
| `nest_slider` `drive` × `cable` | 2.00 mm | the cable entering the drive |

One group went away: the chain's top link used to meet `leaf_in` and now
meets `leaf_out`, 4 mm further out.

All seven are classified by hand in `build_issues.py`, so the unreviewed
count went **211 → 210** rather than up. Register: **21 issues, 65
intentional intersections, 210 intra-part groups still unreviewed (G-009)**.

### The hinge measurements, unchanged

| leaf | axis → leaf | worst gap through travel |
|---|---|---|
| `pop_hole_leaf` | **5.41 mm** (was 16.45 before Phase 01) | **1.73 mm** (was 33.24, and climbing) |
| `egg_hatch_leaf` | 1.50 mm | 0.20 mm |
| `nest_lid` | 8.02 mm | 2.47 mm, **flat at every pose** |
| `door_leaf` / `door_large_leaf` | 11.72 mm | 1.06 mm |
| `pop_hole_auto_leaf` | 0.00 mm | 0.50 mm |

---

## Step 3 · the audit's conclusions are now in `npm test`

Until this phase the only thing holding Phase 01's hinge correction in
place was a report nobody runs. `configurator/src/scene/geometry.test.ts`
reads `attachment.json` and `mount.json` and asserts them:

- the pop hole hangs on its own hinge line (< 6 mm) and its gap is flat,
  not climbing — **the exterior hatch regression test the brief asks for**;
- the nest lid's gap does not change through the travel, which is the
  argument that it is clearance and not a defect — **the nesting assembly
  regression test**;
- nothing floats, nothing is inside out, nothing is duplicated;
- and the mounting check **measured a neighbour for every piece**, so it
  cannot pass by having nothing to measure.

**Vitest: 109 passed** (89 at the end of Phase 02, 100 after Phase 03).
No existing test was weakened or removed.

---

## Steps 5–7 · the application

| suite | result |
|---|---|
| `qa/stress_interaction.mjs` (production build, :4175) | **41 PASS, 0 FAIL** |
| `qa/shot_transitions.mjs` | **37 PASS, 0 FAIL** |
| `qa/shot_cutaway.mjs` | all PASS, 0 console errors — including **no wall flickers in 600 frames** after a drag that ends near a corner |
| `qa/stress_animation.mjs` + `compare.py` | five open-and-shut cycles return the opening frame to **0.0000**; every leaf returns exactly after a close-all; the cutaway closes back to its own frame to 0.0000 |
| `qa/shot_turnaround.mjs` | 12 stops, 12 distinct frames, 0 console errors |
| `qa/shot_cutaway_configs.mjs` | 5 configurations × 2 languages, all PASS, 0 console errors |
| share links | unchanged in every case |
| pricing | unchanged; `null` is still "auf Anfrage" |
| German and English | complete in every captured frame |

---

## Step 8 · performance

`isoThrottled6x` is the number that means anything: unthrottled the harness
pins at ~190–200 fps and says nothing.

| | exterior @6× | cutaway @6× | draws | cutaway draws | kit |
|---|---|---|---|---|---|
| Phase 02 (`perf-phase03`, 13 Dec) | 132.3 | 62.5 | 287 | 304 | 375,540 B |
| Phase 03 | 98.7 | 97.4 | 291 | 283 | 376,816 B |
| **Phase 04** | **110.0** | **109.9** | **291** | **283** | **378,756 B** |

Phase 04 adds two hub flanges and a rebuilt lever for **1,940 bytes** and
**no extra draw calls** — the flange uses a material the wheel already had,
so it merges into an existing group. The exterior/cutaway difference
between Phase 03 and Phase 04 is machine noise between runs, not a change:
both carry the same clipping planes, and the same-session control for that
cost is in `PHASE03_REPORT.md`.

Browser console errors across every capture in this phase: **0**.
Network errors: **0**.
Production build: **succeeds**.

---

## Release gate

| requirement | state |
|---|---|
| critical geometry defects corrected | **met** — G-012, G-015..G-019 fixed and verified |
| high-priority visual defects corrected or explicitly accepted | **met** — G-020 accepted with browser evidence |
| no unexplained collisions | **met** — 0 unexpected, nothing added to EXPECTED |
| no unresolved visible Z-fighting | **partly** — see below |
| intentional intersections documented | **met** |
| all reachable configurations audited | **met** — 192 |
| existing functionality intact | **met** |
| browser verification complete | **met** |
| manufacturer uncertainties documented | **met** |

### Still open, and why

- **G-010 window sash.** With the far wall solid instead of hazed, the
  window reads as a black rectangle from inside. Needs
  `MeshPhysicalMaterial.transmission`, which is a performance decision.
  One of the two reasons recorded against it in `materials.py` is now
  stale: there is no ghosting any more. **Yours.**
- **G-011 nest carcass height.** Legs half again as tall as the carcass
  where the photograph shows half. Moving it moves the tray the egg hatch
  depends on, so it is not a change to make unattended.
- **G-003 egg hatch surround.** Blocked on a photograph that is not in the
  set: both files named *Eierklappe* are the same picture, of the egg
  channel inside the nest.
- **G-006** 45 coplanar candidates, narrowed from 358 but not explained.
  No visible z-fighting was found in this phase's sweeps; the candidates
  are unexplained, not observed.
- **G-009** 211 intra-part groups still unreviewed.
- **BE-R01** the skirt on skids, 60 mm below ground in 48 configurations.
- **PR-048**, **PR-024** — commercial and reference uncertainties, unchanged.

### Deployment

**Not done, and not attempted.** `vercel whoami` exits 1 with *Logged out*
and `vercel login` is an interactive browser flow (D-105). Nothing has been
pushed to `main`.

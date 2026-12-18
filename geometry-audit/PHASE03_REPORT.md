# Phase 03 — Rendering artifacts and surface finishing

Branch `geometry/forensic-polish`. Phase 02 was `77cc3a9`.

**Status: Step 4 complete. Steps 1, 2, 3 and 6 not started.** What is
below is what was done and measured. Nothing else is claimed.

---

## Step 4 — the cutaway, redesigned

### What was wrong

The cutaway took the roof off and turned the rest of the box to glass:
fourteen parts — walls, linings, ceiling, floor, door, glazing, hatches,
pop holes, skirt — all driven to opacity 0.13, `depthWrite` off and
`DoubleSide` together.

Transparency multiplies. On a line of sight from the camera to the middle
of the coop that is the near panel, the near lining, the far lining, the
far panel and the ceiling at a minimum, and the door, a window or a hatch
wherever they fall. The result:

- the green reads as off-white, so the configured colour is not in the
  picture at all;
- the fittings the view exists to show are behind a haze that is most of
  the frame;
- the **floor is see-through**, so the chassis and a wheel are visible
  from inside the coop — `qa/cutaway/before/20-turn-06.png`;
- nothing casts a shadow, because the renderer refuses a solid shadow from
  a transparent material, so the box is not grounded.

`qa/cutaway/before/` has eighteen frames of it.

### What it does now

Nothing is made see-through. The one or two walls between the camera and
the inside are **cut away** with clipping planes, and everything else
stays exactly as solid as it is in the exterior view.

New module [cut.ts](configurator/src/scene/cut.ts):

| | |
|---|---|
| which walls | the ones whose outward normal faces the camera — one square on, two at a corner, never three |
| hysteresis | taken at `cos > 0.40` (66° off the normal), returned at `cos < 0.26` (75°), a 9° band |
| wipe | each of the two plane slots eases its own wall in and out at 4.5/s, so a wall taken mid-orbit does not blink |
| where the plane sits | 53.5 mm in from the body line |
| the floor | not cut. It is `siebdruck`, and the cut is applied per material |
| the ceiling | its own plane, gone by 25% of the transition, under the still-opaque roof |

### Three things that had to be got right

**The planes are attached once, at kit load, and parked when idle.**
three.js keys a shader on how many clipping planes its material carries,
so attaching them on entry would rebuild fourteen parts' materials in the
first frame of the transition — the same mistake the interior lights made
before they were mounted at zero intensity. Measured cost of carrying
them: below.

**`clipShadows` is on.** Without it a removed wall goes on throwing its
shadow across the floor it used to stand on.

**A `Raycaster` does not honour a clipping plane.** The hotspot overlay
raycasts to decide what is hiding a marker. Left alone it would have found
the near wall — gone from the picture, still in the scene — standing in
front of everything inside, and hidden every interior marker in the one
view whose purpose is the fittings. `cutAway()` tests the hit **point**,
not the object, because half a wall can be cut while the other half
stands.

### Two measurements that corrected a guess

**The cut is at 53.5 mm, not 48.** 48 mm is the panel plus the lining,
which is what the constants say. It left a white picket fence across the
opening. The lining is built from the same ribbed section as the outer
panel, turned round, so its ribs point *into* the room; 53 mm put the
plane level with the rib tips, and three.js keeps what is on the plane, so
the fence came back as zero-thickness slivers. The built mesh says
`lin_right` runs x 1.1470..1.1600 against a body half-width of 1.2000.
53.5 mm clears it. `qa/cutaway/after-48mm/` is the fence.

**The ceiling needed a material of its own.** It spans the *inside* of the
coop, so the vertical planes barely graze it: taking the roof off left a
white slab over the whole interior. It is a piece of `shell`, so
`blender/materials.py` gives it `ceiling_white` — identical white,
identical texturing — purely so the browser has a handle on it that does
not also take the linings. A plane rather than an opacity, because fading
it would make `shell` transparent and a transparent object casts no
shadow: the far walls would lose theirs the moment the lid came off.

### Evidence

| | |
|---|---|
| before, 18 frames | `qa/cutaway/before/` |
| after, 15 frames | `qa/cutaway/after/` |
| the fence, both thicknesses tried | `qa/cutaway/after-48mm/` |
| across packs, gear and both languages | `qa/cutaway/configs/` |
| which walls were cut, per frame | `qa/cutaway/*/layers.md` |

The turn sequence reports `data-cut` at each of twelve stops and comes
back round: `x+ z+ → z+ → x- z+ → x- z- → z- → x+ z- → x+ → x+ z+`. Never
three, never none.

---

## Regression

| check | result |
|---|---|
| `blender/audit.py` | **0 unexpected intersections**, 192 configurations, **nothing added to EXPECTED** |
| manifest | byte-identical apart from `kitBytes` — 31 parts, 6 openings, 31 nodes, 31 meshes |
| kit size | 375,540 → 376,816 B (+1,276, the ceiling material) |
| `audit_configs.mjs` | 192 configurations, 128 part sets — `shots/configs.json` unchanged |
| Vitest | **100 passed** (89 before, 11 new in `cut.test.ts`) |
| `qa/stress_interaction.mjs` | **40 of 40 PASS** against the production build |
| `qa/shot_transitions.mjs` | **all PASS**, share link and price unchanged |
| production build | succeeds |
| console errors | 0 across every capture |

### Tests renamed, not weakened

`cutaway()` returned `ghost`; it returns `cut`. The word was going to be a
lie. `resolve.test.ts` is assertion-for-assertion identical — the same
four names are checked in, the same two checked out — with `ghost`
replaced by `cut` in the names and the bodies. Nothing was relaxed or
removed.

### Performance, measured today on one machine

`isoThrottled6x` is the honest number: frame rate with the CPU throttled
6×, because unthrottled the harness pins at 200 fps and says nothing.

| | exterior @6× | cutaway @6× | draws | cutaway draws |
|---|---|---|---|---|
| `perf-phase03`, 13 Dec | 132.3 | 62.5 | 287 | 304 |
| control, today, clipping off | 117.9 | 118.7 | 291 | 283 |
| **this phase** | **98.7** | **97.4** | 291 | 283 |

Read it against the control, not against 13 Dec: this machine is running a
dev server, a preview server and Chrome, and is about 11% slower today
than it was then.

- **The cutaway got 56% faster** — 62.5 → 97.4 — and 21 draw calls
  cheaper. No transparent pass, no `DoubleSide`, no depth sorting.
- **The exterior pays 16%** — 117.9 → 98.7 — for carrying two parked
  clipping planes on thirteen parts it is not using.

That cost is deliberate and it is the trade for never recompiling a shader
mid-transition. At 98.7 fps with the CPU throttled 6× there is no frame to
drop; a hitch every time the customer opens the cutaway would be seen
every time. The alternative — attaching on entry — was what the interior
lights cost 500 ms for before they were fixed the same way.

Four extra draw calls in the exterior (287 → 291) are the ceiling's new
material splitting a group on `shell`.

---

## Not done in this phase

| step | status |
|---|---|
| 1 — z-fighting and surface artifacts | **NOT STARTED.** The one class this phase does remove is stacked transparency, which is gone. G-006's 45 coplanar candidates are still OPEN from Phase 00, narrowed but not explained. |
| 2 — normals and edge shading | **NOT STARTED.** Unchanged since Phase 01's bevel and zero-area work. |
| 3 — close-range material refinement | **NOT STARTED.** |
| 5 — transparency and depth ordering | **PARTLY.** Artificial transparency is gone from the cutaway; the glazing is the only transparent material left in it, and see below. |
| 6 — lighting refinement | **NOT STARTED.** The cut walls now cast shadows again, which they could not while they were glass; nothing was tuned. |
| 7 — hotspot regression | **DONE.** 40 of 40, plus the occlusion fix above. |
| 8 — browser performance | **DONE.** Measured above. |

### G-010 is now more visible, and one reason recorded against it is stale

With the far wall solid instead of hazed, the window reads as a **black
rectangle from inside** — `qa/cutaway/after/10-cutaway-iso.png`, upper
left. This is G-010, already BLOCKED pending your decision on
`MeshPhysicalMaterial.transmission`, and the cutaway did not cause it; it
stopped hiding it.

One of the two reasons written against it in `blender/materials.py` no
longer holds: "the app's interior ghosting forces `transparent=false` on
every material when the view is left". There is no ghosting any more, and
`baseStateOf` already restored the real state before there wasn't. The
remaining reason — that transmission costs frames — is still a decision
for you.

**Not changed without your word.** It is a calibrated exterior material.

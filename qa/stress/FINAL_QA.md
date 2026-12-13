# Independent interaction QA

**Target:** the **production build**, served by `vite preview` on
`http://localhost:4175`, not the development server ·
**Harness:** [qa/stress_interaction.mjs](../stress_interaction.mjs) ·
**Result:** **41 checks, 0 failures**, after one defect found and fixed

Against the production bundle on purpose. This project has already shipped
one defect that existed only there — drei's `<Html>` threw a `removeChild`
NotFoundError under React 19 in the production build and only warned in
development — so a QA pass that only ever runs the dev server has a known
blind spot.

Nothing below trusts an earlier phase's claim.

---

## 1. Hotspot stress

Six rounds of six **abrupt direction reversals** without releasing the
pointer, sampled continuously; then damping; then a wheel zoom; then a
touch pinch on a phone.

| | measured |
| --- | --- |
| Marker lag / chasing | **0.0 px** over 36 reversals |
| Markers clear after the pointer goes down | **63 ms** |
| Markers during the drag, after clearing | **0** |
| Markers while damping runs on after the pointer lifts | **0** |
| A screenshot taken mid-rotation, pointer still down | **0 markers** — `02b-during-fast-rotation.png` |
| Wheel zoom clears them in | **58 ms** |
| Rotation or skew leaking into a marker | **0** — the position element's matrix is a pure translation |
| Flicker over 495 settled frames | **0** — see §4 |
| Closest pair, 18 settled stops around the coop | **54 px**, markers 26 px wide |
| Stops with two or more markers | **18 of 18** |
| Hidden markers that are still clickable | **0** |
| Interior fittings reachable from outside | **none** |
| Restoration after a drag away and a reset | **exact** |

**Markers come back 1,055–1,072 ms after releasing a brisk 120 px drag.** Of
that, 180 ms is the deliberate settle delay; the rest is OrbitControls'
damping, during which the coop is visibly still turning — so the markers are
right to stay away, but a second is longer than it sounds and it is recorded
here rather than rounded off.

---

## 2. First-person stress

| attempt | result |
| --- | --- |
| Six extreme look sweeps, up to 6,000 px | eye unchanged: `0.458, 2.020, 0.752` |
| Pitch after them | 71.1°, inside the ±72° limit; no roll at any point |
| Eight zoom sweeps to both stops | field of view 70°, inside 48–78; eye unchanged |
| Changing the equipment pack from inside | eye unchanged, tour still running, markers updated |
| **Switching running gear from inside** | eye moved **0.170 m** down — exactly the wheel lift — and stayed in the same place in plan |
| Twenty mode changes in a row | still inside, still at the measured standing place |
| Walking out through the open door | `glide-out`, and the test hooks go with the tour |
| Hard touch drag on a phone | eye unchanged; touch targets 46 px |

The running-gear case is the one worth naming: the floor moves when the coop
comes off its wheels, and the camera follows it rather than hanging in the
air at the old height.

### Can it see through a solid surface?

A colour metric alone cannot answer this — a shadowed trim is the same
neutral grey as the backdrop — so the same measurement is taken on a view
that genuinely does look outside, and the claim is comparative:

| looking at | reads as outdoor |
| --- | --- |
| the ceiling | **0.4 %** |
| a blank wall | **1.7 %** |
| the floor | **7.7 %** — the galvanised droppings grid is neutral grey |
| **through the open door** | **31.7 %** |

The open door reads four times the worst solid direction. The shell is
solid; the floor's figure is the metric's limit, not a hole.

---

## 3. Regression

| | result |
| --- | --- |
| Vitest | **89 passed** |
| Reachable configurations | **192**, 128 distinct part sets |
| Geometry audit | 456 co-visible pairs, 6 leaves, **0 unexpected intersections** |
| Geometry since `b32782b` | `parts.py`, `detail.py`, `materials.py`, `textures.py`, `export.py` and the kit **byte-identical** |
| Harnesses | **11, all clean**, 0 console errors, 0 failed requests |
| Production build | clean, 1,287.95 kB / 365.41 kB gzipped |

Packs, running gear, options, animations, the manifest, pricing, both
languages and share links are all exercised by those harnesses, which were
run unchanged except where this programme's own renaming required it.

---

## 4. One defect found, and fixed

**Markers flickered in a scene nobody was touching.** Six visibility changes
over 495 settled frames. The cause: the test for "is this marker inside the
area the interface leaves free" runs every frame, and OrbitControls' damping
leaves the camera drifting by fractions of a pixel for seconds after a drag.
A marker sitting on the margin flipped in and out with it.

Fixed with hysteresis — a marker has to come 8 px further inside than it went
out before it is offered again. 0 changes over 495 frames afterwards, and the
"restore after a round trip" check, which had been returning one extra marker
each time, now returns the same set exactly.

---

## 5. Five faults in this QA's own instruments

Recorded because an audit that hides its own mistakes is worth nothing, and
four of these would have been reported as findings against the application.

**The overlap check passed vacuously.** It reported *"no two markers ever
overlap: Infinity px apart, markers 0 px wide"* — there had never been two
markers at the same time in any of its fourteen stops, because it ran from
wherever six rounds of violent dragging had left the camera. It now starts
from a reloaded page and asserts that it had something to measure.

**The floor and the ceiling were the wrong way round. Again.** Dragging up
pulls the room up, so the view goes down. The previous phase fixed exactly
this naming and the new harness reintroduced it, filing a picture of the
ceiling as `05-first-person-floor`.

**The "can it see outside" metric counted shadowed interior trim as sky**,
scored 4.5 % on a picture of the ceiling and called the roof leaky. It now
carries a control (§2).

**A fixed 900 ms wait caught the markers mid-fade** and reported that
eighteen stops in a row had none. The harness waits for the layer now, which
is also how the 1,055 ms figure in §1 came to be measured at all.

**A theory was asserted and the data disagreed.** The large door's open leaf
was blamed for refusing the glide; from the default framing it glides
perfectly well. The approach was blocked by where the camera happened to be,
not by which door was fitted. The check now records the branch rather than
predicting it.

---

## 6. Remaining limitations

**In the product**

- **BE-R01** — the predator skirt sits 60 mm below ground on skids, in 48
  configurations. Pre-existing, confirmed again by this audit's geometry run.
  It gates the outdoor showroom.
- **PR-024** — the water tank follows an untitled CAD drawing where four
  photographs, three of them official spec cards, show something else. It is
  now the most visible object in the room the customer stands in.
- **PR-048** — the roof reads at 1.58 of the lit wall in the browser where
  Blender has 0.50. Three causes ruled out, none found.

**In the experience**

- Markers take about a second to return after a brisk drag (§1).
- The interior tour's panel takes roughly a third of a 390 px phone screen.
- The cutaway is a single framed view, not a mode with its own angles.
- The interior lamp blows out about 1 % of the frame directly beneath it.

**In the build**

- One 1,288 kB chunk, no code splitting (BF-R01), and the 954 kB Draco
  encoder is still published and never loaded.
- No linter is configured in this project. Pre-existing.

**Not done**

- **No deployment.** `vercel whoami` reports *Logged out*, and `vercel login`
  is an interactive browser flow that cannot be completed from here. A
  preview URL is also public to anyone holding the link, so it needs saying
  so in as many words. The enhancement is **not** marked complete.

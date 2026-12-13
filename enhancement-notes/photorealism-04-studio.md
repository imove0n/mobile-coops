# Photorealism Phase 04 — studio lighting and camera

**Branch** `photorealism/product-accuracy` · **baseline** `683fd41` ·
`main` untouched at `47c374b`.

---

## 1. A new scene, because the old one is evidence

`blender/studio.py` and `blender/render_studio.py` are new, and
`render_views.studio()` is not changed by a line.

That is not caution for its own sake. `render_views` carries **evidence**
lighting: identical for every run, so that a difference between two render
sets is a difference in the model and nothing else. It is the whole basis on
which Phases 01, 02 and 03 compared a before against an after. Re-lighting it
now would make every one of those comparisons unreproducible after the fact.

## 2. What a studio is, physically

Three lights and a room, at the sizes a real studio would use for a 2.4 m
product:

| | size | energy | where |
| --- | --- | --- | --- |
| key | 4 × 3 m | 5800 W | front-left, 58° up |
| fill | 6 × 4 m | 540 W | front-right, low |
| rim | 3 × 0.7 m | 1100 W | behind, high |

and a **cyclorama** — a seamless sweep from floor to back wall, 34 m wide,
with a 5 m fillet. The fillet is what removes the horizon line: without it
the coop stands in front of a visible corner and the picture reads as a
room; with it there is nowhere for the eye to find the join.

**The fill is a sixth of the key, not a quarter.** A quarter was the first
setting and it erased the shadow the key had just made — measured contrast
2.57 against the photograph's 3.85. The fill's job is to keep the shaded
wall readable, not to remove the modelling.

**The world is still a gradient**, even though it is neutral. A uniform grey
world gives metal nothing to reflect: every galvanised surface mirrors the
same value from every angle, roughness stops changing anything, and the
chassis reads as painted aluminium whatever its values say. That was measured
in the enhancement work and it has not stopped being true because the
background is now grey.

## 3. Calibrated, not judged

The exposure is not a taste question when the manufacturer has photographed
the same product. `qa/photorealism/tools/calibrate.py` samples the lit door
wall and the shaded side wall in the render and compares them with the same
patches in `26-Q0040-SP-01-hauptbild.jpg`, which has a clipped pure-white
backdrop and is therefore neutrally balanced.

| | render | photograph | ratio |
| --- | --- | --- | --- |
| lit wall | 0.1714 **0.2195** 0.1500 | 0.1248 **0.2159** 0.1470 | 1.37 / **1.02** / 1.02 |
| shaded wall | 0.0423 **0.0545** 0.0382 | 0.0331 **0.0561** 0.0409 | 1.28 / **0.97** / 0.93 |
| lit : shade | **4.03** | **3.85** | 1.05 |

**Green and blue land within a few per cent and the contrast within 5%. Red
runs about 1.3× the hero photograph's, and that is reported rather than
chased** — the three reference photographs disagree with each other about
R/G by far more than that (0.58 studio, 0.66 sunlit, 0.83 overcast), and this
render's 0.78 sits inside their spread. Tuning red to one of them would be
fitting noise.

This closes **PR-030**.

## 4. AgX, chosen by measurement

| transform, same lights and exposure | lit green, G | lit : shade |
| --- | --- | --- |
| **AgX — Base Contrast** | **0.2159** | 4.08 |
| Filmic | 0.2582 | 3.30 |
| AgX — Punchy | 0.1221 | 5.28 |
| **the photograph** | **0.2159** | **3.85** |

AgX lands the green exactly and holds the contrast. Filmic — the project's
default until now — is 20% hot and flattens it, and it does something worse
on the galvanising: the trim is the brightest thing in frame by a wide
margin, and Filmic desaturates and compresses it on the way up, so the
spangle that was the whole of Phase 02 stops reading at exactly the exposures
product photography uses. Punchy crushes the shaded wall, because a punchy
look on a product that is already dark olive has nowhere to go.

All three are rendered and kept under `qa/photorealism/studio/`.

## 5. Three things that went wrong, and what they taught

**The sweep was warm grey first**, which is the conventional choice. Measured,
it bounced warm light back onto the walls and pushed the green's red up by 2%
and its blue down by 4% — on a product whose colour is the thing being
judged. A background that changes the answer is not a background. It is now a
fraction cooler than neutral.

**The cutaway showed a blank white lid.** Hiding `roof` does not open this
coop: the shell carries its own white ceiling, because the panels really do.
The first fix was a boolean, and it produced a green box twice the height of
the coop — `shell` is forty-odd pieces joined into one mesh, and an EXACT
solver has no defensible answer on geometry like that. The second had 5 mm of
clearance and took the white lining off the top of every wall, so the cutaway
looked into a green box, which is exactly what the inside of this coop is
not. The third deletes the ceiling faces directly with 30 mm of clearance,
in the render scene only.

**The sweep showed its own edge** as a dark wedge in the corner of the 70 mm
fully-equipped frame — the widest shot in the set, and the one that has to
hold a drawbar reaching 2.79 m past the body. A sweep you can see the end of
is a wall. It is 34 m across now.

## 6. Deliverables

Thirteen reference renders at 1400 × 1050, 128 samples:
three-quarter, opposite three-quarter, front, rear, left, right, roof,
chassis, wheel, door, window, interior cutaway, fully equipped.

Thirteen **side-by-side composites** in `qa/photorealism/comparisons/`,
each the same camera under the old evidence rig and the new studio, built by
`tools/side_by_side.py`. A pair of files in a folder is a comparison only if
somebody opens both at once; one file is a comparison you can put in a report.

**Lenses are 85–110 mm for every exterior.** Industrial product photography
is shot from a distance: a short lens puts convergence into the corner posts
and makes a 2.4 m box look like a shed seen from the garden. Two exceptions,
both forced — the cutaway is inside a 2.3 m room, and the fully-equipped shot
has a 4.2 m subject.

**No camera preset was changed.** Not a line of `render_views.VIEWS`, and
nothing in the app's `DIR`/`MARGIN` framing, which was already verified
against the deployed drawbar in the enhancement programme's Phase 04.

**No ambient-occlusion term, baked or otherwise.** The brief warns against
artificial AO and it is right: what reads as contact here is a 4 × 3 m key at
a real distance and a fill at a sixth of it, path-traced. Nothing is baked,
so there is nothing for a real-time effect to double.

## 7. Still open

- **The browser.** The brief defers it explicitly: "Calibrate the browser
  appearance separately during the next phase." Nothing in the app changed
  this phase, and three.js will not reproduce these numbers from the same
  settings — it rasterises against an environment map where Cycles path-traces.
- **PR-032**, zoom-to-component for capture, is a renderer feature and
  belongs with that calibration.
- **PR-024**, the water tank: four photographs against one untitled drawing,
  still following the drawing, still BioGreen's call.
- **BE-R01**, the predator skirt 60 mm below ground on skids. Untouched —
  and now more visible than ever, because the studio floor is a real surface
  the coop sits on rather than a green plane.

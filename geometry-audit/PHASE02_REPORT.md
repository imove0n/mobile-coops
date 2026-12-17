# Phase 02 — interior geometry and mechanical assembly

**Branch** `geometry/forensic-polish` · The nest inspected properly for the
first time, two reported defects explained, one attempted fix measured and
**reverted**, and four new entries in the register.

**No interior screenshot arrived with the brief**, as with Phase 00. The
reported areas were taken from its words and from the instruments.

---

## 1. The nest, finally looked at

Phase 00 admitted it could not inspect the nest: three attempts at automatic
framing put the camera outside the coop, in a corner, and against an unlit
slab. The answer was to take the shell away rather than fight it.
`blender/render_assemblies.py` renders each assembly **alone** — front, side,
rear, top, close — where nothing can hide behind anything, and then installed
from the standing position the application actually uses. 28 renders.

And the reference turned up what Phase 00 could not find for the hatch:
**`30-Q0040-SP-05-nestaustrieb.jpg`**, Hühnerbaron's own Starter Pack card,
captioned *Manueller Nestaustrieb*. A clear photograph of this nest in a
Q0040 interior.

### What the model gets right

Four legs. Dark film-faced ply carcass. A two-pitch lid in galvanised sheet
with a step between the leaves. Red vinyl shutters in two halves with a
finger gap. A green slitted fringe behind them. Two timber approach battens,
stepped. A galvanised rail under the carcass. All of it matches.

### Two things it does not, and neither was corrected

**G-011 — the carcass stands too high.** In the photograph the legs are
roughly half the height of the carcass they carry. In the model they are
half again as tall as it: 1.00 m of leg under 0.64 m of box, which is why
the assembly reads as a box on stilts. **Not corrected** — the tray height
is set by the egg hatch the eggs roll to, and three earlier phases
researched that relationship. Lowering the carcass moves it.

**G-012 — the lever is at the wrong end.** `nest_lever` spans 1.353 to 1.840
in a nest that runs 0.25 to 1.891: the top third. The photograph puts the
Nestaustrieb lever low down, below the nest floor, on a bracket with a
visible pivot and a black rubber grip. **Not corrected** — it is a mechanism
with its own part and its own hotspot, and moving it changes what the
configurator points at.

Both are stated as questions with the photograph cited, because the
proportion was read off an image by eye rather than measured.

---

## 2. Two reported problems that are not defects

**The nest lid, G-002.** Phase 00 ranked it a defect on two numbers: the
hinge axis 8.02 mm clear of the lid, and a constant 2.47 mm gap. Looked at
rather than ranked: the hinge bar that carries the lid is **16 mm thick**
and the published pivot sits on its centre line, so 8.02 mm is the bar's own
half-section — exactly where a hinge pin belongs. The 2.47 mm is the
clearance between the lid and that barrel, and a lid that touched its barrel
would bind. Reclassified **INTENTIONAL_CONNECTION**.

The shape of the series is the tell, and Phase 00 had it in hand without
reading it: a defect **grows** with the angle, as the pop hole's did. This
one is identical at every pose including shut. That is what clearance looks
like.

**The black band under the red shutters, G-013.** A ray cast through the
nest front at 20 mm steps finds `drinker_red` — base colour
(0.40, 0.03, 0.022) — continuously from 1.045 to 1.345 above the floor, with
nothing in front of it. A red that dark loses what little green and blue it
has as soon as the light does, and the isolated render lights the nest from
above with the lid overhanging. **Lighting, not geometry.** Recorded so it is
not filed again.

---

## 3. The window: diagnosed, attempted, measured, reverted

This is the phase's main finding and it ends in a revert.

### The diagnosis

`blender/materials.py` carried the note: *"Shipped pale and glossy rather
than genuinely transmissive ... From outside, which is where it is seen,
this is how it reads."* The application went further and multiplied the
sash's colour by **0.15** so it would land on the photograph from outside.

Both were defensible while outside was the only place it was seen. **The
first-person tour ended that.** A customer now stands in the room and looks
at a panel rendered at 6 % of its own colour. `i-fp-window.png` shows it:
half the window is a window, half is a blank panel.

The photorealism audit had already docked the window three points for
exactly this — *"the sash is opaque where the product is translucent
polycarbonate"*. This is that debt.

### The attempt

Made transmissive in both renderers: `glass(window_poly, alpha 0.55)` in
Blender, `transparent / opacity 0.55 / DoubleSide` in the application.

**In Cycles it is exactly right** — `i-fp-window-attempt-transparent.png` is
a corrugated translucent sheet with its flutes reading, bright, unmistakably
a window.

**In the browser the exterior went five times too bright.**

| | sash / lit wall |
| --- | --- |
| Before | 0.46 |
| Transparent, opacity 0.55 | **1.65** |
| Transparent, opacity 0.14 | **1.67** |
| Blender target | 0.30 |

Dropping the opacity by four did **nothing**, which is the whole answer:
what is behind the sash from a three-quarter view is not the dark interior.
It is the **sky, seen straight through the window on the far wall**. Alpha
blending in a rasteriser hands you whatever was drawn behind, and that is
the sky. Cycles does not have the problem because it traces the light and
the interior really is dark.

### The revert

The kit is **byte-identical to Phase 01 again** — 375,540 B, verified by
`git diff` returning nothing. Nothing was shipped.

**The real fix is translucency, not transparency.** The sheet scatters: it
transmits light without transmitting an image, which is why the photograph
shows it dark from outside and it is bright from within.
`MeshPhysicalMaterial.transmission` does that, and costs a render target per
frame for one 0.4 × 0.44 m pane. **That is a performance decision rather
than a modelling one**, so it is written up and left for approval.
G-010 is **BLOCKED**, not fixed.

---

## 4. An instrument that moved under us

**G-014.** The sash reads 0.46 of the lit wall today where photorealism
Phase 06 recorded 0.33, with `roof/lit` unchanged at 1.58. The calibration
patches are fixed fractions of the canvas and the camera frames to the
coop's bounds — and Phase 01 added a hinge plate, knuckle and strap that
stand proud of the back wall, growing those bounds.

This phase did not isolate it. It is recorded because an instrument whose
reading moves when the model grows a bracket is one to be careful with.

---

## 5. Regression

| | |
| --- | --- |
| Vitest | **89 passed** |
| `coop_kit.glb` | **375,540 B — byte-identical to Phase 01** |
| `check_attachment.py` | pop hole 1.73 mm, doors 1.06, hatch 0.20, lid 2.47 — all unchanged |
| Harnesses | `shot_interior`, `shot_walkthrough` 48/0, `shot_transitions` 37/0 |
| Console errors | 0 |

Nothing in `parts.py` changed in this phase. The only files touched are the
two material modules, and both were returned to where they started.

---

## 6. One mistake of this phase's own

The first draft of the new render script was written **over**
`blender/render_interior.py`, which is photorealism Phase 03's and does a
different job. `AGENTS.md` forbids exactly that, and the only reason it was
caught is that `git status` listed a file as modified that should have been
new. It was restored from git and the new work is
`blender/render_assemblies.py`.

## 7. What this phase did not do

- **G-011 and G-012** — the nest's proportion and its lever, both stated
  with the photograph and both needing approval before anything moves.
- **G-010** — blocked on a performance decision.
- **Steps 3, 4, 5** of the brief — the perch ladder, the feeder and the
  water system were rendered in isolation and installed, and nothing in
  them measured as a defect: every intra-part overlap in those assemblies is
  classified joinery in the register. They are inspected, not corrected,
  because there was nothing found to correct.
- **G-006** — 45 coplanar candidates, still narrowed rather than explained.
- **G-009** — 211 intra-part groups still unreviewed.

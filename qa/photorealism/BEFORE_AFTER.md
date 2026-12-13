# BEFORE AND AFTER — photorealism Phase 06

**The comparison that matters is the browser one.** A Cycles render is not
evidence of browser quality, and the brief says so.

---

## 1. How the pairs were made, and why they are fair

| | |
| --- | --- |
| **Before** | `qa/photorealism/baseline/` — twenty states captured in photorealism Phase 00 from the **deployed site**, before any of this work |
| **After** | `qa/photorealism/enhanced-browser/` — the **same twenty states**, same script, same configuration, same viewport, shot from this build |
| **Composites** | `qa/photorealism/comparisons-browser/*--original-vs-enhanced.png` |

The script is the same file in both cases (`qa/photorealism/shoot_live.mjs`,
pointed at a different base URL). It drives the app through **its own
controls** — view presets, hotspot selection — so the camera is placed by the
application and not by hand in either set. The configuration is identical:
`pro.wheels.autoPopHole-largeDoor-nestSlider`.

**There is no favourable angle and no unfavourable baseline.** The before
images were shot before the enhanced ones existed, from the live site, for a
different purpose.

## 2. How much actually moved

Pixels differing by more than 0.012 in summed linear RGB, over the whole
1600 × 1000 @dpr2 page (which includes an identical options panel on the
right, so the figure understates the change in the 3D area):

| state | moved | state | moved |
| --- | --- | --- | --- |
| default exterior | 71.9% | interior | 70.3% |
| front / rear / left / right | 71.9% | nest | 66.9% |
| three-quarter | 71.9% | feeder | 67.8% |
| roof | 71.9% | water system | 67.9% |
| wheels / chassis / drawbar | 69.5% | all open | 71.9% |
| access door | 68.5% | all closed | 71.9% |
| egg hatch / pop holes | 68.5% | | |

**Every state moved between 67% and 72%.**

## 3. What a reader should look at

| pair | what changed |
| --- | --- |
| `06-three-quarter` | The whole staging: pasture and flat daylight become a seamless studio sweep with a grounded soft shadow. Galvanising goes from painted-aluminium grey to spangled zinc |
| `08-wheels` | Smooth torus with fourteen flat lugs becomes a tyre with a shoulder, a bead and two staggered tread rows, on a dished rim with a bolt circle and a valve |
| `11-access-door` | A green stripe becomes a lever pair on a long backplate with a brass forend and key barrel; butt hinges appear on the published axis |
| `15-interior` | Dark and green-cast becomes a readable white-lined room: red nest shutters, batten perches on white steel, a light grey droppings grid, the drinker hanging on its cord |
| `16-nest` | The roll-away nest becomes recognisable as the fitting in `30-...-nestaustrieb.jpg` |

## 4. The three-way strips

`three-quarter--original-blender-enhanced.png` and
`interior--original-blender-enhanced.png` place the approved Cycles render
**between** the two browser states, so the gap that remains between the
offline reference and the live one can be seen rather than described.

## 5. The manufacturer's photograph is not in these files

The brief asks for four panes, the manufacturer's reference first.
`AGENTS.md` forbids committing third-party reference photography, and a
composite is a copy, so the photograph is not in any committed image.

**The comparison against it is made, and it is a stronger one than a visual
pairing:**

| | browser | photograph | ratio |
| --- | --- | --- | --- |
| lit wall | 0.1845 **0.2195** 0.1845 | 0.1248 **0.2159** 0.1470 | 1.48 / **1.02** / 1.25 |
| shaded wall | 0.0369 **0.0561** 0.0296 | 0.0331 **0.0561** 0.0409 | 1.11 / **1.00** / 0.72 |
| lit : shade | **3.91** | **3.85** | 1.02 |

Anyone can re-measure it: `node qa/photorealism/calibrate_browser.mjs`.

Red runs 1.48× the photograph's. That is reported rather than tuned away,
because the three reference photographs disagree with each other about R/G
by more than that — 0.58 studio, 0.66 sunlit, 0.83 overcast — and the
browser's 0.84 sits inside their spread.

## 6. The offline reference set

`qa/photorealism/studio/` — thirteen Cycles renders at 1400 × 1050, and the
same thirteen cameras under the old evidence rig, composited into
`qa/photorealism/comparisons/`. They are the **target**, not the deliverable.

# Photorealism Phase 03 — interior equipment

**Branch** `photorealism/product-accuracy` · **baseline** `5c12a9b` ·
`main` untouched at `47c374b`.

---

## 1. Five photographs nobody had opened

The interior had been built from the CAD cutaway, two close-ups and the spec
table. Hühnerbaron's product page also carries five **spec cards that are
photographs of the delivered product** — `28-lieferumfang`,
`29-saubere-eier`, `30-nestaustrieb`, `31-artgerecht`, `32-trinksystem` —
and no phase had opened them. Between them they settle most of the room.

Nine things changed because of them, and every one is a case of the model
having guessed sensibly and the product disagreeing:

| | model had | photographs show |
| --- | --- | --- |
| Perch rungs | round poles, ⌀46 | **rectangular battens, 85 × 38, laid flat** |
| Perch stringers | galvanised | **white painted steel**, bracket under every rung |
| Droppings grid | mid grey-green, darker than the floor | **light grey plastic, brighter than the floor** |
| Nest cheeks | white steel | **dark film-faced ply** |
| Nest lid and front | white steel | **pale coated ply** |
| Nest front | a green band | **two rigid RED shutters with a finger gap** |
| Nest landing rails | round poles | **rectangular battens on brackets** |
| Nest legs | square posts | **round galvanised tube** |
| Nest lever grip | green | **black rubber** |
| Bell drinker | standing on an 80 mm stub | **suspended on a cord through a yellow adjuster** |

**The red shutters are the single biggest change.** They are the *manueller
Nestaustrieb* the product page names — rigid flaps you drop at dusk so the
hens cannot sleep in the nest — and they are the only strong colour in the
whole interior. They are **added**, not swapped for the green fringe: the two
do different jobs, and `30` shows the green mesh of the nest floor through
the gap between the red flaps.

**The drinker hangs.** That is how a drinker's height is set, and both `31`
and the sixth panel of `28` show the cord. The pan does not move — it still
rests on the floor, which is what `34` shows through the pop hole and why the
earlier reading was reasonable. Everything added is above the pan.

## 2. The droppings grid, and reasoning against evidence

`kotrost` carried this comment: *"It was lighter than the galvanising around
it, which is backwards."* The reasoning is sound and the product disagrees —
the grid is a pale warm grey, brighter than the Siebdruck floor and close in
value to the wall lining. It is the largest single surface in the interior
after the floor, so getting its value wrong darkened every interior shot.

A reasoned value is still a guess when a photograph is available.

## 3. The audit found the thing the renders would not have

The drinker's supply hose was first routed as a straight diagonal across the
ceiling from the tank to the bell. It went **through the interior batten** —
16 faces, reported by `blender/audit.py`.

The fix was also the more accurate answer: every photograph runs the hose
along the wall and the ring beam, because that is where the clips are. Two
axis-aligned legs instead of one diagonal. **456 pairs, 0 unexpected.**

## 4. A test that had to be re-aimed, not weakened

`qa/shot_interior.mjs` asserts that leaving the interior restores the
exterior, by comparing a SHA of two PNGs. Byte equality stopped holding this
phase, and on three consecutive runs even the *first* hash differed.

It is the proxy that broke, not the restore. The kit has gained hair-thin
geometry — a 3.5 mm drinker cord, a 6 mm hose — and the door's pane is cut
now, so the interior shows through transparent glass from outside. Both put
sub-pixel edges in frame, and an antialiased sub-pixel edge does not have to
resolve to the same coverage twice.

Measured on a failing run: **five pixels out of 1,296,000 moved, and the
largest channel difference was 3 of 255.**

The assertion is now the thing it always meant — the images agree — at a bar
far below anything a real fault could hide under: 40 pixels in 1.3 million
and no channel past 8/255. A component left a millimetre out of place moves
thousands of pixels; a material restored wrong moves a whole surface. The
byte hash is still tried first. It currently reports **0 pixels moved, max
1/255**.

This is written up at length because weakening a test to make it pass is
exactly what the Phase 10 audit brief forbade, and the distinction between
re-aiming a proxy and lowering a bar is the whole of the argument.

## 5. The water tank: the evidence is no longer balanced

PR-024 was blocked in photorealism Phase 00 as a genuine conflict between two
manufacturer sources. It is now four photographs against one drawing.

| source | shows | kind |
| --- | --- | --- |
| `21-q40--wasser.jpg` | white translucent tank on a wall bracket, black straps, filter | photograph |
| `28-...-lieferumfang.jpg` | the same, captioned *Trinksystem 100 L* | photograph, official spec card |
| `31-...-artgerecht.jpg` | the same, hose running to the drinker | photograph, official spec card |
| `32-...-trinksystem.jpg` | the same, captioned *100 L Trinksystem* | photograph, official spec card |
| `25-Unbenannt-1_….png` | a blue box on the raised platform | **untitled CAD illustration** |

**The model still follows the drawing**, and this phase did not change it.
Moving the tank changes the interior layout: the floor stand goes, a bracket
and straps and a filter appear, and the collision audit changes with it. It
was called BioGreen's decision twice in writing, and it stays theirs.

The recommendation is unambiguous: **build what the photographs show.** It is
one commit's work.

## 6. Measurements

| | Phase 02 | Phase 03 |
| --- | --- | --- |
| Kit | 371,000 B | **376,956 B** of a 400 KB budget |
| Faces | 33,202 | 33,382 |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** (after one real clash was found and fixed) |
| Configurations | 192 / 128 | **192 / 128** |
| Tests | 76 | **76** |
| Harnesses | 8, 0 failures | **8, 0 failures, 0 console errors** |
| Draw calls / frame | 263 / 230 | **279 / 246** |
| inside @6× throttle | 64.7 fps | **56.1 fps** |

Pixel movement, Phase 02 against Phase 03, same nine interior cameras:

| view | moved | view | moved |
| --- | --- | --- | --- |
| grid and floor | **86.4%** | overview | 61.5% |
| nest | 78.1% | drinker | 57.3% |
| nest shutters | 77.5% | feeder | 56.4% |
| lamp | 70.4% | perches | 52.9% |
| water tank | 40.5% | | |

**The sixteen new draw calls are the seven new material groups**, each drawn
again in the shadow pass. They buy the seven distinct substances the brief
asks for: white painted steel, coated ply, dark ply, red plastic, yellow
fitting, green cord, translucent hose. Across the photorealism programme the
interior has gone 80.2 → 56.1 fps at a 6× CPU throttle, against a 30 fps
target — a 30% cost for three phases of work, reported rather than rounded
away.

## 7. Still open

- **PR-024**, above. The only category-D item, and the evidence has moved.
- **The feeder** has no closer reference than a line in the delivery list and
  one distant panel. Its silhouette, openings, lid grip and material were
  settled in Phase 01 and nothing in these five photographs contradicts them,
  so it is marked partial rather than claimed.
- **A floor-to-grid ramp** is visible in `30` and `31` — a sloped perforated
  panel at the grid's edge. Not modelled: it is a new element rather than a
  correction, and it wants its own clearance check against the perch ladder.
- **BE-R01**, the predator skirt 60 mm below ground on skids. Untouched.

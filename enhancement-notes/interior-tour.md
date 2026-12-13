# Standing inside the coop

**Branch** `experience/hotspot-system` ·
**Evidence** [qa/walkthrough/](../qa/walkthrough/) — 18 browser frames, a
recording, six Cycles references ·
**Generated** [configurator/src/scene/viewpoints.ts](../configurator/src/scene/viewpoints.ts)
from [blender/viewpoints.py](../blender/viewpoints.py)

---

## 1. The measurement that decided the phase

The brief says not to hardcode a camera position without inspecting the
geometry. So the geometry was asked.

Every triangle of every solid thing inside the coop is projected into a 20 mm
plan grid, counting only the triangles whose height range overlaps the column
a standing body sweeps — 0.05 m to 1.60 m above the floor. A distance
transform then gives, for each free cell, the radius of the largest vertical
cylinder that fits there.

At a body radius of 0.25 m — a 50 cm shoulder width — that leaves:

| body radius | standing room | islands |
| --- | --- | --- |
| 0.30 m | 0.02 m² | 1 |
| **0.25 m** | **0.07 m²** | **1** |
| 0.22 m | 0.13 m² | 1 |
| 0.20 m | 0.16 m² | 2 (the second is 0.00 m²) |
| 0.18 m | 0.23 m² | 3 (the others are 0.01 and 0.00 m²) |

**There is one place to stand in a Q0040**, at kit (0.458, 0.752), the patch
just inside the door, and it is the same place at every body radius from 0.18
to 0.30 m. That is what a 2.40 × 2.30 m coop comes to once it has a nesting
block, a droppings grid under a perch ladder, a feeder and a 100 l tank in it.

**You can stand up in it.** The manufacturer states the clear height exactly —
2.10 m at the front, 1.72 m at the back — and `parts.py` has carried a comment
since the model was built saying that clear height wins over the outside
dimensions precisely because it decides whether you can stand up. At the
viewpoint the headroom is **2.03 m**, so the eye sits at **1.60 m** with room
over it. Nothing was raised to make the camera fit; where the roof is lower,
the eye would drop with it.

The brief suggests two or three viewpoints. The geometry permits one, so the
tour offers one position and four **headings** — nest, perches, feeder, water
— taken from the measured centres of those parts rather than from taste.

### The first method was wrong, and said so loudly

The first version cast horizontal rays at four heights instead of testing the
whole column. It reported the best standing position in the coop to be
(-0.412, 0.278) with 0.59 m of clearance — **on top of the droppings grid,
inside the perch ladder**. The lowest sample height grazed the grid's top
surface and the rays at head height passed between the rungs. A sparse test of
a column is not a test of a column.

---

## 2. Three modes, and only one at a time

| | German | What it is |
| --- | --- | --- |
| Exterior | *Außenansicht* | The four camera presets. Unchanged. |
| Cutaway | *Schnitt* | Roof off, walls ghosted, seen from outside. Unchanged — `cutaway()` and its tests were not touched. |
| Interior tour | *Innenrundgang* | The camera inside the whole shell. New. |

"Innen" became "Schnitt" because there are now two insides, and that is the one
you look *into* rather than the one you stand *in*.

The cutaway stands down while the tour runs — `view === 'inside' && !walk` —
rather than the two fighting over the same walls. Switching never touches the
configuration; `walk` is view state in the store like `presenting`, so it does
not reach the share link.

**Leaving puts the customer back exactly where they were.** The camera's
position, orientation, field of view and the orbit target are saved on the way
in and restored on the way out, not re-framed to a preset — measured at 0 % of
the frame changed across a round trip, and 0 % after three of them.

---

## 3. The camera cannot leave, because nothing moves it

The brief prefers a fixed standing position to an unreliable walking system,
and the measurement above is why that is not a compromise: the floor a body
fits on is 0.07 m² in one patch. A walking simulator over that is a collision
system nobody can test and a customer who ends up outside through a wall.

So the camera stands at the measured point and only turns:

- **Look**: drag, mouse or touch. A pixel of drag turns the view by the angle
  that pixel subtends, so the room moves with the finger at any field of view.
  Drag right and the room goes right — the same way round as the orbit outside.
- **Vertical**: clamped to ±72°. Far enough to see the floor and the ceiling,
  never far enough to flip, and no roll at any point.
- **Zoom**: field of view only, 48–78°, so it cannot move the camera through
  anything. The camera does not dolly.
- **Pointer lock**: not used, as the brief asks.
- **Exterior orbit**: `enabled={false}` while inside, so the two control
  schemes can never both be live.

The near plane is left at the scene's 0.1 m. The nearest thing to the eye is
the feeder at 0.29 m, so shortening it would buy nothing and cost depth
precision.

**Checked, not argued.** The one test hook in the application publishes the
eye's world position on the canvas while the tour is running. The harness
drags **32,000 px in eight directions** and runs the zoom to both stops, then
reads it back: `0.458, 2.020, 0.752` before and after, to the millimetre. It
reads the same again after a configuration change made from inside.

---

## 4. Lighting: the walls were not there as far as the light knew

Two of the scene's three lights do not cast shadows, so inside a closed box
they shine straight through 40 mm of sandwich panel. The environment map is
worse: image-based lighting answers "what sky is above this surface", and
nothing in that question involves the panel between the surface and the sky.

Inside, the fill and the rim are hidden, the hemisphere is dropped, and the
environment comes down from 1.0 to 0.20. That is the honest direction — less
light arriving through solid walls, not more. What is left is the **key**,
which does cast a shadow, so it comes in through the windows and the door.

Two presentation-only sources make the room readable, as the brief permits: a
soft ambient and a weak point light at the eye. Neither is a fitting and
neither is in the configuration.

**The interior batten is.** It was modelled in photorealism Phase 01 from
`21-q40--wasser.jpg`, rides on the same part as the exterior lamp, and arrives
with the Pro pack. A light goes at its measured position only when that part is
in the configuration — so a Starter coop is dimmer inside **because a Starter
coop has no lamp in it**:

| | ceiling | walls | floor | clipped |
| --- | --- | --- | --- | --- |
| Pro, with the lamp | 0.733 | 0.771 / 0.718 | 0.474 | 1.0 % |
| Starter, no lamp | 0.442 | 0.573 / 0.457 | 0.282 | 0 % |

Mean sRGB luminance of patches of the rendered frame. The 1 % of clipping with
the lamp is the pool directly under the batten, which is where a real lamp
blows out.

---

## 5. The markers, inside

The hotspot system from the previous phase carries over unchanged, and its
rules do the work: interior components only, nothing bolted to the outside,
occlusion against solid geometry, overlap resolved on settle, markers faded
while the view is being turned and back 180 ms after it stops.

One thing had to change. The motion probe used to watch the orbit target,
which has no meaning inside: the camera turns on the spot and the orbit target
never moves, so a view swinging right round would have registered as perfectly
still and the markers would never have got out of the way. The probe now seats
itself two metres in front of wherever the camera is looking and re-seats when
that point leaves the frame — a fixed world point in both modes, without
knowing which one it is in.

Selecting a fitting opens its panel and offers its mechanism where the manifest
has one. The nest lid was opened and shut from inside; the interior came back
to **0 %** of the frame changed.

---

## 6. Cost

| | exterior | cutaway | **tour** |
| --- | --- | --- | --- |
| Draw calls / frame | 287 | 304 | **277** |
| fps @ 6× CPU throttle, still | 137.5 | 65.5 | **148.7** |
| fps @ 6× CPU throttle, turning | — | — | **118.4** |

Fewer draw calls than either, because two of the directional lights and their
shadow passes are gone. The exterior and cutaway figures are unchanged from
the previous phase. JS bundle 1,273.74 → 1,280.05 kB, +0.49 %. No geometry,
no kit, no manifest: `coop_kit.glb` and `coop_kit.json` were never opened.

**Test hardware:** RTX 5070 via ANGLE/D3D11, headless Chrome, dpr 1. The raw
rate saturates at the 200 fps rAF cap, so every figure is at a 6× throttle.

---

## 7. Five things that went wrong

**The clearance test found a place to stand on top of the droppings grid.**
§1. Rewritten as a plan occupancy map over the whole column.

**Escape did three things at once.** There were three separate Escape
listeners, one per thing that can take over the screen, and all three fired.
It did not show until the tour arrived: pressing Escape to close a fitting's
panel while standing inside closed the panel *and* put the customer back
outside. One ordered handler now, innermost first.

**Two readings of "indoors" in one file.** The markers used `inside || walk`;
the rule that clears a selection the view no longer offers used `inside`
alone. So clicking the feeder from inside selected it and immediately
deselected it — the panel flickered, and the Escape meant for it fell through
to the tour. The same predicate is used in both places now.

**The brightness measurement was measuring the interface.** The first reading
said 24.7 % of the frame was blown, and the lights were cut on the strength of
it. The canvas is full-screen with the header, the configuration rail, the
tour panel and the open-controls painted over it, and most of those are white;
masking them put the real figure at 1 %. The lights stayed down, because the
screenshot that prompted the cut was blown as well — but the number that
justified it was worth nothing.

**The headings were clamped twice and wrong both times.** At −28° the "nest"
button filled the frame with the flank of its ply carcass. At −18° the
"feeder" button showed a window, because the feeder is half a metre away and
reaches no higher than your knee, so it fell out of the bottom of the frame
entirely. At −50° it is in shot. What is left — that some fittings fill the
frame because they are an arm's length away — is the room, not the heading.

**And one regression caught by the performance harness, not by the new one:**
the view bar has nine controls in it now, and nine did not fit on a 390 px
phone. "3D" was cut off one end and the presentation button the other, and the
page grew sideways around it. It scrolls now instead of spilling.

---

## 8. Not done, and why

- **No walking.** §3. The brief offers it as an option and prefers the fixed
  position; the geometry settles it.
- **One viewpoint, not two or three.** §1. The measurement is the argument.
- **Looking straight up shows a flat ceiling.** It is a plain panel lit evenly
  and the batten is off to one side at eye level, so there is nothing in frame
  to catch the light. True to the product, and dull.
- **The bell drinker still has no marker of its own**, because it is still
  modelled as part of the water tank. Unchanged since Phase 06, and unchanged
  for the same reason: it cannot have one without inventing a component.
- **PR-024 stands.** The blue tank on its platform is what the CAD cutaway
  shows and what you now stand next to. Four photographs say it is a white
  translucent tank on a wall bracket. Still BioGreen's decision, and now it is
  the single most visible thing in the room.

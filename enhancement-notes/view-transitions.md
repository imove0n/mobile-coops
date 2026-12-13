# Moving between the three ways of looking

**Branch** `experience/hotspot-system` ·
**Evidence** [qa/transitions/](../qa/transitions/) — 11 states, a seven-frame
glide, two reports

---

## 1. The selector

One control, three modes, each with its own mark:

| | German | What it is |
| --- | --- | --- |
| Exterior | *Außenansicht* | the coop, closed |
| Cutaway | *Schnittansicht* | the roof lifted off, seen from outside |
| Step inside | *Innenrundgang* | the camera in the room |

The camera presets sit under it and belong to the two modes that look at the
coop **from outside**; picking one from the cutaway closes the coop and goes
to that view, which is what it has always done. Inside they are gone: there
is no angle on a room you are standing in, there are headings, and those are
in the tour's own panel.

Every control takes keyboard focus and shows a brand-coloured ring when it
has it. The modes carry `aria-pressed`, are operable with Enter, and go
`disabled` while a move is running so two transitions cannot overlap.

---

## 2. Two kinds of move, and the geometry picks

**The brief allows the camera to fly in, but only if the path it would take
is physically valid, and forbids animating it through solid geometry.** Both
halves matter: a camera that slides through a wall tells the customer the
walls are not real, which is the one thing a product visualisation must never
say.

So the path is tested. [scene/path.ts](../configurator/src/scene/path.ts)
casts a bundle of five rays — one down the centre line and four offset by
0.18 m, because a camera is not a point and the doorway is 0.80 m wide —
along each leg of the route. If every ray reaches the far end, the move is a
**glide**. If any hits something solid first, it is a **cross-fade**, and the
camera changes behind the curtain.

The route is not a straight line. It is: wherever you are → a gate a stride
outside the door → a threshold just inside → the standing place. Both
waypoints sit on the **opening's** own centre line, measured off the door in
`parts.py`, so the camera crosses the wall square and the step sideways to
where a body fits happens in the room.

| | what happens |
| --- | --- |
| Door open, standing outside | **glide**, 828 ms measured |
| Door shut | fade — `fade-in:door_leaf_3` |
| From the cutaway | fade — the roof has to come back, and no continuous camera path can do that without it appearing in shot |
| Reduced motion | fade, shortened |

**You can only walk in through a door somebody has opened.** That falls out
of the test rather than being coded, and it is the detail that makes the
glide worth having.

### Checked, not asserted

"No camera movement through solid geometry" is checked in two parts. The
application publishes which branch it took and what the rays hit — the
curtain's `data-why`, the second and last test hook in the application — and
the harness samples where the eye actually went, every frame, and measures
its distance from the polyline that was tested.

**Furthest the camera strayed from the tested path: 0.001 m**, over 162
sampled positions. A path tested clear and then followed is a path through
nothing solid.

---

## 3. The curtain

Shell-coloured, not black: a product configurator that blinks to black reads
as a page load. 240 ms out, 110 ms hold, 360 ms in — 710 ms, inside the
brief's 600–1,000 — and 90 ms either side under reduced motion.

It covers **the 3D view and nothing else**. The header, the configuration
rail and the price have not moved, and fading those would say that they had.

---

## 4. The markers

They were already motion-aware. A transition is not motion, though: a
cross-fade changes the camera in a single frame behind a curtain, which reads
as one jump and then stillness — so the markers would have come back 180 ms
later, while the curtain was still lifting. `anchorStore.frozen` says plainly
*not now*, for the whole move, and the occlusion and overlap work does not run
behind the curtain either.

And a mode change **cuts** them rather than fading them. The hundred
milliseconds that are right for ordinary camera motion are a hundred
milliseconds of the old view's furniture over the new one. Measured: two of
them, every time, until it was changed.

---

## 5. Inside

- **"Drag to look around." / "Ziehen, um sich umzusehen."** — the brief's own
  words, replacing a longer line that also explained the zoom.
- **Reset view**, which puts the heading back to facing into the room and the
  field of view back to 70°. Measured: `24.1,-0.2,70.0` → `0.0,-8.0,70.0`.
- The four headings, unchanged.

---

## 6. Nothing about the order changes

Asserted rather than assumed: a full tour of the three modes, there and back,
leaves the share link byte-identical and the whole price rail — every pack,
every option, every *on request* — character-identical.

---

## 7. Cost

| | before | after |
| --- | --- | --- |
| Draw calls, exterior / cutaway / inside | 287 / 304 / 277 | **287 / 304 / 277** |
| iso @ 6× CPU throttle | 137.5 | **132.3** |
| cutaway @ 6× | 65.5 | 62.5 |
| inside, still / turning @ 6× | 148.7 / 118.4 | **154.7 / 112.9** |
| JS bundle | 1,280.05 kB | 1,287.95 kB (+0.62 %) |

The 4 % off the exterior frame rate is bought deliberately, and §8 says what
with.

---

## 8. Five things that went wrong

**The camera recorded the wrong starting point, so every exit thought it had
come from inside.** `useEffect` is passive: React may run it after the
browser has painted, and R3F's loop is a `requestAnimationFrame`, so a frame
was drawn with the tour already on and the effect not yet run. That frame
moved the camera to the standing place; the effect then dutifully recorded
where the camera was, which was where it had just been put. The path test ran
from the seat to the seat, found nothing in the way, and offered to glide the
camera a distance of zero. It is a `useLayoutEffect` now.

**A shadowed name moved the whole viewpoint into the doorway.** The generator
already had `cx` for the standing position's x; the new entry-point code
reused it for the door's centre line. `WALK.x` became 0.760 instead of 0.458
— silently, because the generated file still looked perfectly plausible and
the camera still ended up somewhere inside the coop.

**One long frame swallowed three quarters of the glide.** The first frame of
a mode change is long, and an unclamped delta let it advance the move by 0.6
of its duration in one step. The glide "took" 320 ms of its 850 ms budget and
looked like a jump. The delta is clamped at 50 ms.

**Entering cost a 500 ms stall, and the stall was the lights.** Mounting the
interior rig changed the light count, and three recompiles every material's
program when that happens. The interior lights are mounted all the time now
at zero intensity, and the first camera movement comes **32 ms** after the
click instead of 511. That is what the 4 % on the exterior frame rate bought:
every light that exists is evaluated in every fragment shader whether it
contributes anything or not. Folding the interior's ambient into its
hemisphere light — one constant term, not two — gave half of it back.

**And the way out used the waypoints in the way-in's order**, leaving the
seat for a point a stride *outside* the wall before coming back to the
threshold. That is a path through the wall, and the test duly reported it as
one.

---

## 9. Not done

- **The cutaway is still one framed view**, not a mode you can orbit presets
  within. `view` is a single enum where `'inside'` *is* the cutaway, so
  picking an angle leaves it. Decoupling the two is a change to the store,
  the resolver's call sites and five harnesses, and this phase is about the
  moves between modes.
- **The reduced-motion fade measured below the sampling resolution** — the
  curtain was already up at the first sampled frame. The configured values
  are 90 ms against 240 ms, and the brief permits an immediate change.
- **The tour panel appears while the curtain is still up**, a few hundred
  milliseconds before the room behind it. It is interface rather than view,
  and it is ready when the curtain lifts, but it is not a considered effect.

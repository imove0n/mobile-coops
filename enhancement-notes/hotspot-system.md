# Hotspots: the markers stop chasing the model

**Branch** `experience/hotspot-system`, from `b32782b` ·
**Evidence** [qa/hotspots/](../qa/hotspots/) — 15 before/after pairs, two reports ·
**Commit** `0e40f35`

The complaint was that the markers follow the coop during a fast rotation and
clutter the product. Both halves of that were true, and both were measurable
before anything was changed.

---

## 1. The audit, before the fix

The brief said to document the actual cause and not to guess. Three candidate
causes were checked against the shipped build rather than against memory.

### 1.1 A CSS transition on the element carrying the position — **confirmed**

The marker was a `<button>` with Tailwind's bare `transition` class. Read out
of the compiled stylesheet in `dist/`:

```
.transition{transition-property:color,background-color,border-color,
  outline-color,text-decoration-color,fill,stroke,…,opacity,box-shadow,
  transform,translate,scale,rotate,filter,…}
--default-transition-duration:.15s
```

`transform` is in that list. The frame loop wrote a new `translate3d` every
frame and the browser **eased towards it over 150 ms**. The marker was never
where the projection had put it.

Measured without instrumenting the application: `element.style.transform` is
the value that was written this frame; `getComputedStyle(element).transform`
is the matrix being drawn. The gap between them is the chase, in the units
the eye sees it in. Over four samples of one drag:

| | sample 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| **before** | 25.0 px | 88.4 px | 155.0 px | **264.5 px** |
| **after** | 0.0 px | 0.0 px | 0.0 px | 0.0 px |

### 1.2 A second requestAnimationFrame loop — **confirmed by construction**

The overlay drove itself with its own `requestAnimationFrame`. Two rAF loops
have no ordering guarantee between them, and the loop that matters runs in a
fixed place:

- drei's `OrbitControls` applies damping in `useFrame(…, -1)` —
  `node_modules/@react-three/drei/core/OrbitControls.js:29`
- three renders after every priority-0 callback

An overlay scheduled before R3F's loop reads `camera.matrixWorldInverse` from
the **previous** frame. That is one frame — about 16 ms at 60 fps, against the
150 ms above, so it is the smaller term. It is not separately measured, and
saying so is more useful than a number I would have had to construct.

### 1.3 Camera damping — **confirmed, and it is on by default**

`enableDamping = true` is drei's default (same file, line 11). So
`OrbitControls`' `end` event fires when the **pointer lifts**, not when the
**camera stops**. Measured: 60 ms after the pointer lifted, 7 markers were
still up and the coop was still turning under them. Nothing in this system is
allowed to depend on that event, which is what the brief asked for.

### 1.4 Ruled out

Delayed React state updates (positions were already written to elements, not
rendered), incorrect transform inheritance, billboard behaviour (the markers
are DOM and cannot tilt).

---

## 2. What the markers now do

### Position: one frame, one answer

The per-frame work moved **inside the render loop**. A `Projector` component
in the Canvas calls it from a priority-0 `useFrame`, which sits between
damping at -1 and the render, and refreshes `matrixWorld` and
`matrixWorldInverse` itself before projecting — because the renderer has not
written them yet at that point in the frame.

The position now lives on a wrapper `<div>` with **no transition of any kind**.
Opacity, colour, border and scale live on the button inside it, where a
transition is wanted and cannot move the marker off its component.

### Motion: measured in pixels, not in events

`moving` is true from the instant a pointer goes down — before the camera has
shifted a single pixel, because waiting for the movement leaves the markers up
through exactly the frames where they are most in the way — and stays true
until the camera is actually still.

Stillness is read by projecting two fixed world points (the orbit target, and
a metre above it) and comparing frame to frame. **0.3 px of apparent movement
per frame** is the threshold, held for **180 ms**. Pixels, not metres or
radians: a tenth of a degree is nothing when the coop fills the screen and a
lot when it is a thumbnail.

This catches every case the brief lists without an event for any of them:

| | before | after |
| --- | --- | --- |
| Mouse drag | stayed up | gone in 63 ms |
| Scroll-wheel zoom | **never cleared** | gone in 59 ms |
| Touch drag (390 px viewport) | **never cleared** | gone in 63 ms |
| Still moving under damping | 7 markers up at 60 ms | 0 |
| Preset glide, reset view, mode change | stayed up | handled by the same threshold |

Fade out 100 ms, fade in 170 ms, settling delay 180 ms — inside the ranges the
brief gave.

### Occlusion and overlap: once, when it matters

Both run **only when the camera settles**, and not at all while the markers are
invisible. Raycasting against twenty-five joined meshes is the most expensive
thing in the file, and during a drag its answer is not wanted.

The occlusion rules are unchanged and still earn their comments: only `Mesh`
occludes (three's raycaster matches a `lineSegments` highlight within
`params.Line.threshold`, **one world unit**, so a selected component's own
outline used to occlude the whole coop); glass does not occlude; a part never
occludes its own marker; the tolerance is 0.25 m because a leaf is modelled
inside its own surround.

Overlap is resolved by a pure function, `logic/markers.ts`, with 13 tests. The
priority is the brief's: selected, then what the view is about, then what the
configuration just changed, then nearest. **Depth is a tiebreak inside a rank,
never part of it**, so a wheel cannot outrank the nest by being nearer at that
moment, and the last tiebreak is the catalogue index — never the order the
markers arrived in. Greedy, most important first; 20 markers is 400
comparisons at worst, once per settle.

| | before | after |
| --- | --- | --- |
| Marker diameter | 30 px | 26 px desktop / 46 px touch |
| Closest pair over a full turn | **19 px** — overlapping | 102 px |
| Closest pair, phone | **27 px** — overlapping | 78 px |

---

## 3. Two rules, one each way

The interior view ghosts the walls so the fittings can be seen through them —
which also showed every marker on the far side of the coop, and the running
gear underneath it. Standing inside a coop you cannot see its wheels. So
`outside: true` components are not offered in the interior view.

The same thing was happening in the other direction, and this one was a
surprise: **the glazing has been real glass since the window was cut in
photorealism Phase 02**, so a ray to the perch ladder passes through a
transparent pane, the occlusion test correctly finds nothing solid in the way,
and a marker for a perch appeared over a window. True, and useless — nobody
looks for the nest by lining up with a window. Interior fittings are now
offered only in the interior view.

The openings belong to both. A pop hole is a hole from either side.

A selection the view stops offering closes its panel, which is the same rule
Phase 06 already applied to a component an option swaps away.

### A related tidy

Markers now stay inside the area the configuration panel leaves free, using
the same insets the camera already frames into. Before, a marker on the far
side could project under the panel with half of it showing past the edge —
and that half was clickable.

---

## 4. The control

`Bauteile anzeigen` / `Show components`, in the view bar, as the brief words
it. Off means no markers, no labels and **no invisible targets**: the buttons
are not rendered at all. The preference is view state in the store, like
`presenting` — it never reaches the share link, and it survives a change of
view.

A marker hidden by occlusion uses `visibility: hidden`, which already takes it
out of the hit test and out of the tab order. The **fade** needed something
more: it hides with opacity, and an opacity-0 button is perfectly clickable
and perfectly focusable. Measured mid-drag: **16 clickable markers before, 0
after**.

---

## 5. The marks themselves

26 px disc, 1 px border at 15 % ink, a soft shadow, a plus. 44 px on a touch
screen, which is the accessibility floor and changes the target, not the mark.
The plus becomes a minus when the component's panel is already open, because
then the button closes it. No pulsing: twenty things throbbing over a product
is a fairground.

The name appears on hover, on keyboard focus, or while the component is the
one selected — never on twenty markers at once.

**No offset labels and no grouped markers.** The brief allows both. A grouped
marker would have to be named, and the only honest name for "the wheel and the
skid together" is one this product does not have — which is the same rule that
kept the bell drinker from getting a hotspot of its own in Phase 06.
Suppression says less and invents nothing.

---

## 6. Cost

| | before | after |
| --- | --- | --- |
| Draw calls / frame, exterior / interior | 287 / 304 | **287 / 304** |
| iso @ 6× CPU throttle | 134.7 fps | 137.6 fps |
| inside @ 6× CPU throttle | 64.2 fps | 64.2 fps |
| JS bundle | 1,269.73 kB | 1,273.74 kB (+0.32 %) |
| Tests | 76 | **89** |

Test hardware: RTX 5070 via ANGLE/D3D11, headless Chrome, dpr 1. The raw rate
saturates at the 200 fps rAF cap, so every figure is at a 6× CPU throttle.

The markers are DOM, so they add no draw calls — they never did. What changed
is that the raycasting stopped running while nobody could see the answer.

---

## 7. Three things that went wrong

**The share code was wrong, and the application was right.** `start.skids` —
the pack is `starter` — will not parse, so the app fell back to the saved
configuration, exactly as `logic/share.ts` documents. Because the harness
reused one tab, that was the *previous* scenario, and the run reported wheels
and a driven pop hole on a skid build: three failures, all mine. Every
scenario now clears storage before it loads.

**A measurement that flattered the application, then one that accused it.**
Asserting that the toggle is labelled in German "by default" failed, because
the app follows the browser's language and headless Chrome asks for English —
the assumption was wrong, not the application, and German is now checked in
its own context. Then the overlap check reported two markers 31 px apart; the
first explanation offered was that measuring the button's box is wrong,
because a hovered marker opens its name and moves the centre of that box. That
was true, and it was **not** the cause. Fixing the measurement left the 31 px
exactly where it was.

**The real cause was a tail I had assumed away.** "Stopped" is a threshold and
damping does not stop at a threshold — it decays towards one. Markers were
measured still moving by up to **5.8 px after the resolution had already
run**, which is how a pair resolved at 36 px was later found 31 apart. The
overlay now re-resolves three times across the half second after a settle, and
the desktop separation went to 40 px to cover what is left. Both numbers come
from that measurement; neither was chosen to make a test pass.

---

## 8. Not done

- **The anchor of an opening does not travel with its leaf.** It marks the
  opening, measured from the assembly's geometry in kit space, so the door's
  marker stays on the doorway when the leaf swings out. That is a reading of
  "follow their corresponding components", not an oversight: a marker that
  flew across the screen with the door would be worse. Written down because
  the brief can be read the other way.
- **The one-frame term in §1.2 is argued, not measured.**
- **No contextual grouping** (§5), and no connector lines, because nothing is
  offset.

# PHASE 06 — interactive component exploration

**2026-12-13.** Hotspots on the whole machine, a detail view with sourced
descriptions, and the existing animations worked from it. No geometry changed,
no hinge moved, no travel limit touched.

Files added: `scene/components.ts`, `ui/ComponentDetail.tsx`,
`qa/shot_interactions.mjs`. Changed: `scene/Coop.tsx`, `scene/anchors.ts`,
`ui/SceneOverlay.tsx`, `App.tsx`, `store/useConfigStore.ts`, `i18n`.

---

## 1. What is actually supported

Checked against `coop_kit.json`, not against the brief's wish list.

**20 components** have hotspots: door, large door, egg hatch, manual pop hole,
driven pop hole, windows, wheels, drawbar, skids, predator skirt, solar,
exterior light, 230 V inlet, nest, droppings grid, perch ladder, feeder, water
tank, nest ejector, nest slider.

**The bell drinker does not**, and cannot. The spec lists "100 l water tank +
bell drinker, hoses and mounts" as one line, so `parts.py` builds them as one
part. Giving it a hotspot would mean inventing a component; it is named in the
tank's description instead.

**Six animations**, which is what the manifest says: the two door variants, the
egg hatch, the manual flap (hinge), the driven pop hole (slide) and the nest
lid. Open/close is offered **only** where the manifest has a hinge and that
leaf is on the coop in this configuration — a component whose leaf an option
has swapped away does not advertise a motion it no longer has.

## 2. Descriptions are sourced, not written

`scene/components.ts` carries an i18n key per component; the text comes from
`product.json`'s own blurbs where there is one and from
`reference/spec-huehnerbaron-40.md` otherwise. Where the research and the model
disagree the text says **less**: the spec calls the perch ladder three steps and
the model has five rungs, so the description names the ladder and no number.

The availability line — "Serienausstattung", "Im Elite Pack enthalten",
"Zubehör" with its price state — is **derived from the catalogue**, so a
component cannot claim to be included in a pack that does not include it.

## 3. Four bugs, all found by looking

**Markers landed inside the coop.** Anchoring at a part's bounding-box centre
is wrong for anything modelled twice: the two wheels share one box whose centre
is under the floor, both windows share one whose centre is inside the box. The
markers were then correctly judged to be behind a wall and hidden — 16
rendered, 1 visible. Components now name a **face** (`z+`, `x-`, `y+` …) and
the marker sits 3 cm proud of the part's own measured bounds. No coordinate is
typed into the app; the geometry still supplies the numbers.

**A shared link announced changes that never happened.** Hydration — a `?c=`
link or the saved copy landing after mount — looks exactly like a configuration
change, so opening somebody's link swung the camera and announced "predator
skirt added". Nothing changed for that customer: that *is* their configuration.
The first delta is now ignored.

**Occlusion went stale when geometry moved.** The test only re-ran when the
camera moved, because that was cheap and seemed sufficient. Open the door and
the egg hatch's marker is correctly hidden behind the leaf — then shut the door
again and it stayed hidden, because the camera had not moved. Anything that
changes the scene now marks the test dirty, and it re-runs for 1.5 s, which is
longer than a leaf takes to swing.

**The highlight hid everything it was meant to point at.** Selecting a
component draws an outline — a `lineSegments` box — and three's raycaster
matches a line within `params.Line.threshold`, **one world unit** by default.
So the instant anything was selected, its own outline counted as an occluder a
metre thick and every marker on the coop went dark. Only meshes occlude now.

## 4. Behaviour

Selecting a hotspot highlights the component (outline, no material change),
moves the camera **only if the component is facing away**, and opens a panel
with its name, description, availability and — where there is one — the
open/close action. Dismiss with the ✕ or Escape; both clear the highlight.

Names appear on hover, on keyboard focus, or while a component is selected.
Thirteen names on screen at once is not exploration, it is a wiring diagram.

A component round the back is **not reachable until you orbit to it**, which is
the "no hotspots through opaque walls" rule doing its job. The interior
components become reachable in the interior view, where the walls are glass —
the occlusion test ignores any material transparent at 0.4 or less.

## 5. Validation — `qa/interactions/`

`qa/shot_interactions.mjs`: **29 checks, 0 failures, 0 console errors.**

- Configuration awareness: the large door replaces the standard one; skids
  remove the wheel and drawbar hotspots; Elite adds the driven pop hole and the
  solar panel; an unordered skirt has no hotspot; interior parts are not
  reachable from outside.
- **Every one of the six openings worked twice**, through its full travel, on
  the configuration that actually carries it.
- The detail view opens, shows the right action (or none — the skirt has no
  animation), and dismisses.
- Interior mode: feeder and tank reachable, named, described.
- German.

The harness itself had to learn to **orbit** to reach the back wall. Its first
version clicked blind and reported the manual pop hole as broken when the
application was right.

Regression: 48 tests, 192 configurations, `shoot_configurator`, `shot_interface`,
`shot_viewer` and `shot_experience` all pass. Draw calls 247/216, unchanged —
the markers are DOM.

## 6. Known, and left

- **No way to reach a far-side component without orbiting.** Correct for a 3D
  view, but a list of components in the panel would help somebody who does not
  think to drag. Not in this phase's brief.
- The interior **labels** from Block C are gone, replaced by these hotspots:
  names now appear on hover or selection rather than all at once. `fitting-label`
  no longer exists; no committed harness used it.
- Markers can crowd at the base, where skids, skirt and wheels meet.

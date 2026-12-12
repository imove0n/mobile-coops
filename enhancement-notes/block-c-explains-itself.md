# BLOCK C — the product explains itself

**2026-12-13.** Renderer and interface only. No geometry, no kit rebuild, no
Blender, no change to configuration, pricing, share URLs or the manifest.

Files added: `src/scene/anchors.ts`, `src/ui/SceneOverlay.tsx`.
Files changed: `src/scene/Scene.tsx`, `src/scene/Coop.tsx`, `src/App.tsx`,
`src/ui/ViewButtons.tsx`, `src/store/useConfigStore.ts`, `src/i18n/index.ts`.

---

## 1. BC-R04 — hotspots, and the drei dead end

The four things that open are now marked. The markers are built from the
manifest — `part`, `host` and `label`, which `parts.openings()` already
writes — so a hinge added in Blender arrives here named, in both languages.

**They are not drei `<Html>`.** That was the first implementation and it has to
be recorded, because it looked right and was wrong: `<Html>` mounts a React
root per marker and portals it into the page, and under React 19 tearing one
down throws. In development, *"Attempted to synchronously unmount a root while
React was already rendering"*; in the production build, a harder
`NotFoundError: Failed to execute 'removeChild'`. The interior view changes the
marker set every time it is opened, so this fired constantly, and the
regression gate counts console errors.

So the markers are ordinary DOM, rendered once by `SceneOverlay` and positioned
by projecting their anchor points. No portals, no per-marker React tree, and
positions update by writing one transform per element rather than by
re-rendering. They are real `<button>`s: keyboard-reachable and announced, which
a canvas hit-area is not.

Three bugs were found getting the anchors right, all worth keeping:

1. **Measured from `matrixWorld` too early.** A leaf lives inside a group at its
   hinge with its own position at `-pivot`; its world matrix is only correct
   once R3F has walked the tree, and the effect runs before that. The boxes
   came out in the wrong place and every marker was promptly judged "behind
   something". Anchors are measured from the **geometry** now — every part is
   modelled in world coordinates and exported with no node transform, so the
   vertices already are kit space. It also means a hotspot stays on the
   opening when the leaf swings, which is what it is pointing at.
2. **Occlusion tolerance too tight.** A leaf is modelled *inside* its own
   surround, so the frame and the lining sit a few centimetres in front of the
   anchor: a strict test hid every marker on the coop. The tolerance is 0.25 m —
   enough to clear the assembly a leaf belongs to, not enough to let through
   the nest lid, which is a metre behind a wall, or the flap on the far side,
   which is two.
3. **Glass counted as a wall.** In the interior view the ghosted walls hid
   every fitting label. A hit on a material that is transparent at 0.4 or less
   no longer occludes anything, which also lets a marker read through the
   window glazing.

## 2. BC-R02 — the fittings have names

Six labels in the interior view: the roll-away nest, the droppings grid, the
perch ladder, the CLUCK-O-MATIC 6, the 100 l tank with its bell drinker, and
whichever nest ejector is fitted. The same six the product's own CAD cutaway
labels. Strings are in `i18n`, in both languages; positions come from the kit.

## 3. BC-R05 — the highlight is an outline

The emissive amber at 0.22 is gone. Phase 01 caught what it did to galvanised
steel: the predator skirt and the solar panel washed out to a pale beige that
read as the wrong material rather than as a highlight — and two of the five
options are exactly those parts.

A white box around the part's bounds works on any colour, touches no material,
and has nothing to restore. `depthTest` is off on purpose: a highlight that
hides behind the chassis is not pointing at anything.

## 4. BC-R01 — showing what just changed

Phase 01's sharpest finding was that the configurator's central promise fails
quietly: three of the five options change something the customer cannot see
from where they are standing. The driven pop hole is on the far wall, the nest
slider is inside a closed box, the predator skirt is a 190 mm band under the
floor.

Now a change does two things. A line names it — *"Automatic pop hole added"* —
and the camera turns to the wall it is on, but **only if that wall is facing
away**: swinging the camera for something already on screen is just motion
sickness. The delta is computed from the resolved part lists, so a pack that
brings a part along behaves exactly like an option that does.

## 5. BC-R03 — the camera glides

Preset changes, configuration changes and option moves ease over 600 ms with
`easeInOutCubic` instead of cutting. The first framing is still a cut — the
coop should be framed the moment it appears, not fly in — and a drag cancels
whatever the camera was doing, because that is the customer taking over.
`prefers-reduced-motion: reduce` turns every move back into a cut.

## 6. BC-R06 — presentation mode

One control beside the view presets. The interface fades out, the coop turns at
0.45°/frame, and the whole canvas is used rather than the strip beside a panel
that is no longer there. Escape or the exit button returns.

It is **view state**, like the interior view and the open leaves: it never
enters `Config`, so it cannot ride along in a shared link.

## 7. Performance — and the regression I had to undo

The first version of the overlay cost **half the frame rate** under a 6× CPU
throttle: 177.8 → 81.6 fps outside, 83.7 → 46.3 inside. Two causes, both mine:
it raycast against twenty-five joined meshes ten times a second whether or not
anything had moved, and it read `clientWidth`/`clientHeight` every frame per
marker, which forces layout.

The occlusion test now runs only when the camera has actually moved (or the
marker set changed), and the canvas size is measured on resize.

| | Block B | Block C first cut | Block C shipped |
| --- | --- | --- | --- |
| iso @ 6× throttle, desktop | 177.8 | 81.6 | **176.9** |
| interior @ 6× throttle, desktop | 83.7 | 46.3 | **84.0** |
| interior @ 6× throttle, phone | 86.7 | 58.8 | **91.9** |
| Draw calls / frame | 247 | 247 | **247** |

Markers are DOM, so they add no draw calls at all.

## 8. Protected systems

| | |
| --- | --- |
| Configuration state | untouched. `presenting` is view state, beside `view` and `open` |
| Geometry manifest | read-only, as before; hotspots consume `openings[]` and add nothing |
| Hinges | untouched — the easing is on the camera, not on a leaf |
| Component placement | untouched |
| Share URLs | untouched; presentation and camera state never enter the link |
| Translations | 15 keys added, **both languages**, no key removed |
| Pricing | untouched |
| Tests | **48 passed** |
| Collision audit | not re-run — no geometry changed. `audit_configs.mjs` still enumerates **192 configurations** |
| `data-testid` hooks | all kept; `hotspot`, `fitting-label`, `presentation`, `presentation-exit`, `change-note` added |
| Console | **0 errors, 0 404s** across both harnesses |

## 9. Still open

- **The loading state** still waits on the manifest rather than the kit — Block A,
  BA-R03.
- **Interior labels can overlap** when two fittings are close together. No
  collision avoidance; worth a pass if it bothers anyone.
- **A hotspot hides while its leaf is open**, because the anchor stays on the
  opening and the open leaf often occludes it. The leaf itself is still
  clickable, and "Alles schließen" closes everything.

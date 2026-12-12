# PHASE 04 — premium web 3D rendering

**2026-12-13.** Read first, because it changes what this phase is: **most of
the Phase 04 brief was already delivered**, in Block B (lighting, environment,
tone mapping, material response, responsive framing) and Block C (eased
transitions, component-focused camera, hotspots, interior labels, presentation
mode). Re-doing it would have been churn.

So this phase is two things: an honest audit of the brief against what exists,
and the genuine gaps closed. Plus the **bevels**, approved separately, which
land in the same evidence set because they change what the viewer draws.

---

## 1. The brief, against what was already there

| Asked for | State before Phase 04 |
| --- | --- |
| Neutral studio environment | **Done, Block B.** Code-generated sky/horizon/ground gradient, PMREM'd. Original asset, no licence question, no CDN |
| Soft key, fill, reflections | **Done, Block B.** Warm key 2.6, sky/ground hemisphere 1.3, cool rim 0.75, camera-side fill 0.55 |
| Realistic contact shadows | **Done, Block B.** `ContactShadows` plus the sun's own 2048 map |
| Balanced exposure, tone mapping | **Done, Block B.** ACES Filmic, exposure 1.5, set explicitly |
| Physically appropriate material response | **Done, Block B.** Per-material `envMapIntensity` in `scene/materials.ts` |
| Initial framing, orbit, predefined views, Innen | **Done, Block B.** Bounding-box fit into the area the interface leaves free |
| Smooth transitions | **Done, Block C.** 600 ms `easeInOutCubic`, drag cancels, reduced-motion cuts |
| Component-focused positioning | **Done, Block C.** The camera turns to a changed part only when it is facing away |
| Live geometry updates, no scene reload | **Already true.** Parts are shown and hidden; nothing remounts |
| Avoid gaming lighting, darkness, bloom | **Held.** No bloom, no post chain at all |

Closed in this phase: **reset view**, **fullscreen**, **adaptive quality**,
**object-relative zoom limits**, and the **phone shadow budget**.

## 2. What Phase 04 added

**Reset view** (`reset-view`). The header's *Reset* puts the configuration
back; it never touched the camera, so a customer who had spun the coop into a
corner had no way out. The new control re-frames where it stands, and is a
counter rather than a flag so it works the second time it is pressed.

**Fullscreen** (`fullscreen`). Standard Fullscreen API, and the control is
**hidden where the browser has no `requestFullscreen`** — iOS Safari — rather
than offered as a button that does nothing.

**Adaptive quality.** Device pixel ratio drops to 1 while the customer is
dragging and returns on release. The heaviest frames are the ones during
interaction, and nobody has ever studied a product mid-spin. The frame anybody
actually looks at is untouched.

**Zoom limits that follow the object.** They were two constants, 2.4 m and
16 m. A coop on skids and a coop with the drawbar folded out are framed from
very different distances, so one could be zoomed into its own wall while the
other barely moved. The limits are now derived from the fitted distance:
0.34× to 2.4× of it.

**Phone shadow map** at 1024 rather than 2048. A quarter of the pixels, on a
screen where nobody is inspecting a shadow edge.

All controls carry `title` and `aria-label` from `i18n`, German and English.
The viewer bar is five view presets plus three icons — the brief's "avoid
overwhelming the viewer with controls" was the reason not to add more.

## 3. The bevels

Separately approved, and the biggest single change to how the product reads.

Every part passes through `join_part`, so one bevel step there covers all 31:
**1.5 mm, one segment, 35° angle limit, clamp-overlap on**. One segment because
a 1.5 mm chamfer at product distance reads the same as a radius and costs a
third of the geometry. Clamping matters more than width — the skirt is 8 mm
sheet and the panel ribs are 5 mm deep, and an unclamped bevel eats straight
through them. Overrides go smaller still on the lamp, the inlet, the nest and
the levers.

**Skipped entirely: the window mesh and the droppings grid.** Between them they
cost 4,100 faces — a sixth of the whole model — to chamfer 4 mm wire and 16 mm
slats that cannot be resolved at any distance this coop is seen from.

| | before | after |
| --- | --- | --- |
| Faces | 7,848 | 23,010 |
| Kit | 127,676 B | **274,620 B** |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** |
| Manifest | — | `kitBytes` only |

The audit passing was the real question, and it had to: a bevel only removes
material at a corner, so clearances can improve but never worsen.

**Budget conflict, for the owner to settle.** The Phase 02 plan allows 400 KB
for kit *plus* textures. Bevels alone take 275 KB, leaving ~125 KB against the
~140 KB estimated for the M-02 texture work. They do not both fit. Options:
raise the budget to ~450 KB, drop Draco normal quantisation from 10 to 8 bits,
or choose one. My view: bevels earn their bytes more, because they change every
silhouette edge rather than the middle of flat surfaces.

## 4. Validation — `qa/viewer/`

Sixteen states from `qa/shot_viewer.mjs`, against the live app:

- `v01`–`v03` all three packs · `v04`–`v05` both running gears
- `v06` fully equipped (Elite + skirt + large door + nest slider)
- `v07-*` all five camera views on that configuration, Innen included
- `v08` skids from the side, to prove framing holds across configurations
- `v09`–`v11` every leaf open, open from inside, and **shut again**
- `v12`–`v14` orbit, zoom, then reset view
- `v15` presentation · `v16` German

**console errors: none · 404s: none.** Nothing clipped in any state, including
the deployed drawbar, which is the hardest thing to frame.

## 5. Performance

Measured on the dev server with `qa/measure_perf.mjs`, 6× CPU throttle, since
headless Chrome caps rAF at ~200/s on this machine.

| | Block C | Phase 04 (bevels + adaptive) |
| --- | --- | --- |
| iso @ 6×, desktop | 176.9 | **184.4** |
| interior @ 6×, desktop | 84.0 | **86.5** |
| interior @ 6×, phone | 91.9 | **88.0** |
| Draw calls / frame | 247 / 216 | **247 / 216** |

Three times the geometry and the frame rate did not move. The scene is bound by
draw calls and shading, not by triangle count, and 23,010 faces is still a
small model.

## 6. Protected systems

Configuration state, manifest contract, hinges, placement, share URLs,
translations and pricing: untouched. **48 tests pass.** `audit_configs.mjs`
still enumerates **192 configurations**. The collision audit was re-run because
geometry changed, and is clean. Every `data-testid` kept; `reset-view` and
`fullscreen` added.

## 7. Known, and left

- **A highlight on an interior part draws through the wall.** The outline has
  `depthTest` off so it is never hidden by the chassis, which is right for an
  exterior part and odd for the nest slider: a white box floats on the door
  wall. Visible in `v06`.
- **The loading state** still waits on the manifest rather than the kit
  (BA-R03), and matters more now that the kit is 275 KB.
- No texture work: that is M-02, and it is what the budget question above
  decides.

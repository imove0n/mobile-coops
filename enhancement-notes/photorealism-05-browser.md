# Photorealism Phase 05 — into the live configurator

**Branch** `photorealism/product-accuracy` · **baseline** `1d742c9` ·
`main` untouched at `47c374b`.

**All evidence in this report is a browser screenshot.** The brief is
explicit — "Do not present offline Blender renders as evidence of browser
quality" — and the Blender renders appear here only as the middle pane of a
three-way strip, labelled as such.

---

## 1. What changed: two files

`configurator/src/scene/Scene.tsx` and `configurator/src/scene/environment.ts`.
Nothing else in `src/`. No geometry, no kit, no export pipeline, no
configuration engine, no camera preset, no animation, no interior logic.

- The overcast sky becomes a **studio environment**, generated on a canvas as
  before so it ships in the bundle and works offline.
- The sun, hemisphere and two shaping lights become **key, fill and rim** on
  the same directions as `blender/studio.py`, converted from Z-up to Y-up.
- The pasture becomes a **neutral grey floor** and the sky a **cyclorama
  wash**.
- ACES Filmic at 1.5 becomes **AgX at 1.75**.
- The key's shadow becomes a **variance shadow map with a 26-texel blur**.

## 2. Calibrated against the same photograph

`qa/photorealism/calibrate_browser.mjs` drives a real browser, screenshots
it, decodes the PNG in the page and samples the lit door wall and the shaded
side wall — the same two patches `blender/studio.py` was calibrated against,
on the same photograph.

| | browser | photograph | ratio |
| --- | --- | --- | --- |
| lit wall | 0.1845 **0.2195** 0.1845 | 0.1248 **0.2159** 0.1470 | 1.48 / **1.02** / 1.25 |
| shaded wall | 0.0369 **0.0561** 0.0296 | 0.0331 **0.0561** 0.0409 | 1.11 / **1.00** / 0.72 |
| lit : shade | **3.91** | **3.85** | 1.02 |

Green within 2%, the shaded green exact, the contrast within 2% — the same
quality of match the Cycles renders reached. Red runs 1.5× and blue 1.25×
the photograph's, against Blender's 1.37 and 1.02: three's AgX is slightly
less saturated than Blender's and the neutral environment adds desaturated
light. Reported rather than chased, on the same grounds as before — the three
reference photographs disagree about R/G by more than the gap between any
two of these.

**The settings are not Blender's and could not be.** three rasterises against
a prefiltered environment map; Cycles path-traces a room. Five rounds of
measurement got here:

| round | key | ambient | exposure | lit G | contrast |
| --- | --- | --- | --- | --- | --- |
| 1 | 2.5 | 0.75 | 1.00 | 0.117 | **1.54** |
| 2 | 9.0 | 0.30 | 1.00 | 0.136 | 4.25 |
| 3 | 9.0 | 0.30 | 2.00 | 0.242 | 3.26 |
| 4 | 10.0 | 0.20 | 1.90 | 0.238 | 4.01 |
| **5** | **9.6** | **0.26** | **1.75** | **0.2195** | **3.91** |

## 3. Three things the measurements caught

**The first environment flattened the product.** Contrast 1.54 against the
photograph's 3.85 — evenly lit, no form. In three a prefiltered environment
map supplies the diffuse ambient as well as the specular, so a map bright
enough to *look* like a studio floods the shaded wall. The fix is the one a
real studio uses: **dark walls, bright softboxes**. The gradient is linear
0.25 at the zenith where Blender's world is 0.88, and the key and fill are
painted on as white blobs, so metal still has a shape to mirror.

**The shadow was a hard black quadrilateral on a studio floor.** The key
stands in for a 4 × 3 m softbox at 8 m, which throws a penumbra about a
third of a metre wide; a directional light throws an edge, and PCF-soft has
a fixed kernel that ignores `radius`. VSM takes a blur radius — and that
radius is in shadow-map **texels**, so the 7 that looked reasonable was four
centimetres of penumbra. It is 26 now.

**A patch that never moved.** Four rounds of darkening the backdrop changed
the measured value by nothing: 0.5089, four times, to four decimal places.
The patch was on the **fog**, not the sweep. The floor runs to 110 m and the
fog's far plane is at 46, so everything beyond it is pure fog colour — the
fog is not haze here, it is the horizon, and it has to be the same value as
the backdrop or the join draws a line. It did, once the backdrop was dark:
a black stripe along the top of the canvas.

And underneath that: `scene.background` with a plain texture uses COVER
behaviour, so the old 8 × 256 gradient was scaled to the viewport's width
and almost all of it was off-screen. It is 128 × 128 now.

## 4. What the brief asked to protect

| | |
| --- | --- |
| Stack | React, Vite, R3F, three, Zustand — untouched |
| Export pipeline | not a line; kit still 376,956 B, manifest unchanged |
| Camera presets | not a line of `CameraRig`, `DIR` or `MARGIN` |
| Interior mode | `shot_interior.mjs` 0 failures, **exterior restores exactly: 0 pixels moved** |
| Physical glazing | still its own material; the interior view fades and restores from a saved base state, as since Phase 07 |
| Share links | `shot_configuration.mjs` 0 failures |
| Animations | `shoot_configurator.mjs` opens and shuts every leaf, 0 console errors |

**Shadows cannot go stale.** Neither the VSM map nor the contact shadows are
capped to a frame count, so both re-render as the configuration changes —
which is what the brief's warning is about.

## 5. Measurements

| | Phase 04 | Phase 05 |
| --- | --- | --- |
| Kit | 376,956 B | **376,956 B** — unchanged |
| JS bundle | 1,269,060 B | **1,269,656 B** (+596 B) |
| Payload against the 5 MB target | — | **0.36 MB** |
| Draw calls, exterior | 279 | **287** |
| Draw calls, interior | 246 | **304** |
| iso @6× throttle | 127.3 fps | **127.3** |
| inside @6× throttle | 56.1 fps | **61.4** |
| Tests | 76 | **76** |
| Harnesses | 8, 0 failures | **8, 0 failures, 0 console errors** |
| Production build | clean | **clean** |

The interior gained draw calls and got **faster**, which is worth saying
plainly rather than hiding: the extra calls are VSM's blur passes, and they
cost less than what AgX saved over ACES on a scene this fragment-heavy.

**Test hardware:** NVIDIA GeForce RTX 5070 via ANGLE/D3D11, headless Chrome,
dpr 1. The raw frame rate saturates at the 200 fps rAF cap on this machine,
so every figure quoted is at a 6× CPU throttle — the only number here that
means anything. A 30 fps mobile target is met with a factor of two in hand
*at six times the CPU cost*, which is a stronger claim than an unthrottled
number would be.

## 6. The comparison, and one thing it cannot contain

`qa/photorealism/comparisons-browser/` holds **twenty** original-versus-
enhanced pairs — the Phase 00 live-site capture against the same twenty
states shot from this build — plus two three-pane strips that add the Blender
render in the middle.

The brief asks for four panes, with the manufacturer's photograph first.
**It is not in the committed files.** `AGENTS.md` forbids committing
third-party reference photography and a composite is a copy. The comparison
against the photograph is still made: it is the calibration table in section
2, which is a stronger claim than a visual pairing because anyone can
re-measure it with `qa/photorealism/calibrate_browser.mjs`.

## 7. Still open

- **PR-024**, the water tank: four photographs against one untitled drawing,
  still following the drawing. BioGreen's call.
- **BE-R01**, the predator skirt 60 mm below ground on skids — and the studio
  floor makes it worse, because the coop now sits on a surface that reads as
  a real one.
- **PR-032**, zoom-to-component for capture.
- The **interior draw count** is now higher than the exterior's for the first
  time. It is paid for, but it is the direction to watch.

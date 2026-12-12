# BLOCK B — the premium look

**2026-12-13.** Renderer only. No geometry, no kit rebuild, no manifest change,
no Blender. Approved by the owner after Phase 03.

Files added: `src/scene/materials.ts`, `src/scene/environment.ts`.
Files changed: `src/scene/Scene.tsx`, `src/scene/useKit.ts`, `src/scene/Coop.tsx`.
Everything else in the application is untouched.

---

## 1. BB-R01 — material response, app-side

Phase 03 set what each surface *is* — base colour, roughness, metalness — in
Blender, where it belongs and from where glTF ships it. What glTF does not
carry is how strongly a surface should mirror its surroundings, and for a
product that is half hot-dip galvanised steel that is the number that matters.

`scene/materials.ts` holds a profile per **material name** (Blender's names
survive the export, so `galvanised_mesh` is addressable wherever it is used)
and applies it once, as the kit is cloned. Metals mirror at 0.9–1.25; the white
lining, the ply and the nest matting sit at 0.15–0.4, because a lining that
reflects the sky looks like enamel.

No base colour is touched here. If a colour is wrong it is wrong in
`materials.py`, with the photograph beside it.

## 2. BB-R02 — glass, and the bug that was blocking it

Phase 03 found (M-01) that the interior view destroyed any material that
shipped transparent: leaving the view ran `m.transparent = false; m.opacity =
1`, which is not "restore", it is "assume". Working glass would have turned
solid the first time anyone looked inside.

`materials.ts` now records every material's original state when the kit is
cloned, and `Coop.tsx` restores *that*. Glazing is consequently real glass —
alpha, not transmission, because transmission in three.js means a second render
pass of the entire scene for one 0.8 m pane.

**Proof it holds:** side view → interior view → back to side view, screenshotted
either side.

```
whole canvas: mean difference 0.000, pixels moved 0.00%
window pane:  mean difference 0.000, pixels moved 0.00%
```

Pixel-identical. The scene comes back exactly as it left.

## 3. BB-R03 — lighting, environment, grade

The environment is generated on a canvas (`scene/environment.ts`) and turned
into a PMREM: **sky at the zenith, a bright band at the horizon, pasture
below**. Phase 03 learned this the hard way in Blender — a uniform environment
gives a metal nothing to reflect, so roughness stops mattering and galvanising
reads as painted aluminium. The browser was doing exactly the same thing with
`RoomEnvironment` at 0.35 intensity.

Nothing is fetched. drei's `<Environment preset>` pulls an HDRI off a CDN; this
has to work offline and behind a proxy, so it is 8 × 512 pixels of gradient
drawn in code.

Lighting is now a warm key at 2.6, a sky/ground hemisphere at 1.3, a cool rim
from behind to lift the dark olive off the backdrop, and a soft fill from the
camera side — without that last one the shaded wall goes to near-black and the
ribs, seams and door furniture vanish into it. Tone mapping is **ACES Filmic at
exposure 1.5**, said out loud rather than left at the default, because the
default crushes a dark olive body and blows out galvanising in the same frame.

## 4. BB-R04 — framing, and two real bugs

The camera no longer sits at fixed coordinates. It measures the bounding box of
whatever is actually on the coop — the deployed drawbar makes the object 1.42 m
longer on one side — fits the eight corners of that box, and then slides the
whole frame so the coop sits in the middle of the area the interface is **not**
covering.

This is the fix for UX-02, the worst finding of the Phase 01 audit: on a phone
the coop was cropped on all four sides and the product simply could not be read.

Two bugs were found on the way, both worth recording:

1. **Fitting against the wrong aspect.** The camera's frustum is set by the
   *canvas* aspect, not by the free area. Fitting against the free area's own
   aspect looks right on a desktop and fails badly on a phone, where the canvas
   is tall and narrow while the free strip is wide and short — it put the camera
   2 m from a 4 m object. The fit now takes the canvas frustum as given and
   keeps the *fraction* of it the interface leaves visible.
2. **A left-handed camera basis.** `right = cross(dir, up)` where `dir` is the
   direction the camera *sits* in gives a vector pointing screen-**left**. The
   frame therefore slid the coop *under* the options panel instead of away from
   it — visible as a cropped side view. The basis is now built from the
   direction the camera *looks*.

The "Oben" preset also gets an explicit up-vector, because straight down has no
natural roll and `lookAt` was picking one at random — which is why the coop used
to land on the diagonal (UX-04, closed here rather than in Block A).

## 5. Evidence

`qa/enhanced/` against `qa/baseline/`, same 25 states, same viewports, same
harnesses. Share of pixels that moved by more than 6/255:

| State | Moved |
| --- | --- |
| every exterior 3D state (01–12, 21, 25, 26) | **73–75%** |
| interior states (07, 08, 11, 27) | 74% |
| tablet | 68.8% |
| phone, 3D visible (28, 29) | 40.4% |
| summary dialogs (13, 22, 23, 24) | 43–46% — the 3D behind them |
| phone summary (30) | 1.9% — the sheet covers the canvas |

## 6. Performance

Measured, both halves on the dev server, with `qa/measure_perf.mjs`. Headless
Chrome caps rAF at ~200/s on this machine (RTX 5070), so the uncapped numbers
are saturated and say nothing; the meaningful columns are the CPU-throttled fps
and the draw calls, counted by wrapping the WebGL entry points.

| | before | after |
| --- | --- | --- |
| Draw calls / frame, desktop | 247 | **247** |
| Draw calls / frame, interior | 215 | **216** |
| iso @ 6× CPU throttle, desktop | 190.3 | 177.8 (−6.6%) |
| iso @ 6× CPU throttle, phone | 194.1 | 182.8 (−5.8%) |
| interior @ 6× throttle, desktop | 83.6 | **83.7** |
| interior @ 6× throttle, phone | 97.9 | 86.7 (−11%) |
| JS bundle | 1,229,087 B | 1,231,046 B (+0.16%) |

Draw calls are flat, which was the budget. The throttled cost is the extra
fill light, the PMREM and the rig's per-frame check; the worst case, the phone
interior, still sits at 87 fps against a 30 fps target.

## 7. Protected systems

| | |
| --- | --- |
| Configuration state | untouched — no field added to `Config`; framing is view state |
| Geometry manifest | untouched, not even read differently |
| Hinges | untouched; swing behaviour unchanged |
| Component placement | untouched; the only group transform is still `lift` |
| Share URLs | untouched — `share.ts` not opened |
| Translations | untouched |
| Pricing | untouched |
| Tests | **48 passed** |
| Collision audit | not re-run — **no geometry changed**; `audit_configs.mjs` still enumerates **192 configurations** |
| `data-testid` hooks | all present; both harnesses drive the app unchanged, 0 console errors, 0 404s |

## 8. Known, and deliberately left

- **The loading state is still wrong** (UX-01): the indicator waits on the
  manifest, not the kit. It is Block A, BA-R03. The gradient sky at least makes
  the wait look like a scene rather than an empty green field.
- **The hover highlight is still an emissive wash** (UX-05) — it turns
  galvanised parts beige. Block C, BC-R05, where it becomes an outline.
- **Camera moves still cut** rather than ease. Block C, BC-R03.
- **The ground is still a flat plane.** Block E, and it stays blocked until the
  skirt's 60 mm below-ground reach (B-01) is fixed, because a better ground is
  exactly what would expose it.

# Phase 00 — findings, with the measurements behind them

Baseline commit **`463cb2b`**, branch `mechanical/visual-polish`.
Measured against the production build on `:4175`, not against the live site.

## The seven issues, checked one at a time

| # | Reported | What the measurement says |
|---|---|---|
| 1 | Nest opening mechanism unlike the real product | **Was true. Changed in `463cb2b`**, hours before the brief. One slab, wall-edge hinge, +X axis, galvanised. The live site does not have it. |
| 2 | Metal lid detached or suspended | **Not the lid.** `check_attachment` puts `nest_lid`'s gap to its host at **0.00 mm, flat at every pose**. What reads as detached is issue 3. |
| 3 | Red curtains move independently of their mounting | **TRUE, and measured.** They are now rigidly in the moving part, but there is **98.5 mm of empty air** between the shutter tops (z 1.595) and the lid underside (z 1.694). Nothing joins them. They are also only **6 mm thick**, so edge-on they read as a floating red line. |
| 4 | Internal nesting grid unlike the reference | **Open.** The photograph shows a green mesh grid in a metal frame. Not yet compared piece by piece. |
| 5 | Cutaway rendering artifacts | **Reproduced and localised.** See below. |
| 6 | Stuttering | **NOT reproduced here.** 240 frames: median **5.0 ms**, p95 **5.6 ms**, worst **26.8 ms**, **0 frames over 33 ms**, 0 console errors. Needs the reporter's machine and settings. |
| 7 | Wants a clean raw interior AND a ghosted exterior | Neither exists. Step Inside **opens facing a wall at point-blank range**. |

## Issue 5 — the cutaway artifact, isolated

Faint **vertical dashed lines, in regular columns, drawn over everything** —
floor, water tank, drinker, perch grid.

What was tested, one variable at a time:

| Test | Result | Rules out |
|---|---|---|
| Zoom in 6 steps | marks keep the **same pixel size** while the model magnifies | a surface texture; world-space detail |
| Render at **deviceScaleFactor 2** | marks resolve as thin dashed columns, do not scale with the surface | shadow-map texels (those are fixed in light space and would magnify) |
| **Exterior** view | **clean, no marks** | anything global — tone mapping, environment, post |
| **Step Inside** view | **clean, no marks** | interior lighting; the materials themselves |
| Camera at **Top** preset | marks still vertical, still over foreground objects | that they belong to any particular surface |

**Conclusion: the artifact exists only when the cutaway's clipping planes
are active, and it draws in front of everything.** That is the signature of
near-wall geometry surviving the clip — the "white picket fence" that
`scene/cut.ts` was written to kill.

**But the obvious cause is ruled out.** Measured on the built mesh, every
wall lining's innermost face clears the clip plane by exactly 0.5 mm:

```
clip planes      x +-1.1465      y +-1.0965
lin_left/right   x +-1.1470      -> clears by 0.5 mm
lin_front/back   y +-1.0970      -> clears by 0.5 mm
```

So `WALL_T = 0.0535` is deep enough for the ribs as built. The surviving
geometry is something else, and this phase did not identify it.

**The experiment that would settle it**, first thing in Phase 01: raise
`CUT_MARGIN` to ~5 mm and re-capture. If the columns go, it is still a
clipped-sliver problem and the depth is wrong somewhere unmeasured. If they
stay, it is not the walls at all and the next suspect is `clipShadows` on
the shadow pass.

Renderer introspection would have shortened this. It was not available:
R3F 9 exposes no `__r3f` handle on the canvas in the production build, and
a fiber walk did not reach the store. `qa/isolate_artifacts.mjs` is written
and will work the moment a handle exists.

## Environment fault found and fixed

Playwright's chromium was **missing from this machine's cache** — only
firefox and ffmpeg were present. Every existing harness calls
`chromium.launch()` bare, so **all 20 of them were failing**, not just new
ones. `npx playwright install chromium` has been run and they work again.
This was not caused by anything in the brief; it would have blocked any QA.

## Performance baseline

| | |
|---|---|
| frame time, cutaway | median **5.0 ms**, p95 **5.6 ms**, p99 ~8 ms, worst **26.8 ms** |
| frames over 33 ms in 240 | **0** |
| console errors | **0** |
| build | clean, 10.26 s |
| Vitest | **112 passing** |
| shadows | `VSMShadowMap`, 2048 map over a 12 m frustum, radius 26, 28 blur samples |
| tone mapping | AgX, exposure from `STUDIO_EXPOSURE` |
| dpr | `[1, 2]` |

Draw calls and triangle counts are **not** in this baseline — they need the
renderer handle described above.

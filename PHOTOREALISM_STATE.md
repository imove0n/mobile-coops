# PHOTOREALISM STATE

**Updated:** 2026-12-13 (end of photorealism Phase 05)

| | |
| --- | --- |
| Baseline commit | `1d742c9` (end of photorealism Phase 04) |
| Working branch | `photorealism/product-accuracy` |
| `main` | untouched at `47c374b` |
| Current phase | **Photorealism Phase 05 — into the live configurator** |
| Phase status | Complete; evidence is BROWSER screenshots in `qa/photorealism/enhanced-browser/` and `.../comparisons-browser/` |
| Approval status | **Awaiting approval.** Nothing merged, nothing pushed |

## Done in this phase

Two files changed - `scene/Scene.tsx` and `scene/environment.ts` - and
nothing else in `src/`.

- The overcast sky becomes a **studio environment**, still generated on a
  canvas so it ships in the bundle and works offline.
- Sun, hemisphere and two shaping lights become **key, fill and rim** on the
  same directions as `blender/studio.py`.
- Pasture becomes a neutral floor; the sky becomes a cyclorama wash.
- ACES Filmic 1.5 becomes **AgX 1.75**, calibrated. D-078.
- The key's shadow becomes a **variance shadow map** with a 26-texel blur,
  because a softbox has a penumbra and a directional light does not. D-080.

## The calibration

| | browser | photograph | ratio |
| --- | --- | --- | --- |
| lit wall | 0.1845 **0.2195** 0.1845 | 0.1248 **0.2159** 0.1470 | 1.48 / **1.02** / 1.25 |
| shaded wall | 0.0369 **0.0561** 0.0296 | 0.0331 **0.0561** 0.0409 | 1.11 / **1.00** / 0.72 |
| lit : shade | **3.91** | **3.85** | 1.02 |

Five rounds of measurement. The first environment gave a contrast of 1.54 -
evenly lit, no form - because in three a prefiltered environment map supplies
the diffuse ambient as well as the specular. The fix is the one a real studio
uses: dark walls, bright softboxes. D-079.

## Measurements

| | Phase 04 | Phase 05 |
| --- | --- | --- |
| Kit | 376,956 B | **376,956 B** - unchanged |
| JS bundle | 1,269,060 B | 1,269,656 B |
| Payload against a 5 MB target | - | **0.36 MB** |
| Draw calls, exterior / interior | 279 / 246 | **287 / 304** |
| inside @6x throttle | 56.1 fps | **61.4 fps** |
| Tests | 76 | **76** |
| Harnesses | 8, 0 failures | **8, 0 failures, 0 console errors** |

**Test hardware:** RTX 5070 via ANGLE/D3D11, headless Chrome, dpr 1. The raw
frame rate saturates at the 200 fps rAF cap, so every figure is at a 6x CPU
throttle.

## Blockers

1. **PR-024 - the water tank.** Four photographs, three of them official spec
   cards, against one untitled CAD illustration. The model still follows the
   drawing. BioGreen's call; the recommendation is to build what the
   photographs show.
2. **BE-R01 - the predator skirt** 60 mm below ground on skids in 48
   configurations. The studio floor makes it worse, because the coop now
   sits on a surface that reads as a real one.
3. **Blender MCP**, if you want work done in your open session.

## Next action

Owner reviews `qa/photorealism/comparisons-browser/` - twenty
original-versus-enhanced pairs from the live site against this build, plus
two three-pane strips with the Blender render in the middle - and approves
or redirects.

The matrix is now clear apart from PR-024, PR-032 and the two open defects.

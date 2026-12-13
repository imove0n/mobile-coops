# REGRESSION REPORT — photorealism Phase 06

**Audited:** `photorealism/product-accuracy` against the enhancement
baseline `097c8f6` and the photorealism baseline `8311a39`.
**Everything below was re-run.** Nothing is carried from a phase report.

---

## 1. The protected contracts, checked by diff

Not by assertion — by `git diff` against the enhancement baseline:

| | result |
| --- | --- |
| `src/data/product.json` | **byte-identical** — every price, `confirmed` flag and `_source` note |
| `src/logic/pricing.ts` | **byte-identical** |
| `src/logic/share.ts` | **byte-identical** |
| `src/logic/resolve.ts` | **byte-identical** |
| `src/i18n/` | **byte-identical** |
| `coop_kit.json` | one line: `kitBytes` 274620 → 376956 |

**The whole photorealism programme changed three files in `src/`:**
`scene/Scene.tsx`, `scene/environment.ts`, `scene/materials.ts` — 223
insertions, 30 deletions. No component, no state, no logic, no data.

## 2. Automated tests

| | baseline | now |
| --- | --- | --- |
| Vitest | 76 in 7 files | **76 in 7 files, all passing** |
| Configurations | 192 / 128 distinct part sets | **192 / 128** |
| Production build | clean | **clean**, 1,269,656 B JS |
| TypeScript | clean | **clean** |

No test was deleted, skipped or weakened. One assertion was **re-aimed** in
photorealism Phase 03 — `shot_interior`'s restore check moved from a PNG
byte hash to a pixel comparison at 40 px in 1.3 million — and the reasoning
is in D-071. It currently reports **0 pixels moved, max 1/255**, which is
stricter than the hash ever was in practice.

## 3. Geometry collision audit

Re-run from scratch in this phase:

```
192 configurations, 456 co-visible pairs, 6 leaves
UNEXPECTED INTERSECTIONS: 0
```

Identical to the Phase 00 baseline figure. Co-visible parts, swept leaves,
ground clearance, wheel-and-skirt compatibility, hinge positions, component
placement and the 0.17 m wheel lift all hold.

**One pre-existing failure stands, and it is not new:** the predator skirt
reaches 60 mm below ground on skids in 48 configurations (`BE-R01`, found in
enhancement Phase 00). The studio floor makes it *more* visible than the old
green plane did, because the coop now sits on a surface that reads as real.

## 4. Animations

`shoot_configurator.mjs` drives 13 states including every leaf open and then
shut again; `shot_interactions.mjs` works each of the six openings **twice**
through its full travel on the configuration that carries it.

| | result |
| --- | --- |
| Door, large door, egg hatch, manual pop hole, driven pop hole, nest lid | open and close, twice each, 0 failures |
| Cosmetic detail follows its moving parent | **yes** — the hinge's leaf plate swings with the leaf (Phase 01), the egg-hatch chain is on the leaf, the tray's rolled edge is on the tray |
| Closed positions restore | yes — `12-closed-again` is shot after everything has been opened |
| Configuration changes with components open | covered by `shot_configuration.mjs`, 0 failures |

## 5. Browser

| harness | result |
| --- | --- |
| `shoot_configurator.mjs` | 0 console errors, 0 404s |
| `qa/shot_viewer.mjs` | 0 console errors, 0 404s |
| `qa/shot_interactions.mjs` | 29 checks, 0 failures |
| `qa/shot_interior.mjs` | 17 checks, 0 failures, **exterior restores with 0 pixels moved** |
| `qa/shot_interface.mjs` | 17 checks, 0 failures |
| `qa/shot_configuration.mjs` | 22 checks, 0 failures |
| `qa/shot_presentation.mjs` | 21 checks, 0 failures |
| `qa/photorealism/check_textures.mjs` | 8×512, 2×256, 2×128 maps on the GPU, 0 errors |

Desktop 1440×900 and phone 390×844 both measured; the interface harness
covers the phone sheet.

## 6. Performance and payload

**Test hardware:** NVIDIA GeForce RTX 5070 via ANGLE/D3D11, headless Chrome,
dpr 1. The raw frame rate saturates at the 200 fps rAF cap on this machine,
so **every figure is at a 6× CPU throttle** — the only number here that
carries information.

| | enhancement baseline | photorealism Phase 00 | now |
| --- | --- | --- | --- |
| Kit | 274,620 B | 274,620 B | **376,956 B** |
| of which textures | 0 | 0 | 72,336 B (12 WebP) |
| JS bundle | 1,269,060 B | 1,269,060 B | 1,269,656 B |
| Payload against a 5 MB target | — | — | **0.36 MB** |
| Draw calls, exterior | 247 | 247 | **287** |
| Draw calls, interior | 216 | 216 | **304** |
| iso @6× | 176.9 fps | 176.9 | **126.4** |
| inside @6× | 84.0 fps | 84.0 | **59.8** |

**The programme costs about 29% of the interior frame rate and 88 draw
calls.** Against a 30 fps mobile target that leaves a factor of two in hand
*at six times the CPU cost*. It is reported rather than rounded away, and
the direction to watch is the interior, whose draw count overtook the
exterior's in Phase 05.

## 7. Verdict

Existing engineering is intact. Tests pass. The collision audit is unchanged.
Configuration coverage, pricing, share URLs, both languages, the animations
and the interior view all hold. The production build is clean.

**One pre-existing defect (`BE-R01`) and one blocked decision (`PR-024`)
remain open, and neither was introduced by this programme.**

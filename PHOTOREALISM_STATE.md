# PHOTOREALISM STATE

**Updated:** 2026-12-13 (end of photorealism Phase 06)

| | |
| --- | --- |
| Baseline commit | `57a8626` (end of photorealism Phase 05) |
| Working branch | `photorealism/product-accuracy` |
| `main` | untouched at `47c374b` |
| Current phase | **Photorealism Phase 06 — independent audit** |
| Phase status | Complete |
| Approval status | **Awaiting DEPLOYMENT approval.** Nothing merged, nothing pushed |

## Verdict

**Fit for stakeholder demonstration. Not a production sales system, and it
does not pretend to be.**

The photorealism improvement is evident in the actual browser: every one of
twenty states moved 67-72% of its pixels against the live site's capture,
and the browser's lighting is calibrated against the manufacturer's own
studio photograph to within 2% on green and 2% on contrast.

Existing engineering is intact. `product.json`, `pricing.ts`, `share.ts`,
`resolve.ts` and the i18n files are **byte-identical** to the enhancement
baseline; the manifest diff across the whole programme is `kitBytes` alone;
the whole programme changed **three files** in `src/`.

## Scores

Mean **7.9 / 10** across fifteen categories, each with its evidence in
`qa/photorealism/FINAL_VISUAL_AUDIT.md`. Lowest: the roof at 5, and the
tyre tread at 7.

## Regression

| | result |
| --- | --- |
| Vitest | 76 / 76 |
| Configurations | 192 / 128 distinct part sets |
| Collision audit | **456 co-visible pairs, 0 unexpected** |
| Harnesses | 8, 0 failures, 0 console errors, 0 404s |
| Production build | clean |
| Kit | 376,956 B - **0.36 MB against a 5 MB target** |
| inside @6x throttle | 59.8 fps against a 30 fps target |

## Open

1. **PR-048 (new) - the roof** reads at 1.58 of the lit wall where the
   Blender reference has 0.50. Three fixes tried and measured; none moved
   it. **Nothing was changed**, and the finding ships instead. D-084.
2. **PR-024 - the water tank.** Four photographs against one untitled CAD
   illustration. BioGreen's call.
3. **BE-R01 - the predator skirt** 60 mm below ground on skids in 48
   configurations. Pre-existing, and the studio floor makes it worse.
4. **PR-032 - zoom-to-component for capture.** Never built, and it is why
   this audit's browser close-ups are wider than its Cycles close-ups.
5. **PR-050 (new)** - the selection outline is a white wireframe box, the
   most computer-generated element on screen. A design decision, not an
   audit finding.

## Next action

**Deployment approval.** Nothing has been pushed; `main` is untouched at the
baseline. A Vercel preview is public to anyone holding the link, so it stays
blocked until the owner says otherwise in as many words.

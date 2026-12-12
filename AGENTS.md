# AGENTS.md — operating rules for this repository

This repository holds a **working** 3D product configurator for the Hühnerbaron
Hühnermobil Q0040. Work here is **enhancement of a running system**, never a
rebuild. Read this file before touching anything.

## Read order at the start of every phase or resumed session

1. `AGENTS.md` (this file)
2. `PROJECT_BRIEF.md`
3. `MASTER_CHECKLIST.md`
4. `CURRENT_STATE.md`
5. `DECISIONS.md`
6. `BASELINE_REPORT.md`
7. The implementation actually relevant to the phase
8. Confirm the approved phase with the owner before changing code

## Permanent project restrictions

These hold for every phase, with no expiry.

- Do not rebuild the application from scratch.
- Do not replace the existing technology stack without explicit approval.
- Do not discard existing Blender scripts.
- Do not alter researched product dimensions for aesthetic reasons.
- Do not change mechanical hinge positions without verified evidence.
- Do not break the existing geometry manifest contract.
- Do not remove existing configuration options.
- Do not break existing share URLs.
- Do not remove German or English support.
- Do not invent prices.
- Do not convert unknown prices to zero.
- Do not remove `confirmed` flags or `_source` references.
- Do not resolve contradictory product specifications by guessing.
- Do not introduce Shopify integration.
- Do not introduce a production backend.
- Do not introduce real checkout or payments.
- Do not modify the live Hühnerbaron or BioGreen website.
- Do not commit third-party reference photography that `.gitignore` excludes.
- Do not push to `main`. Work on `enhancement/premium-3d-experience`.
- Do not overwrite unrelated existing work.

## Protected components, and the contracts they carry

Changing any of these breaks something that was deliberately built. Touch only
with explicit approval, and only with evidence.

| Path | Contract that must survive |
| --- | --- |
| `blender/parts.py` | Researched dimensions (`BODY_X`, `BODY_Y`, `CLEAR_FRONT`, `CLEAR_BACK`, `FRAME_Y`, `SKID_LEN`, `LIFT`, `DRAWBAR_REACH`) come from `reference/spec-huehnerbaron-40.md`. `openings()` is the single source of every hinge and slide. |
| `blender/export.py` | Writes `coop_kit.glb` + `coop_kit.json` in one run, so geometry and manifest can never disagree. Zeroes every object's location so a staging lift cannot leak into the kit. |
| `configurator/public/models/coop_kit.json` | Manifest keys consumed by the app: `parts`, `base`, `lift`, `openings[]` (`part`, `host`, `label`, and either `pivot`+`axis`+`angle` or `travel`), `body`, `footprint`, `clear`, `drawbarReach`. |
| `configurator/src/logic/resolve.ts` | `BASE_PARTS`, option `replaces` semantics, `cutaway()`. Exactly one of `pop_hole_auto` / `auto_blank` in every configuration. |
| `configurator/src/logic/pricing.ts` | `null` is "auf Anfrage", never 0. `headline()` returns `request` when nothing is priced. |
| `configurator/src/logic/share.ts` | URL format `?c=<pack>.<running>.<opt-opt>`; a malformed code degrades to the default rather than throwing. |
| `configurator/src/data/product.json` | Per-line `confirmed` and `_source`; recorded source conflicts stay recorded. |
| `configurator/src/i18n/index.ts` | German and English, German default. Opening labels match `parts.openings()`. |
| `shoot_configurator.mjs`, `audit_configs.mjs`, `blender/audit.py` | The regression harness. Extend alongside; do not rewrite. |
| `configurator/src/logic/*.test.ts` | 48 tests. They may gain cases; they may not lose them. |

## Verified commands (all executed on 2026-12-13)

```bash
# app
cd configurator && npm install          # lockfile is authoritative
npm test                                 # vitest, 48 tests
npm run build                            # tsc --noEmit && vite build
npm run dev                              # http://localhost:5175

# visual regression (dev server must be running)
node shoot_configurator.mjs              # 13 states -> shots/
node qa/shot_url.mjs pro.skids.skirt 14-skids-skirt-side side

# geometry audit
node audit_configs.mjs                   # 192 configurations -> shots/configs.json
"/d/blender.exe" --background --factory-startup --python-expr \
  "import sys; sys.path.insert(0,'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/blender'); import audit; audit.run()"

# rebuild the kit after changing geometry
"/d/blender.exe" --background --factory-startup --python-expr \
  "import sys; sys.path.insert(0,'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/blender'); import parts, export; export.build_and_export('c:/Users/Hermes/OneDrive/Desktop/mobile-coops/configurator/public/models')"
```

Blender is **not** on PATH. It lives at `D:/blender.exe` (5.3.0). Chrome, used
by the Playwright harness, is at `C:/Program Files/Google/Chrome/Application/chrome.exe`.

## Evidence rules

- Never mark a checklist item complete without evidence: command output, a
  screenshot path, a test count, or a diff.
- Never claim a check passed unless it was actually executed in this session.
- A baseline comparison is screenshot against screenshot: `qa/baseline/` versus
  `qa/enhanced/`, same configuration, same camera preset, same viewport.
- Record every decision that changes what the product looks like or claims in
  `DECISIONS.md`, with the reason and the source.

## End of every phase

1. Review every requirement ID for the phase.
2. Validate the deliverables against the acceptance criteria.
3. Record evidence next to each ID in `MASTER_CHECKLIST.md`.
4. Re-run: `npm test`, `npm run build`, `node shoot_configurator.mjs`, and the
   geometry audit when geometry changed.
5. Update `CURRENT_STATE.md` and `DECISIONS.md`.
6. Report completed and incomplete requirements, with limitations and blockers.
7. **Stop and wait for approval before the next phase.**

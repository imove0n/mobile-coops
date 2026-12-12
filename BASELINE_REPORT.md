# BASELINE REPORT — verified condition of the existing application

**Verified:** 2026-12-13, by executing every check listed below. Nothing in this
report is taken from the provided summary without being re-checked against the
repository or a command's output.

**Baseline commit:** `47c374b40ab35d89c39f53452febaceed8839f86`
("Make the egg hatch chain actually connect the tray to the coop",
2026-12-08 18:31:57 +0800, Laurence Guzman)

**Branch for all enhancement work:** `enhancement/premium-3d-experience`,
created from that commit. `main` is untouched.

**Working tree at baseline:** clean. `git status --porcelain` empty, `git stash
list` empty. No uncommitted user work existed, so none was at risk.

---

## 1. Environment

| Tool | Result |
| --- | --- |
| OS | Windows 10 Pro 19045 |
| Node.js | v24.18.0 |
| npm | 11.16.0 |
| Python (system) | 3.14.7 |
| Blender | **5.3.0** at `D:/blender.exe` — not on PATH, not in Program Files |
| Blender MCP | addon installed (`…/Blender/5.3/scripts/addons/blender_mcp.py`) but **no MCP server connected in this session**; Blender was driven headless via `--background` instead, which worked |
| Browser automation | `playwright-core` 1.65.2 at repo root, driving system Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe` (the Playwright cache has firefox only — the harness does not use it) |
| Vercel CLI | 59.5.0 installed (unused in this phase) |
| Git remote | `origin https://github.com/imove0n/mobile-coops.git` |
| npm registry | reachable (`npm ping` 238 ms) |
| Dependencies | `npm install` → "up to date" against the existing lockfile; 16 direct packages, tree consistent |

---

## 2. The provided summary, checked claim by claim

| Claim in the brief | Verdict | Evidence |
| --- | --- | --- |
| Research from 21 Hühnerbaron pages | **Confirmed** | 21 non-comment URLs in `urls.txt` |
| 793 reference photographs, excluded from Git | **Confirmed, count differs** | 797 image files, 826 files, 275 MB under `reference/`; only 3 `.md` files are tracked |
| Written specification and accessory research | **Confirmed** | `reference/spec-huehnerbaron-40.md` (17 KB), `reference/addons.md` (4.4 KB) |
| Blender geometry in `blender/parts.py` | **Confirmed** | 1,906 lines, 44 `part_*`/helper functions |
| 31 modelled components | **Confirmed** | Blender build printed "31 parts: …"; manifest `parts[]` has 31 entries |
| glTF export pipeline and manifest | **Confirmed** | `blender/export.py` writes `coop_kit.glb` + `coop_kit.json` in one run |
| ~124 KB geometry kit | **Confirmed** | `coop_kit.glb` = 125,640 bytes (122.7 KiB), Draco-compressed |
| React 19 / Vite 6 / R3F / three / Zustand / Tailwind / Vitest | **Confirmed** | react 19.3.1, vite 6.4.6, @react-three/fiber 9.8.2, drei 10.7.9, three 0.178.0, zustand 5.1.0, tailwind 4.3.5, vitest 3.2.7 |
| Three equipment packs | **Confirmed** | Starter / Pro / Elite in `product.json` |
| Two running gear configurations | **Confirmed** | skids / wheels (+ drawbar) |
| Five configuration options | **Confirmed** | skirt, autoPopHole, largeDoor, solar, nestSlider |
| 192 reachable configurations | **Confirmed** | `audit_configs.mjs`: "192 configurations, 128 distinct part sets" (3 × 2 × 2⁵) |
| German and English | **Confirmed** | `src/i18n/index.ts`, German default, English fallback |
| Existing mechanical animations | **Confirmed** | 6 openings in the manifest: door, door_large, egg hatch, manual pop hole, nest lid (hinges) and the driven pop hole (slide) |
| Interior visualization mode | **Confirmed** | `cutaway()` + the `inside` camera preset; roof and solar hidden, 14 parts ghosted |
| Configuration sharing via readable URL | **Confirmed** | `?c=pro.wheels.skirt-largeDoor`; harness ended on `?c=elite.wheels.largeDoor-skirt` |
| 48 passing tests across four files | **Confirmed** | openings 10, share 11, pricing 10, resolve 17 |
| Browser screenshot automation | **Confirmed** | `shoot_configurator.mjs`, 13 states |
| Geometry collision auditing | **Confirmed** | `blender/audit.py`, BVH, executed this session |
| Honest pricing, `null` not zero, `confirmed` flags and sources | **Confirmed** | `pricing.ts` + `product.json`; `headline()` returns `request` when nothing is priced |

Nothing in the brief was found to be false. The only correction is the image
count: **797**, not 793.

---

## 3. Baseline checks executed

### 3.1 Tests — PASS
```
npm test  →  vitest 3.2.7
  src/logic/openings.test.ts   10 tests
  src/logic/share.test.ts      11 tests
  src/logic/pricing.test.ts    10 tests
  src/logic/resolve.test.ts    17 tests
  Test Files 4 passed (4) | Tests 48 passed (48)  in 382 ms
```

### 3.2 Production build — PASS
```
npm run build  →  tsc --noEmit  (clean)  &&  vite build
  608 modules transformed
  dist/index.html                 0.67 kB │ gzip   0.42 kB
  dist/assets/index-DHTPAtaT.css 20.40 kB │ gzip   4.80 kB
  dist/assets/index-Kjc-blFd.js   1,229.09 kB │ gzip 345.96 kB   ← over Vite's 500 kB warning
  built in 3.65 s
```

### 3.3 Dev server and screenshot harness — PASS
Dev server answered on `http://localhost:5175` in 54 ms.
```
node shoot_configurator.mjs
  13 shots written
  console errors: none
  404s: none
```
Thirteen states: default (Pro + wheels), skids, Elite with solar and driven pop
hole, everything on, front, side, inside, inside on skids, everything open,
open from the side, open inside, closed again, and the summary panel.

**Baseline screenshots: `qa/baseline/` (13 from the harness + 2 evidence shots).**

### 3.4 Configuration enumeration — PASS
```
node audit_configs.mjs
  192 configurations, 128 distinct part sets   →  shots/configs.json
  lifts present: 0 (skids) and 0.17 m (wheels)
  parts per configuration: 20 min, 26 max
```

### 3.5 Geometry collision audit — EXECUTED, PASS with one flag
```
D:/blender.exe --background --factory-startup --python-expr "… import audit; audit.run()"
  31 parts built
  192 configurations, 456 co-visible pairs, 6 leaves
  UNEXPECTED INTERSECTIONS: 0
  GROUND CLEARANCE
    -0.060  skirt   elite.skids.skirt  <-- BELOW GROUND   (and 5 further skids+skirt cases)
```
Every leaf was swept through its whole travel in 8 steps against every part that
can be on the coop with it. No clash outside the 39 pairs listed as expected by
design.

---

## 4. Current visual appearance

Recorded in `qa/baseline/`. In short: a correct, clean, well-lit technical
render. Dark olive panels, galvanised steel, a flat olive ground plane, a grey
sky-coloured background with fog, one sun plus a cool fill, `RoomEnvironment`
reflections at 0.35 intensity, and a soft contact shadow. The UI is a white
translucent top bar, a right rail of choices, and centred view/open controls.

Interaction verified by the harness: parts show and hide per configuration, the
coop lifts 0.17 m onto its wheels, four things open and shut again, the interior
view ghosts the walls and removes the roof, and the configuration round-trips
through the URL.

---

## 5. Findings — pre-existing, recorded, NOT fixed in Phase 00

| ID | Finding | Evidence | Severity |
| --- | --- | --- | --- |
| **B-01** | The predator skirt reaches **60 mm below the ground plane** in all **48** skids-plus-skirt configurations. On wheels the 0.17 m lift hides it; on skids it is buried. Invisible in the current renders because the ground plane is opaque, which is exactly why it survived. | `audit.run()` ground-clearance table; `qa/baseline/14-skids-skirt-side.png` vs `15-wheels-skirt-side.png` | Geometry — must be settled before any enhancement that makes the ground reflective or semi-transparent |
| **B-02** | One 1,229 kB JavaScript chunk (346 kB gzip), no code splitting. Vite warns. three.js and drei dominate. | `npm run build` output | Performance — matters once the scene gets heavier |
| **B-03** | `configurator/public/draco/draco_encoder.js` (954 KB) is published in `dist/` but never loaded: the app only decodes. | `ls dist/draco`, `useKit.ts` uses `DRACOLoader` decode only | Payload hygiene |
| **B-04** | `src/scene/useKit.ts` docstring says "all 17 parts (60 KB with Draco)". The kit is 31 parts and 123 KB. | file header vs manifest | Documentation drift only |
| **B-05** | `blender/audit.py` has a stated blind spot: parts are joined before export, so a clash **inside** one part is invisible to the audit. | `audit.py` module docstring | Known limit of the safety net |
| **B-06** | `reference/catalogue.json`, `spec-table.txt`, `site-links.txt` and `page-text.txt` are cited by the committed research notes but are **not tracked** (`.gitignore` keeps only `*.md` under `reference/`). A fresh clone cannot resolve those citations. | `git ls-files reference` | Reproducibility |
| **B-07** | Pricing is deliberately incomplete: 5 of 5 options, the wheels and the Elite pack are `null` / "auf Anfrage"; almost every line is `confirmed: false`; two source conflicts (hens 40/26 vs 45/33, price 7.999 € vs ab 7.499 €) are recorded and unresolved. | `product.json` | **Not a defect.** Commercial input owed by BioGreen. Must stay honest. |
| **B-08** | `renders/` is empty and `shots/` is gitignored, so no visual history survives a clone. `qa/baseline/` now fixes this for the enhancement work. | directory listing | Process |

---

## 6. What must remain intact

The protected-component table in `AGENTS.md` is the authoritative list. The four
contracts most likely to be broken by a visual enhancement:

1. **The manifest contract.** The app reads hinges, lift and dimensions from
   `coop_kit.json`. Any Blender change must be re-exported by `export.py` in the
   same run that builds the geometry, never hand-edited.
2. **Pair integrity.** Every opening is a surround plus a leaf, added and removed
   together; exactly one of `pop_hole_auto` / `auto_blank` is always present.
3. **Honest pricing.** `null` ≠ 0, and an all-unpriced basket says so in words.
4. **Share URLs.** Existing links such as `?c=pro.wheels.skirt-largeDoor` must
   keep resolving to the same configuration.

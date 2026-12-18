# MASTER CHECKLIST

Every requirement carries a unique ID. An item is marked complete only with
evidence recorded beside it. Phases beyond 00 are **proposed** and do not start
until the owner approves them.

Status key: `[ ]` not started · `[~]` in progress · `[x]` complete, evidenced ·
`[!]` blocked · `[-]` dropped by decision (reason in `DECISIONS.md`)

---

## PHASE 00 — Existing project audit, protection and persistent memory

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P00-R01 | Inspect environment: directory, repo, remote, branch, tree, history, Node, npm, Python, Blender, Blender MCP, browser automation, Vercel | `[x]` | `BASELINE_REPORT.md` §1 |
| P00-R02 | Record the exact baseline commit hash | `[x]` | `47c374b40ab35d89c39f53452febaceed8839f86` |
| P00-R03 | Check for uncommitted user changes and preserve them | `[x]` | `git status --porcelain` empty; `git stash list` empty |
| P00-R04 | Create branch `enhancement/premium-3d-experience`; leave `main` untouched | `[x]` | `git branch --show-current` |
| P00-R05 | Record the original application and asset structure | `[x]` | `BASELINE_REPORT.md` §2; 53 tracked files listed |
| P00-R06 | Read and understand research, Blender build, export, manifest, app logic, state, pricing, i18n, camera, animation, interior view, share, tests, harnesses | `[x]` | `BASELINE_REPORT.md` §2 and §6; protected-component table in `AGENTS.md` |
| P00-R07 | Verify the provided summary claim by claim rather than assuming it | `[x]` | `BASELINE_REPORT.md` §2 — one correction (797 images, not 793) |
| P00-R08 | Install dependencies from the existing lockfile | `[x]` | `npm install` → "up to date in 802 ms" |
| P00-R09 | Run the existing application | `[x]` | dev server answered 200 on :5175 |
| P00-R10 | Run the existing tests | `[x]` | 48 passed / 4 files |
| P00-R11 | Run the production build | `[x]` | tsc clean, 608 modules, 1,229.09 kB JS |
| P00-R12 | Run the existing screenshot harness | `[x]` | 13 shots, 0 console errors, 0 404s |
| P00-R13 | Run the geometry audit, or document the blocker | `[x]` | Blender 5.3.0 headless: 0 unexpected intersections; ground-clearance flag B-01 |
| P00-R14 | Record asset sizes | `[x]` | `BASELINE_REPORT.md` §2 and §3.2 |
| P00-R15 | Capture the current visual appearance before any change | `[x]` | `qa/baseline/*.png` (15 files) |
| P00-R16 | Record animation behaviour | `[x]` | 6 openings; open/close round trip in shots 09–12 |
| P00-R17 | Create persistent project memory files | `[x]` | `AGENTS.md`, `CLAUDE.md`, `PROJECT_BRIEF.md`, `MASTER_CHECKLIST.md`, `CURRENT_STATE.md`, `DECISIONS.md`, `BASELINE_REPORT.md` |
| P00-R18 | Create `prompts/`, `qa/baseline/`, `qa/enhanced/`, `enhancement-notes/` | `[x]` | directories present |
| P00-R19 | Preserve existing repository instructions | `[x]` | none existed at root; `configurator/README.md` untouched |
| P00-R20 | Leave original engineering intact | `[x]` | no file under `blender/`, `configurator/src/`, or the harnesses was modified — see `git status` |
| P00-R21 | Present the baseline report and wait for approval | `[~]` | this hand-off |

---

## PHASE 01 — Product research and existing-experience audit

Scope as set by the owner on 2026-12-13. (The speculative "Phase 01 — materials"
listed here before has been renumbered; see `DECISIONS.md` D-007.)

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P01-R01 | Read all persistent project files; confirm the approved phase | `[x]` | Phase 00 approved by the owner directing Phase 01 |
| P01-R02 | Review the existing written research rather than repeating it | `[x]` | `spec-huehnerbaron-40.md` (333 lines), `addons.md`, `urls.txt` (21 pages), `grab_coop.mjs`, `grab_pages.mjs` — no page re-fetched |
| P01-R03 | Establish which specifications are verified and which are unresolved | `[x]` | `PRODUCT_UNDERSTANDING.md` §3–§5 |
| P01-R04 | Confirm whether the original reference images are available | `[x]` | 797 images present locally under `reference/`, correctly untracked. None redistributed, none committed |
| P01-R05 | Verify the component list against the repository | `[x]` | `PRODUCT_UNDERSTANDING.md` §2 — all 23 named components map onto the 31 parts |
| P01-R06 | Identify material and visual characteristics from references | `[x]` | `MATERIAL_REFERENCE.md` §1, 18 surfaces, each citing a photograph |
| P01-R07 | Open and explore the running application | `[x]` | 12 new states captured at three viewports; dev server driven through Chrome |
| P01-R08 | Inspect loading, default, packs, running gear, options, views, interior, animations, share, pricing, language, desktop and mobile | `[x]` | `qa/baseline/20-…` to `31-…`; `UX_AUDIT.md` §1–§3 |
| P01-R09 | Capture screenshots of representative configurations | `[x]` | `qa/baseline/` now 27 shots; `qa/shot_experience.mjs` reproduces the set |
| P01-R10 | Distinguish actual defects from optional enhancements | `[x]` | `UX_AUDIT.md` — 8 defects (UX-01…08), 10 opportunities (UX-09…18) |
| P01-R11 | Preserve the documented commercial discrepancies | `[x]` | `PRODUCT_UNDERSTANDING.md` §6; both capacity figures and both prices intact; no price invented |
| P01-R12 | Rank enhancements by value, visual impact, effort and regression risk | `[x]` | `ENHANCEMENT_OPPORTUNITIES.md` §1, 18 items scored; §2 orders them into six blocks |
| P01-R13 | Make no unnecessary implementation changes | `[x]` | `git status`: no existing source file modified; additions only |
| P01-R14 | Update the persistent project files | `[x]` | this file, `CURRENT_STATE.md`, `DECISIONS.md` |
| P01-R15 | Present and wait for approval | `[~]` | hand-off at the end of Phase 01 |

---

## PHASE 02 — Premium experience design blueprint

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P02-R01 | Read the persistent files; confirm Phase 01 approved | `[x]` | Phase 01 approved by the owner directing Phase 02 |
| P02-R02 | Define the design philosophy, with the two failure modes named | `[x]` | `DESIGN_BLUEPRINT.md` §1 |
| P02-R03 | Use the **actual** brand references; invent no guideline | `[x]` | §2 — `#ED1B24`, `#282A2C`, `#363D43`, `#FFFFFF`, Montserrat, all read out of the captured theme; product colours sampled from the photographs; payment-widget colours explicitly excluded |
| P02-R04 | Define the ten-step customer journey against existing mechanisms | `[x]` | §3 — each step mapped to the code that already carries it |
| P02-R05 | Define the interface: header, viewer, panel, pack/running/accessory cards, contextual descriptions, camera controls, interior mode, hotspots, summary, pricing, review, share, mobile | `[x]` | `UI_BLUEPRINT.md` §1–§6 with wireframes for desktop, tablet and phone |
| P02-R06 | Define the 3D strategy: materials, textures, lighting, contact shadows, framing, animation presentation, highlighting, interior, optional exploded view | `[x]` | `3D_ENHANCEMENT_PLAN.md` §2–§10 |
| P02-R07 | State which improvements need no Blender change | `[x]` | `3D_ENHANCEMENT_PLAN.md` §1 — everything essential except B-01 is renderer-only |
| P02-R08 | Document how each protected system is preserved and verified | `[x]` | `PROTECTED_SYSTEMS.md` §1–§10, with a violation definition and a detector for each |
| P02-R09 | Separate essential from optional; keep the demo-only scope | `[x]` | `DESIGN_BLUEPRINT.md` §5; E-19…E-23 added in `ENHANCEMENT_OPPORTUNITIES.md` §4 |
| P02-R10 | Produce wireframes or lightweight mockups | `[x]` | `UI_BLUEPRINT.md` §1, §3 |
| P02-R11 | Update the checklist with uniquely identified enhancement requirements | `[x]` | Phases 03–09 below, every requirement carrying its E-id |
| P02-R12 | Make no implementation change | `[x]` | `git status`: documentation only |
| P02-R13 | Present the blueprint and wait for approval | `[~]` | hand-off at the end of Phase 02 |

---

## PHASE 03 — Blender asset visual enhancement

Scope as set by the owner. Materials only; no geometry touched.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P03-R01 | Read the persistent files; confirm Phase 02 approved | `[x]` | Phase 02 approved by the owner directing Phase 03 |
| P03-R02 | Inspect the asset pipeline: parts, export, manifest, materials, mesh names, transforms, animation metadata, audit | `[x]` | `qa/materials/MATERIAL_ENHANCEMENT.md` §1; material-usage map showing one `zinc` serving 15 roles |
| P03-R03 | Inspect the model in Blender | `[x]` | Driven headless — **Blender MCP is not connected to this session**, so `--background --factory-startup` was used, which is reproducible and leaves no editor state |
| P03-R04 | Decide the enhancement route | `[x]` | §1 — Blender script for values, a separate material module for structure, renderer deferred, textures blocked by M-02 |
| P03-R05 | Preserve the reproducible pipeline; no hand edits that vanish on rebuild | `[x]` | `materials.build()` ← `parts.M()` ← `build_all()` ← `export.build_and_export()` |
| P03-R06 | Improve the listed components' materials from verified references | `[x]` | §2 — four galvanising grades, floor, perches, grid, lining, glazing, PV, tank, tyre, mouldings |
| P03-R07 | No excessive weathering, dirt or unsupported decoration | `[x]` | §8 — none added; the references show a new product |
| P03-R08 | Prefer material over mesh change; document and request approval for any geometry change | `[x]` | M-02 raised as a **proposal**, not applied |
| P03-R09 | Preserve naming and manifest contracts | `[x]` | 31 part names identical; manifest diff is `kitBytes` only |
| P03-R10 | Export optimised browser-compatible assets | `[x]` | GLB + Draco, 127,676 B, no textures, loads with 0 console errors |
| P03-R11 | Keep originals recoverable; save editable sources | `[x]` | Git history holds the prior kit and `.blend`; `.blend` re-saved, 32 objects verified identical |
| P03-R12 | Record asset sizes before and after | `[x]` | §4 — 125,640 → 127,676 B (+1.6%) |
| P03-R13 | Render the nine required views, before and after | `[x]` | `qa/materials/1…9-*-before.png` and `-after.png` |
| P03-R14 | Compare against baseline and the product references | `[x]` | §5 with measured deltas; §6 for the browser |
| P03-R15 | Re-run the geometry collision audit | `[x]` | 192 configs, 456 pairs, 6 leaves, **0 unexpected intersections** |
| P03-R16 | Verify no geometry regression | `[x]` | Audit identical to baseline; manifest unchanged; 48 tests pass |
| P03-R17 | Save evidence in `qa/materials/` | `[x]` | 18 renders, 4 browser shots, this report |
| P03-R18 | Update persistent project files | `[x]` | this file, `CURRENT_STATE.md`, `DECISIONS.md` |
| P03-R19 | Show actual visual comparisons and wait for approval | `[x]` | approved by the owner |
| P03-R20 | **Bevel every arris** — approved separately after Phase 03 closed | `[x]` | 1.5 mm / 1 segment / 35° in `join_part`; mesh and grid skipped on a cost argument; 7,848 → 23,010 faces; kit 127,676 → 274,620 B; audit **456 pairs, 0 unexpected**; `qa/showcase/sharp/` vs `qa/showcase/beveled/` |

---

## PHASE 04 — Premium web 3D rendering

Most of this brief was already delivered in Blocks B and C; this phase audited
it honestly and closed the genuine gaps. Report:
`enhancement-notes/phase-04-viewer.md`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P04-R01 | Confirm Phase 03 approved; preserve the R3F/three architecture | `[x]` | No dependency added, no viewer rewrite; `scene/` only |
| P04-R02 | Studio environment, key/fill, reflections, contact shadows, exposure, tone mapping, material response | `[x]` | **Already delivered, Block B** — §1 of the report maps each line to what exists |
| P04-R03 | Licensed or original environment assets | `[x]` | Generated in code (`scene/environment.ts`); nothing fetched, nothing licensed-in |
| P04-R04 | No gaming lighting, darkness or bloom | `[x]` | No post-processing chain at all |
| P04-R05 | Framing, orbit, predefined views incl. Innen, smooth transitions, component focus | `[x]` | **Already delivered, Blocks B and C** |
| P04-R06 | Zoom behaviour and camera limits | `[x]` | Limits derived from the fitted distance (0.34×–2.4×) instead of two constants |
| P04-R07 | Reset view | `[x]` | `reset-view` control; distinct from the header's configuration Reset. `qa/viewer/v12`–`v14` |
| P04-R08 | Fullscreen where practical | `[x]` | `fullscreen` control, hidden where the browser has no Fullscreen API |
| P04-R09 | Accessible labels, German and English | `[x]` | `title` + `aria-label` from i18n on every viewer control; `qa/viewer/v16` |
| P04-R10 | Framing accommodates every configuration; nothing clipped | `[x]` | `qa/viewer/v01`–`v08`, including the deployed drawbar and skids |
| P04-R11 | Live geometry updates; no scene reload; animations and logic preserved | `[x]` | `qa/viewer/v09`–`v11`: everything open, open inside, shut again |
| P04-R12 | Adaptive quality; avoid large textures | `[x]` | DPR drops to 1 while dragging; phone shadow map 1024; **no textures at all** |
| P04-R13 | Measure the performance impact | `[x]` | 184.4 / 86.5 fps at 6× throttle, draw calls flat at 247 — *better* than Block C despite 3× the geometry |
| P04-R14 | Run the existing tests | `[x]` | **48 passed**; 192 configurations; collision audit clean |
| P04-R15 | Evidence in `qa/viewer/` | `[x]` | 16 states, **0 console errors, 0 404s** |
| P04-R16 | Update persistent files; wait for approval | `[~]` | this hand-off |

---

## PHASE 05 — Premium customer-facing interface

Report: `enhancement-notes/phase-05-interface.md`. Evidence: `qa/interface/`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P05-R01 | Keep React, Vite, Zustand and the existing stack | `[x]` | No dependency added; no engine replaced |
| P05-R02 | Desktop layout: header, persistent viewer, scrollable panel, product name, all three selections, contextual descriptions, pricing status, review, share | `[x]` | `ui/Header.tsx`, `ui/OptionsPanel.tsx`, `ui/PriceRail.tsx`; `qa/interface/i01` |
| P05-R03 | 3D stays the main visual focus | `[x]` | Viewer keeps ~75% of a 1440 desktop; the phone sheet is collapsed on arrival |
| P05-R04 | Product cards: name, visual reference, description, selected state, availability, price, on-request | `[x]` | `ui/Card.tsx`; all seven on every card |
| P05-R05 | Original renders where third-party imagery cannot be redistributed | `[x]` | `blender/render_cards.py` → 10 WebP, **118 KB**, lazy-loaded |
| P05-R06 | No nonfunctional decorative controls | `[x]` | Every control drives the store; no ornament added |
| P05-R07 | Brand-inspired design language; no glassmorphism, gradients or dashboard styling | `[x]` | Tokens in `index.css` quoted from the captured theme; `backdrop-blur` removed app-wide, floating controls included |
| P05-R08 | German default, English complete, no hardcoded labels | `[x]` | 14 keys added in both; `qa/interface/i07`, `i08` |
| P05-R09 | Mobile: viewer, options, interior, price, review, share all reachable; gestures do not fight scrolling | `[x]` | `m1`–`m5`; `overscroll-behavior: contain` on the scroller, `touch-action: none` on the canvas |
| P05-R10 | Use the existing configuration state; no second engine; share semantics and pricing logic unchanged | `[x]` | Every card calls `setPack`/`setRunning`/`toggleOption`; each selection asserted against the **share URL** |
| P05-R11 | Test every selection control | `[x]` | `qa/shot_interface.mjs`: **17 checks, 0 failures** |
| P05-R12 | Viewer stays synchronised with configuration | `[x]` | URL assertions plus the camera's focus move on every change |
| P05-R13 | Existing tests pass | `[x]` | **48 passed**; 192 configurations; all three older harnesses still pass |
| P05-R14 | Evidence in `qa/interface/`; update persistent files | `[x]` | 14 shots, 0 console errors, 0 404s |
| P05-R15 | Wait for approval | `[~]` | this hand-off |

---

## PHASE 06 — Interactive component exploration

Report: `enhancement-notes/phase-06-interactions.md`. Evidence: `qa/interactions/`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P06-R01 | Data-driven hotspots from real identifiers and positions | `[x]` | `scene/components.ts` + kit bounds + `manifest.openings`; no coordinate typed into the app |
| P06-R02 | Verify the actual supported components | `[x]` | 20 components; **the bell drinker is not one** — it is modelled inside `water_tank` and is named in its description |
| P06-R03 | Only show hotspots for components in the current configuration | `[x]` | 8 configuration checks in `qa/shot_interactions.mjs`, all passing |
| P06-R04 | Select: highlight, camera move, name, description, configuration info, open/close | `[x]` | `ui/ComponentDetail.tsx`; `x5`, `x6-*`, `x8` |
| P06-R05 | Dismiss and return to normal exploration | `[x]` | ✕ and Escape; `dismissed: 0` |
| P06-R06 | Avoid excessive simultaneous labels | `[x]` | Dots only; the name appears on hover, focus or selection |
| P06-R07 | No hotspots through opaque walls, except in interior mode | `[x]` | Mesh-only occlusion, 0.25 m tolerance, transparent materials ignored |
| P06-R08 | Preserve the existing animations; verify the list | `[x]` | Six, from the manifest: two door variants, egg hatch, manual flap, driven slide, nest lid |
| P06-R09 | No invented motion; no mechanism the configuration lacks | `[x]` | Open/close offered only where the manifest has a hinge **and** the leaf is on the coop |
| P06-R10 | Subtle highlighting; no permanent material change; removed on exit | `[x]` | Outline box; materials untouched |
| P06-R11 | Test every hotspot and every animation through full travel, twice | `[x]` | **29 checks, 0 failures** |
| P06-R12 | Run the existing animation and geometry checks | `[x]` | 48 tests; 192 configurations; no geometry changed, so the collision audit stands |
| P06-R13 | German and English labels | `[x]` | 40 keys added in both; `x9` |
| P06-R14 | Evidence in `qa/interactions/`; update persistent files | `[x]` | this hand-off |

---

## PHASE 07 — Immersive interior exploration

Report: `enhancement-notes/phase-07-interior.md`. Evidence: `qa/interior/`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P07-R01 | Preserve the working interior system | `[x]` | `cutaway()` unchanged and still tested; one export added |
| P07-R02 | Roof visibility transition; controlled wall transparency | `[x]` | One scalar over ~300 ms; four material properties moved together. `i1`–`i3` |
| P07-R03 | Clearer interior controls and a clear way back | `[x]` | Interior toolbar with an explicit "Außenansicht" button |
| P07-R04 | Interior hotspots, highlighting, contextual descriptions | `[x]` | Delivered in Phase 06 and preserved; `i5` |
| P07-R05 | Presentation-only visibility; configuration untouched | `[x]` | `exploded` and the fade are view state; nothing reaches `Config` |
| P07-R06 | Expose the relevant interior equipment | `[x]` | Nest, lid, egg hatch, grid, perches, feeder, tank, pop holes, lever/slider |
| P07-R07 | Do not invent interior equipment | `[x]` | **Bell drinker** is inside `water_tank`; **interior lamp is not modelled** — neither is faked |
| P07-R08 | Selecting: focus, highlight, purpose, inclusion, mechanical action | `[x]` | `ComponentDetail`; `i5`, `i7` |
| P07-R09 | German and English | `[x]` | All new strings in both |
| P07-R10 | Exploded view: temporary transforms, exact restore, labelled, manifest untouched | `[x]` | Wrapper-group offsets; labelled; `i8`; restore proved byte-identical |
| P07-R11 | Correct equipment appears; unselected does not | `[x]` | Nest slider ordered vs not, replacing the hand lever |
| P07-R12 | Transparent walls do not obstruct interaction | `[x]` | The feeder, behind glass, takes a click |
| P07-R13 | Camera usable; animations keep working | `[x]` | Orbit, reset, and the nest lid opened and closed inside |
| P07-R14 | Returning to exterior restores the original scene | `[x]` | **Byte-identical screenshot** before and after |
| P07-R15 | Existing tests functional; evidence saved; files updated | `[x]` | 48 tests, 192 configurations, five harnesses clean |

---

## PHASE 08 — Configuration experience and commercial accuracy

Report: `enhancement-notes/phase-08-configuration.md`. Evidence: `qa/configuration/`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P08-R01 | Preserve the Zustand state, packs, running gear, options, rules, coverage, share format | `[x]` | No engine file touched; `audit_configs.mjs` still reports **192 configurations, 128 distinct part sets** |
| P08-R02 | Verify the configuration count against the baseline | `[x]` | 192, identical to Phase 00 |
| P08-R03 | Invent no new options | `[x]` | Five options, unchanged |
| P08-R04 | Feedback on pack, running gear, add, remove, incompatible, reset | `[x]` | Change notes since Block C; **reset now announced as a reset**; dependency flagged |
| P08-R05 | Make the selection ↔ model relationship obvious without excessive camera movement | `[x]` | Camera turns only when the changed part faces away (D-027) |
| P08-R06 | Preserve every pricing rule; null never zero; confirmed flags and sources kept | `[x]` | `pricing.ts` untouched; three edge cases asserted on the **rendered text** |
| P08-R07 | Floor + named on-request items; "on request" when nothing is priced; never a misleading zero | `[x]` | `c1`–`c3`; the zero case asserts no digit `0` appears |
| P08-R08 | Preserve the documented discrepancies: capacity, product price, collection price, window count | `[x]` | All four surfaced as notes; **nothing reconciled** |
| P08-R09 | Summary shows pack, running gear, accessories, included equipment, prices, unpriced, notes | `[x]` | `c4`, `c9` |
| P08-R10 | All information derived from existing state | `[x]` | `logic/notes.ts` is pure; **7 new tests** |
| P08-R11 | Keep readable links; copy, success feedback, restore; no backend | `[x]` | Format frozen; `share-contains` names the code; both malformed-link paths asserted |
| P08-R12 | Test pricing edge cases, share examples, representative configurations | `[x]` | **22 checks, 0 failures** |
| P08-R13 | Existing tests pass; German and English | `[x]` | **55 tests** (48 + 7); notes translated |
| P08-R14 | Evidence in `qa/configuration/`; update persistent files | `[x]` | this hand-off |

---

## PHASE 09 — Configuration review and presentation mode

Report: `enhancement-notes/phase-09-presentation.md`. Evidence: `qa/presentation/`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P09-R01 | Review showing the configured coop, name, pack, running gear, accessories, included equipment, prices, on-request items, notes, link | `[x]` | `ui/Summary.tsx`; `p5`, `p6`. On desktop it sits **beside** the coop |
| P09-R02 | All review data derived from actual state | `[x]` | Link asserted against the address bar; total asserted against the price rail |
| P09-R03 | Return to editing without losing selections | `[x]` | `continue-editing`; configuration intact afterwards |
| P09-R04 | Clearly-labelled quotation demonstration; nothing sent; no personal data; no Shopify/CRM/email | `[x]` | `quote-demo` tagged *Demonstration*; disclaimer asserted in both languages; **mail draft has no recipient**; no input fields exist |
| P09-R05 | Presets from valid existing configurations; no invented combinations | `[x]` | `logic/presets.ts` with **16 tests**; each asserted against its share URL |
| P09-R06 | Presenter controls: reset, presets, exterior, interior, animations, review, share | `[x]` | `ui/Presenter.tsx`, reached by a discreet icon |
| P09-R07 | Keep presentation controls discreet | `[x]` | One small icon; the panel only when asked for |
| P09-R08 | Optional showroom environment | `[-]` | **Not built, by decision**: BH-R02 is blocked until BE-R01 (the skirt's 60 mm below ground), and a believable ground is what would expose it |
| P09-R09 | `DEMO_SCRIPT.md` with a repeatable three-minute demonstration | `[x]` | Ten beats with timings, what to say, recovery table, and what not to claim |
| P09-R10 | Demo can be reset and repeated | `[x]` | `demo-reset` asserted to return the default |
| P09-R11 | No real sales integration | `[x]` | No backend, no cart, no checkout, no recipient, no stored field |
| P09-R12 | Evidence in `qa/presentation/`; update persistent files | `[x]` | **21 checks, 0 failures**; 76 tests; 192 configurations |

---

## PHASE 10 — Independent quality and regression audit

Deliverables: `qa/FINAL_AUDIT.md`, `qa/REGRESSION_REPORT.md`, `qa/BEFORE_AFTER.md`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| P10-R01 | Compare against the recorded baseline; inspect the diff for unintended changes | `[x]` | 48 files, +3,958/−434; protected contracts checked **by diff** |
| P10-R02 | Run the existing suite; do not weaken tests | `[x]` | 76/76; the four baseline files **unchanged by diff**, 48 of the tests still theirs |
| P10-R03 | Configuration audit incl. serialisation, restoration, share compatibility | `[x]` | 192/128; three URLs restored; both malformed paths asserted |
| P10-R04 | Geometry audit; no new unexplained intersections; nothing disabled | `[x]` | 456 pairs, 0 unexpected, skirt −0.060 — identical to baseline |
| P10-R05 | Visual audit with before/after comparisons | `[x]` | 25 pairs, 87–97% changed; `qa/BEFORE_AFTER.md` |
| P10-R06 | Commercial audit | `[x]` | `product.json` byte-identical; no checkout/CRM strings; no invented prices |
| P10-R07 | Performance audit; correct significant regressions | `[x]` | Draw calls flat on desktop; **the loading regression was found and fixed** |
| P10-R08 | Build, type and lint checks; assets present | `[x]` | `tsc` clean, build clean, all assets in `dist/`. **No linter is configured** — recorded, pre-existing |
| P10-R09 | Verdict per requirement with evidence; reopen where needed | `[x]` | 195 rows: 185 PASS, 3 OPEN, 4 BLOCKED, 1 MISSING, 2 OUT OF SCOPE. **BA-R01 and BA-R03 reopened and fixed** |
| P10-R10 | Produce the three audit documents; update persistent files | `[x]` | this hand-off |

---

## The remaining work — blocks, not phase numbers

Phase numbers now follow the owner's instructions as they arrive, so the
implementation work below is identified by **block letter** and keeps stable
IDs whatever slot it lands in (see `DECISIONS.md` D-014). Requirements come from
`enhancement-notes/ENHANCEMENT_OPPORTUNITIES.md` and the Phase 02 blueprint.
**None is approved.**

## BLOCK A — defects and quick wins

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| BA-R01 | German number formatting in the specification table | E-13 | `[x]` — **reopened and fixed in the Phase 10 audit**; the German summary now reads `2,4 × 2,3 × 2,4 m` |
| BA-R02 | Square the "Oben" camera preset | E-14 | `[x]` — closed in Block B: the preset needed an explicit up-vector, and that lives in the framing code |
| BA-R03 | Loading indicator tied to the kit, not the manifest | E-06 | `[x]` — **reopened and fixed in the Phase 10 audit**; a regression amplified by the 2.2× larger kit |
| BA-R04 | Phone summary sheet behaviour | E-15 | `[x]` — superseded by the Phase 05 sheet; `qa/interface/m4-phone-summary.png` |
| BA-R05 | Annotate the superseded figures in the research note | E-18 | `[ ]` |

## BLOCK B — the premium look  *(delivered 2026-12-13, approved start)*

| ID | Requirement | Enhancement | Status | Evidence |
| --- | --- | --- | --- | --- |
| BB-R01 | Material response applied app-side on top of the enhanced kit | E-01 | `[x]` | `src/scene/materials.ts`, profiles per material name; no base colour touched |
| BB-R02 | Teach the ghosting about already-transparent materials (M-01), then real glass | E-01 | `[x]` | Side → interior → side round trip is **pixel-identical** (0.00% moved). Glazing is alpha glass |
| BB-R03 | Lighting, tone mapping and environment; stays offline-capable | E-02 | `[x]` | `src/scene/environment.ts` — sky/horizon/ground gradient drawn on a canvas, PMREM'd. ACES Filmic, exposure 1.5. No network fetch |
| BB-R04 | Responsive camera framing per viewport and view | E-03 | `[x]` | Box-corner fit + free-area offset. Fixes UX-02 (phone) and UX-04 (top view roll). Two bugs found and recorded |
| BB-R05 | Re-shoot `qa/enhanced/` and compare | — | `[x]` | 25 states; 73–75% of pixels moved on every 3D state |
| BB-R06 | Frame rate measured before and after | — | `[x]` | `qa/perf-before.json`, `qa/perf-after.json`. Draw calls 247 → 247; interior @6× 83.6 → 83.7 fps |
| BB-R07 | Regression gate | — | `[x]` | 48 tests, clean build, 192 configurations, both harnesses 0 errors / 0 404s |

Report: `enhancement-notes/block-b-lighting.md`.

## BLOCK C — the product explains itself  *(delivered 2026-12-13, approved start)*

| ID | Requirement | Enhancement | Status | Evidence |
| --- | --- | --- | --- | --- |
| BC-R01 | Show what an option changed | E-05 | `[x]` | Named in a line, and the camera turns to the wall it is on **only if** that wall faces away. `qa/blockc/c3-change-note.png`, `c4-camera-turned.png` |
| BC-R02 | Name the interior fittings | E-07 | `[x]` | Six labels, both languages. `qa/blockc/c5-interior-labels.png` |
| BC-R03 | Eased camera moves, reduced-motion honoured | E-10 | `[x]` | 600 ms `easeInOutCubic`; first framing cuts; a drag cancels; `prefers-reduced-motion` cuts |
| BC-R04 | Component hotspots on the four openings, from the manifest | E-19 | `[x]` | Real buttons in a projected DOM overlay, with occlusion. `qa/blockc/c1-hotspots.png` — **extended to 20 components in Phase 06** |
| BC-R05 | Highlight reworked: outline, not emissive wash | E-01/UX-05 | `[x]` | White bounds outline, `depthTest` off. `qa/blockc/c2-outline-highlight.png` |
| BC-R06 | Presentation mode — a way of looking, never a configuration | E-20 | `[x]` | `qa/blockc/c6-presentation.png`; `presenting` lives beside `view`, never in `Config` |
| BC-R07 | No performance regression | — | `[x]` | First cut halved the frame rate and was fixed: 176.9 / 84.0 fps at 6× throttle, draw calls flat at 247 |

Report: `enhancement-notes/block-c-explains-itself.md`.

## BLOCK D — the commercial surface

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| BD-R01 | Interface hierarchy and premium presentation | E-04 | `[x]` — delivered as Phase 05 |
| BD-R02 | Enquiry route — no cart, no backend, no checkout | E-11 | `[x]` — delivered in Phase 09 as a labelled demonstration with no recipient |
| BD-R03 | Surface the capacity conflict honestly | E-12 | `[x]` — delivered in Phase 08, with the price conflict, the solar dependency and the window caveat |
| BD-R04 | Pricing tests and honesty rules provably unchanged | — | `[x]` — `pricing.ts` diff is one added helper; three edge cases asserted on rendered text |

## BLOCK E — ground and geometry

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| BE-R01 | Fix the skirt's 60 mm below-ground reach (B-01) | E-09 | `[ ]` |
| BE-R02 | Rebuild the kit and re-run the Blender audit; manifest contract intact | — | `[ ]` |
| BE-R03 | Ground and context for the coop to stand on | E-08 | `[ ]` |
| BE-R04 | **UVs and tileable maps for per-surface variation** (M-02) — mesh change, needs approval | — | `[ ]` |

## BLOCK F — housekeeping

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| BF-R01 | Code-split the bundle; drop the unused Draco encoder | E-16 | `[ ]` |
| BF-R02 | Accessibility pass | E-17 | `[ ]` |

## BLOCK G — regression and sign-off

| ID | Requirement | Status |
| --- | --- | --- |
| BG-R01 | All 48 existing tests pass, plus new ones | `[x]` — 76/76; the baseline four files untouched by diff |
| BG-R02 | All 192 configurations resolve; geometry audit clean | `[x]` — 192/128; 456 pairs, 0 unexpected |
| BG-R03 | `qa/enhanced/` matches `qa/baseline/` state for state | `[x]` — 25 pairs compared, 87–97% changed |
| BG-R04 | Pre-existing share URLs resolve identically | `[x]` — three asserted plus both malformed paths |
| BG-R05 | DE and EN both complete | `[x]` — 157 keys, none missing a language, no placeholder mismatch |
| BG-R06 | Pricing honesty rules provably unchanged | `[x]` — see BD-R04 |
| BG-R07 | Performance measured against the budget in `3D_ENHANCEMENT_PLAN.md` §12 | `[x]` — kit 274,620 B of 400 KB; `qa/BEFORE_AFTER.md` §3 |
| BG-R08 | Vercel preview — **only on explicit approval**; the URL is public to anyone holding it | `[ ]` |

## BLOCK H — optional presentation extras

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| BH-R01 | Exploded view, presentation-only | E-22 | `[x]` — delivered in Phase 07, labelled illustrative, restore proved byte-identical |
| BH-R02 | Outdoor showroom environment — blocked until BE-R01 lands | E-23 | `[ ]` |
| BH-R03 | Any further presentation effects, each separately approved | — | `[ ]` |

## BLOCK I — premium hotspot system and camera synchronisation

Added by the hotspot brief, after the photorealism programme. Branch
`experience/hotspot-system`, from `b32782b`. Evidence: `qa/hotspots/`,
report `enhancement-notes/hotspot-system.md`.

| ID | Requirement | Status |
| --- | --- | --- |
| BI-R01 | Root cause of the lag documented from the shipped build, not guessed | `[x]` — CSS `transform` transition at 150 ms, read out of `dist/`; second rAF loop; damping on by default |
| BI-R02 | World-space anchors separate from screen-space UI | `[x]` — anchors in kit space, buttons are DOM |
| BI-R03 | Buttons face the camera, keep screen-space size, never stretch or go elliptical | `[x]` — DOM, so by construction; 26 px measured at every angle |
| BI-R04 | Projection in the same render frame as the scene, matrices current | `[x]` — `Projector`, priority-0 `useFrame`; matrices refreshed before projecting |
| BI-R05 | No CSS transition on the projected position | `[x]` — chase 0.0 px over every sample, against 264.5 px before |
| BI-R06 | Pointer interactions disabled the instant a drag begins | `[x]` — 16 clickable markers mid-drag before, 0 after |
| BI-R07 | Markers fade out on camera movement; labels go with them | `[x]` — 100 ms fade; cleared in 59–65 ms |
| BI-R08 | Still hidden while damping runs on; not reliant on the `end` event | `[x]` — 7 markers up at 60 ms before, 0 after |
| BI-R09 | Stillness from actual camera movement thresholds | `[x]` — 0.3 px/frame of apparent movement, held 180 ms |
| BI-R10 | Covers drag, fast rotation, wheel, pinch, programmatic moves, reset, mode change | `[x]` — wheel and touch never cleared before; both now do |
| BI-R11 | No flicker when the camera is almost stationary | `[x]` — single threshold with a settle delay; 8 orbits sampled at five times each |
| BI-R12 | Occlusion: walls, roof, other solids, frustum, behind camera, absent equipment | `[x]` — unchanged rules, now run on settle only |
| BI-R13 | A component's own mesh never occludes its marker | `[x]` — 0.03 m stand-off, own-descendant test, 0.25 m tolerance |
| BI-R14 | Mode-specific rules: no exterior clutter inside, and none the other way | `[x]` — `outside` and `interior` flags, applied symmetrically |
| BI-R15 | Screen-space overlap resolved by deterministic priority | `[x]` — `logic/markers.ts`, 13 tests; closest pair 19 px before, 102 px after |
| BI-R16 | Stable IDs; no frame-to-frame priority switching | `[x]` — rank, then depth, then catalogue index; depth sampled on settle |
| BI-R17 | Minimum separation tuned in the 32–48 px range, adjusted for mobile | `[x]` — 40 desktop, 48 phone; 78 px measured on a phone |
| BI-R18 | Restrained marker design, 22–28 px, no pulsing, no large floating labels | `[x]` — 26 px disc, thin border, plus; 44 px touch target |
| BI-R19 | Label only on hover, keyboard focus or selection | `[x]` — measured at 60+ px wide on hover, collapsed otherwise |
| BI-R20 | `Bauteile anzeigen` / `Show components` toggle, both languages | `[x]` — asserted in a German and an English context |
| BI-R21 | Off means no markers, no labels, no invisible pointer targets | `[x]` — 0 elements; rotation still works |
| BI-R22 | Preference survives a change of view | `[x]` — store state, not reset by `setView` |
| BI-R23 | Configuration-aware; invalid selections removed | `[x]` — skids build asserted; selection cleared on option change and on mode change |
| BI-R24 | No React state per projected position per frame; objects reused | `[x]` — React renders only when the marker set changes |
| BI-R25 | No occlusion or overlap work while hidden | `[x]` — gated on `!moving` |
| BI-R26 | No significant performance cost | `[x]` — draw calls 287/304 unchanged; 64.2 fps inside at 6× both sides; bundle +0.32 % |
| BI-R27 | Sequential browser evidence during motion and after settling | `[x]` — 15 before/after pairs in `qa/hotspots/compare/` |
| BI-R28 | Existing tests pass; new ones added | `[x]` — 89, up from 76; all eight existing harnesses clean |
| BI-R29 | Contextual grouping of close components | `[ ]` — deliberately not built; a grouped marker would have to name something the product does not have |

## BLOCK J — immersive first-person interior

Branch `experience/hotspot-system`. Evidence: `qa/walkthrough/`, report
`enhancement-notes/interior-tour.md`, measurement `blender/viewpoints.py`.

| ID | Requirement | Status |
| --- | --- | --- |
| BJ-R01 | Existing camera architecture audited before adding to it | `[x]` — presets, OrbitControls, damping, cutaway, manifest, floor and ceiling heights, equipment positions |
| BJ-R02 | Three separate modes: exterior, cutaway, first person | `[x]` — `view` presets, `view === 'inside' && !walk`, `walk` |
| BJ-R03 | Existing cutaway preserved | `[x]` — `cutaway()` and its tests untouched; cutaway frame identical after a round trip |
| BJ-R04 | Camera position measured from the geometry, not chosen | `[x]` — plan occupancy map, 20 mm grid; one island, 0.07 m² at (0.458, 0.752) |
| BJ-R05 | Eye height realistic and inside the clear height | `[x]` — 1.60 m under 2.03 m of headroom; follows the roof, never raises it |
| BJ-R06 | Position relative to the floor, accounting for the lift | `[x]` — `lift + WALK.floor + WALK.eye`; published eye Y 2.020 on wheels |
| BJ-R07 | Clear of walls, doors, nest, feeder, tank, perches | `[x]` — 0.35 m clearance at the viewpoint, body radius 0.25 m |
| BJ-R08 | Exterior orbit controls disabled inside | `[x]` — `enabled={!walk}`; the two schemes can never both be live |
| BJ-R09 | Dedicated look controls, drag on desktop and touch | `[x]` — pointer events; a full-width drag turns the view 97° |
| BJ-R10 | No pointer lock required | `[x]` — not used at all |
| BJ-R11 | Field of view 65–75°, no fisheye, sensible near plane | `[x]` — 70°, zoom 48–78°, near left at 0.1 m (nearest fitting 0.29 m) |
| BJ-R12 | Camera cannot leave the interior | `[x]` — 32,000 px of drag in eight directions and a full zoom sweep: eye unchanged to the millimetre |
| BJ-R13 | Camera cannot zoom through surfaces | `[x]` — zoom changes the field of view only |
| BJ-R14 | Vertical look limited, no flip | `[x]` — ±72° measured at both stops |
| BJ-R15 | Roof, ceiling and solid walls restored inside | `[x]` — cutaway stands down; 59 % of the frame differs from the cutaway at the same point |
| BJ-R16 | No light leaking through solid walls | `[x]` — fill and rim hidden, hemisphere dropped, environment 1.0 → 0.20 |
| BJ-R17 | Interior readable, not dark and not washed out | `[x]` — walls 0.72–0.77, floor 0.47, 1 % clipped |
| BJ-R18 | The interior lamp behaves as configured equipment | `[x]` — light only when the `light` part is present; Starter ceiling 0.442 against Pro 0.733 |
| BJ-R19 | No invented lighting equipment | `[x]` — the two presentation sources are ambient and a point at the eye, both documented |
| BJ-R20 | Interior equipment reflects the configuration | `[x]` — no nest slider marker without the option; Starter names the missing lamp |
| BJ-R21 | Interior-specific hotspots, no exterior clutter | `[x]` — seven exterior components asserted absent |
| BJ-R22 | Markers hidden while looking, back when settled | `[x]` — 0 while dragging, back afterwards |
| BJ-R23 | Selecting a fitting describes it and offers its mechanism | `[x]` — panel opens; nest lid opened and shut, interior restored to 0 % changed |
| BJ-R24 | Camera never moved through walls to focus a component | `[x]` — `CameraRig` returns early while walking; the camera is fixed |
| BJ-R25 | Verified viewpoints only | `[x]` — one position, four measured headings; the sweep in §1 of the report is the argument |
| BJ-R26 | Persistent, clearly visible exit | `[x]` — panel button, view-bar toggle, any camera preset, and Escape |
| BJ-R27 | Exit restores the previous camera state without a reload | `[x]` — 0 % of the frame changed across one round trip and across three |
| BJ-R28 | Configuration changes while inside keep a valid camera | `[x]` — eye unchanged; the measurement includes every interior part of every option, and the mutually exclusive ones together |
| BJ-R29 | German and English complete | `[x]` — asserted in a German context: *Schnitt*, *Innenrundgang verlassen* |
| BJ-R30 | Desktop and mobile both work | `[x]` — 1440×900 and 390×844; touch drag turns the view and moves nothing |
| BJ-R31 | No state leaks between modes | `[x]` — three round trips, 0 % changed; the test hook is removed on exit |
| BJ-R32 | Existing tests and harnesses pass | `[x]` — 89 tests, 192 configurations, nine harnesses, 0 console errors |
| BJ-R33 | Demonstration recording | `[x]` — `qa/walkthrough/tour.webm` |

## BLOCK K — cinematic view transitions and viewer polish

Branch `experience/hotspot-system`. Evidence: `qa/transitions/`, report
`enhancement-notes/view-transitions.md`.

| ID | Requirement | Status |
| --- | --- | --- |
| BK-R01 | One selector, three modes, named as the brief names them | `[x]` — Außenansicht / Schnittansicht / Innenrundgang, asserted in both languages |
| BK-R02 | Simple recognisable icons, restrained | `[x]` — a closed coop, a coop with its roof lifted, a doorway with somebody in it |
| BK-R03 | Reachable on desktop and mobile | `[x]` — 1440×900 and 390×844; each row scrolls rather than spilling |
| BK-R04 | Entering hides hotspots and disables camera interaction | `[x]` — `anchorStore.frozen`; modes `disabled` while a move runs; 0 markers through every transition |
| BK-R05 | The previous camera position, orientation and target are saved | `[x]` — in a layout effect, before the first frame can move the camera |
| BK-R06 | A short cinematic transition | `[x]` — glide 828 ms measured; curtain 710 ms; both inside 600–1,000 |
| BK-R07 | Move toward the entrance only if the path is physically valid | `[x]` — five rays per leg, through the opening's own centre line |
| BK-R08 | Never animate the camera through solid geometry | `[x]` — the tested polyline, and the camera measured 0.001 m from it over 162 samples |
| BK-R09 | A fade where a continuous move would not be valid | `[x]` — `fade-in:door_leaf_3` with the door shut, `fade-in:cutaway-shell` from the cutaway |
| BK-R10 | Solid walls and roof restored on the way in | `[x]` — the cutaway stands down; lighting rigs cross-fade over the move |
| BK-R11 | The configuration is never changed by a mode change | `[x]` — share link and the whole price rail character-identical after a full tour |
| BK-R12 | Exiting restores the previous exterior or cutaway view | `[x]` — returns to the mode it was entered from; 0 % of the frame changed |
| BK-R13 | Hotspots revealed only once the camera settles | `[x]` — frozen for the whole move, then the existing 180 ms settle |
| BK-R14 | The discreet instruction, in both languages | `[x]` — "Drag to look around." / "Ziehen, um sich umzusehen." |
| BK-R15 | A reset-view control inside | `[x]` — heading and field of view both restored |
| BK-R16 | A viewpoint selector where there are several | `[x]` — there is one viewpoint (BJ-R25); the four measured headings stand in its place |
| BK-R17 | No intrusive tutorial overlay | `[x]` — one line in the tour panel, no modal, nothing to dismiss |
| BK-R18 | Hotspots hidden through transitions, animations, look, orbit, zoom, reset | `[x]` — the first five measured here, orbit and zoom in BI-R07/R10 |
| BK-R19 | Reduced motion respected | `[x]` — `fade-in:reduced-motion`, no glide, 90 ms against 240 |
| BK-R20 | Controls keyboard accessible with visible focus | `[x]` — focused, operated with Enter, brand-coloured focus ring on every control in the bar |
| BK-R21 | No camera control conflicts | `[x]` — OrbitControls `enabled={!walk}`; the look handlers refuse input while a glide runs |
| BK-R22 | No visual state leakage between modes | `[x]` — three round trips, 0 % changed; test hooks removed on exit |
| BK-R23 | Existing tests and harnesses pass | `[x]` — 89 tests, 192 configurations, eleven harnesses, 0 console errors |

## BLOCK L — independent interaction QA and deployment

Run against the **production build** (`vite preview`), not the dev server.
Evidence: `qa/stress/`, report `qa/stress/FINAL_QA.md`.

| ID | Requirement | Status |
| --- | --- | --- |
| BL-R01 | Rapid, repeated, abruptly reversed rotation | `[x]` — 36 reversals; chase 0.0 px |
| BL-R02 | No marker lag or chasing | `[x]` — 0.0 px, drawn against computed |
| BL-R03 | No markers during rapid movement | `[x]` — clear in 63 ms, 0 thereafter; a mid-rotation screenshot has none |
| BL-R04 | No markers while damping runs after the pointer lifts | `[x]` — 0 |
| BL-R05 | Wheel zoom and touch pinch | `[x]` — cleared in 58 ms; a pinch leaves them settled, not stuck away |
| BL-R06 | No overlapping markers | `[x]` — 54 px closest over 18 stops, markers 26 px; 18 of 18 stops had a pair to measure |
| BL-R07 | No flicker | `[x]` — **defect found and fixed**: 6 changes in 495 settled frames, now 0 |
| BL-R08 | No incorrect marker rotation | `[x]` — the position element's matrix is a pure translation |
| BL-R09 | No markers behind opaque surfaces | `[x]` — no interior fitting reachable from outside |
| BL-R10 | No invisible click targets | `[x]` — 0 hidden-but-clickable |
| BL-R11 | Correct restoration after settling | `[x]` — identical set through reset view; 1,055–1,072 ms after a brisk drag |
| BL-R12 | Look in every direction | `[x]` — six extreme sweeps; pitch held at ±72°, no roll |
| BL-R13 | Zoom toward walls | `[x]` — eight sweeps; field of view inside 48–78, eye unmoved |
| BL-R14 | Look at floor and ceiling | `[x]` — both solid; 0.4 % and 7.7 % against 31.7 % through the open door |
| BL-R15 | Exit through an open door | `[x]` — `glide-out` |
| BL-R16 | Change equipment while inside | `[x]` — camera unmoved, tour running, markers updated |
| BL-R17 | Switch running gear while inside | `[x]` — the eye follows the floor by exactly 0.170 m |
| BL-R18 | Switch modes repeatedly | `[x]` — twenty changes; still inside, still in the measured place |
| BL-R19 | Camera remains inside valid interior space | `[x]` — every probe returns `0.458, 2.020, 0.752` |
| BL-R20 | Roof and walls remain solid | `[x]` — BL-R14, and the cutaway stands down |
| BL-R21 | Windows and doors behave naturally | `[x]` — the open door reads 31.7 % outdoor; the glide only goes through one |
| BL-R22 | The nine named screenshots | `[x]` — `qa/stress/01`–`12` |
| BL-R23 | Existing test suite passes, unweakened | `[x]` — 89; no test deleted or relaxed |
| BL-R24 | Packs, running gear, options, animations, manifest, pricing, DE/EN, share links | `[x]` — 11 harnesses, all clean |
| BL-R25 | Configuration coverage preserved | `[x]` — 192 / 128, unchanged since Phase 00 |
| BL-R26 | Geometry audit where geometry changed | `[x]` — geometry byte-identical since `b32782b`; run anyway: 456 pairs, 0 unexpected |
| BL-R27 | Production build | `[x]` — clean; and the QA itself ran against it |
| BL-R28 | Deploy to a Vercel preview | `[ ]` — **blocked**: `vercel whoami` reports *Logged out*, `vercel login` is interactive, and no deployment has been approved |
| BL-R29 | Verify the deployed URL in a browser | `[ ]` — blocked by BL-R28 |
| BL-R30 | Mark the enhancement complete | `[ ]` — **not marked**: BL-R28 and BL-R29 are unmet |

## Block M — forensic geometry (Phases 00–04)

| id | requirement | state |
| --- | --- | --- |
| GE-R01 | Forensic audit of what a clean collision test was not looking at | `[x]` — `geometry-audit/GEOMETRY_AUDIT.md`; 647 intra-part penetrations in 269 groups, 68 zero-area faces, coverage gaps tabulated |
| GE-R02 | Exterior corrections | `[x]` — Phase 01: pop hole axis 16.45 → 5.41 mm, zero-area 68 → 0 by builder |
| GE-R03 | Interior corrections | `[x]` — Phase 02: the nest inspected properly; G-002 and G-013 resolved as intentional |
| GE-R04 | Cutaway redesign, camera-aware, no stacked transparency | `[x]` — Phase 03: clipping planes, 9° hysteresis, 56 % faster inside |
| GE-R05 | Detect intra-component intersections | `[x]` — `forensic.py`, carried forward |
| GE-R06 | Detect duplicate geometry | `[x]` — `audit_mount.py`, configuration-aware: 0 duplicates, 13 shared by alternatives |
| GE-R07 | Detect incorrect mounting transforms | `[x]` — `audit_mount.py` floating check: 12 → **0** |
| GE-R08 | Detect invalid normals | `[x]` — `audit_mount.py` winding check: 163 → **0**, two independent tests agreeing |
| GE-R09 | Mechanical sweep collisions | `[x]` — `audit_deep.py` 36 steps, leaf-vs-leaf 12×12: 0 outside `EXPECTED` |
| GE-R10 | Regression test for the exterior hatch defect | `[x]` — `geometry.test.ts`: axis < 6 mm and the gap flat, not climbing |
| GE-R11 | Regression test for the nesting assembly defect | `[x]` — `geometry.test.ts`: the nest lid's gap constant at every pose |
| GE-R12 | Close-up visual inspection of every fitting | `[x]` — 32 forensic renders, `qa/geometry/renders/` |
| GE-R13 | Viewing-mode regression | `[x]` — 41 + 37 PASS, 0 FAIL |
| GE-R14 | Mechanical animation regression | `[x]` — six leaves at 13 poses, plus 36-step sweeps |
| GE-R15 | Existing application regression | `[x]` — share links, pricing, DE/EN, 192 configurations, all unchanged |
| GE-R16 | Performance verification | `[x]` — `qa/perf-phase04.json`; +1,940 B, no extra draw calls |
| GE-R17 | No unexplained collisions remain | `[x]` — 0 unexpected, nothing added to `EXPECTED` |
| GE-R18 | Window sash reads correctly from inside | `[ ]` — **G-010, yours**: needs `transmission`, a performance decision |
| GE-R19 | Nest carcass proportion | `[ ]` — **G-011, yours**: moving it moves the tray the egg hatch depends on |
| GE-R20 | Coplanar candidates explained | `[ ]` — **G-006**: 45 remain, narrowed from 358, none observed as z-fighting |

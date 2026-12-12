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

The implementation phases below come from `ENHANCEMENT_OPPORTUNITIES.md` §2, as revised by the Phase 02 blueprint.
**All are proposed. None is approved.** Each enhancement ID (E-nn) is defined
and scored there.

## PHASE 03 — Block A: defects and quick wins *(proposed)*

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| P03-R01 | German number formatting in the specification table | E-13 | `[ ]` |
| P03-R02 | Square the "Oben" camera preset | E-14 | `[ ]` |
| P03-R03 | Loading indicator tied to the kit, not the manifest | E-06 | `[ ]` |
| P03-R04 | Phone summary sheet behaviour | E-15 | `[ ]` |
| P03-R05 | Annotate the superseded figures in the research note | E-18 | `[ ]` |

## PHASE 04 — Block B: the premium look *(proposed)*

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| P04-R01 | Material realism, applied app-side; no kit rebuild | E-01 | `[ ]` |
| P04-R02 | Lighting, tone mapping and environment; stays offline-capable | E-02 | `[ ]` |
| P04-R03 | Responsive camera framing per viewport and view | E-03 | `[ ]` |
| P04-R04 | Re-shoot `qa/enhanced/` after each step and compare | — | `[ ]` |
| P04-R05 | Frame rate measured before and after | — | `[ ]` |

## PHASE 05 — Block C: the product explains itself *(proposed)*

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| P05-R01 | Show what an option changed | E-05 | `[ ]` |
| P05-R02 | Name the interior fittings | E-07 | `[ ]` |
| P05-R03 | Eased camera moves, reduced-motion honoured | E-10 | `[ ]` |
| P05-R04 | Component hotspots on the four openings, from the manifest | E-19 | `[ ]` |
| P05-R05 | Highlight reworked: outline, not emissive wash | E-01/UX-05 | `[ ]` |
| P05-R06 | Presentation mode — a way of looking, never a configuration | E-20 | `[ ]` |

## PHASE 06 — Block D: the commercial surface *(proposed)*

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| P06-R01 | Interface hierarchy and premium presentation | E-04 | `[ ]` |
| P06-R02 | Enquiry route — no cart, no backend, no checkout | E-11 | `[ ]` |
| P06-R03 | Surface the capacity conflict honestly | E-12 | `[ ]` |
| P06-R04 | Pricing tests and honesty rules provably unchanged | — | `[ ]` |

## PHASE 07 — Block E: ground and geometry *(proposed)*

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| P07-R01 | Fix the skirt's 60 mm below-ground reach (B-01) | E-09 | `[ ]` |
| P07-R02 | Rebuild the kit and re-run the Blender audit; manifest contract intact | — | `[ ]` |
| P07-R03 | Ground and context for the coop to stand on | E-08 | `[ ]` |

## PHASE 08 — Block F: housekeeping *(proposed)*

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| P08-R01 | Code-split the bundle; drop the unused Draco encoder | E-16 | `[ ]` |
| P08-R02 | Accessibility pass | E-17 | `[ ]` |

## PHASE 09 — Regression and sign-off *(proposed)*

| ID | Requirement | Status |
| --- | --- | --- |
| P09-R01 | All 48 existing tests pass, plus new ones | `[ ]` |
| P09-R02 | All 192 configurations resolve; geometry audit clean | `[ ]` |
| P09-R03 | `qa/enhanced/` matches `qa/baseline/` state for state | `[ ]` |
| P09-R04 | Pre-existing share URLs resolve identically | `[ ]` |
| P09-R05 | DE and EN both complete | `[ ]` |
| P09-R06 | Pricing honesty rules provably unchanged | `[ ]` |
| P09-R07 | Performance measured against the budget in `3D_ENHANCEMENT_PLAN.md` §12 | `[ ]` |
| P09-R08 | Vercel preview deployed — **only on explicit approval**, since the URL is public to anyone holding it | `[ ]` |

## PHASE 10 — Optional presentation extras *(proposed; only after Phase 09)*

| ID | Requirement | Enhancement | Status |
| --- | --- | --- | --- |
| P10-R01 | Exploded view, presentation-only | E-22 | `[ ]` |
| P10-R02 | Outdoor showroom environment — **blocked until P07-R01 lands** | E-23 | `[ ]` |
| P10-R03 | Any further presentation effects, each separately approved | — | `[ ]` |

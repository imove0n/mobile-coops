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

## PHASE 01 — Material and surface realism *(proposed, not approved)*

| ID | Requirement | Status |
| --- | --- | --- |
| P01-R01 | Audit every material in `parts.py` against the reference photographs | `[ ]` |
| P01-R02 | Raise panel, galvanising, rubber and ply response without changing colour research | `[ ]` |
| P01-R03 | Decide bake vs procedural detail, with payload budget stated | `[ ]` |
| P01-R04 | Keep kit under an agreed size budget; measure before and after | `[ ]` |
| P01-R05 | Re-run the geometry audit after any Blender change | `[ ]` |

## PHASE 02 — Lighting, environment and presentation *(proposed)*

| ID | Requirement | Status |
| --- | --- | --- |
| P02-R01 | Studio-grade lighting that still works offline and behind a proxy | `[ ]` |
| P02-R02 | Ground, shadow and horizon treatment that reads as a product shot | `[ ]` |
| P02-R03 | Tone mapping and colour management set deliberately, not by default | `[ ]` |
| P02-R04 | Resolve B-01 before any reflective or translucent ground | `[ ]` |
| P02-R05 | Measure frame rate before and after on a mid-range laptop | `[ ]` |

## PHASE 03 — Interface and information design *(proposed)*

| ID | Requirement | Status |
| --- | --- | --- |
| P03-R01 | Premium layout for pack, running gear and options, DE and EN both | `[ ]` |
| P03-R02 | Present honest pricing well: floor, on-request items, confirmation state | `[ ]` |
| P03-R03 | Surface the specification and the recorded source conflicts without clutter | `[ ]` |
| P03-R04 | Responsive down to a phone; no control lost | `[ ]` |
| P03-R05 | Accessibility: focus, contrast, keyboard reach, reduced motion | `[ ]` |

## PHASE 04 — Interaction and motion *(proposed)*

| ID | Requirement | Status |
| --- | --- | --- |
| P04-R01 | Make what opens discoverable without reading | `[ ]` |
| P04-R02 | Camera moves between presets instead of cutting | `[ ]` |
| P04-R03 | Option hover/selection feedback in 3D, beyond the current emissive tint | `[ ]` |
| P04-R04 | Preserve existing hinge data exactly; motion curves only | `[ ]` |

## PHASE 05 — Performance and delivery *(proposed)*

| ID | Requirement | Status |
| --- | --- | --- |
| P05-R01 | Code-split the bundle (B-02) | `[ ]` |
| P05-R02 | Drop the unused Draco encoder from the published payload (B-03) | `[ ]` |
| P05-R03 | Loading experience that does not show an empty canvas | `[ ]` |
| P05-R04 | Measure cold load on a throttled connection | `[ ]` |

## PHASE 06 — Regression and sign-off *(proposed)*

| ID | Requirement | Status |
| --- | --- | --- |
| P06-R01 | All 48 existing tests still pass, plus new ones | `[ ]` |
| P06-R02 | All 192 configurations still resolve; geometry audit still clean | `[ ]` |
| P06-R03 | `qa/enhanced/` shot set matches `qa/baseline/` state for state | `[ ]` |
| P06-R04 | Share URLs from before the enhancement still resolve identically | `[ ]` |
| P06-R05 | DE and EN both complete; no key missing | `[ ]` |
| P06-R06 | Pricing honesty rules provably unchanged | `[ ]` |

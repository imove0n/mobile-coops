# CURRENT STATE

**Updated:** 2026-12-13 (end of the independent interaction QA)

| | |
| --- | --- |
| Baseline commit | `47c374b40ab35d89c39f53452febaceed8839f86` (on `main`) |
| Working branch | `experience/hotspot-system`, from `b32782b` |
| `main` | **`d3df7d1`** — the user merged PR #1 (`enhancement/premium-3d-experience`) themselves. Never pushed to or merged by this work. |
| Pushed | `enhancement/premium-3d-experience` → `097c8f6`; `photorealism/product-accuracy` → `b32782b`. The hotspot branch is local. |
| Current phase | **Independent interaction QA** — deployment blocked |
| Phase status | Work complete; **awaiting approval** |
| Approval status | Enhancement Phases 00–10, Blocks B and C, the bevels, and photorealism Phases 00–06: approved and delivered. **No deployment approved.** |
| First change to the geometry pipeline | Phase 03, materials only |
| First change to the application | Block B, renderer only: `scene/` |

## Completed in Phase 00

- Environment inspected and recorded (Node 24.18.0, npm 11.16.0, Python 3.14.7,
  Blender 5.3.0 at `D:/blender.exe`, Chrome for Playwright, Vercel CLI 59.5.0).
- Baseline commit recorded; clean tree confirmed; no uncommitted work existed.
- Enhancement branch created from the baseline commit.
- Architecture read end to end: research notes, `parts.py`, `export.py`, the kit
  manifest, app logic, store, pricing, i18n, camera, animation, interior view,
  share encoding, the four test files and all three harnesses.
- Every claim in the provided summary verified against the repository.
- Dependencies installed from the lockfile; tests, build, dev server, screenshot
  harness, configuration enumeration and the Blender geometry audit all executed.
- 15 baseline screenshots saved to `qa/baseline/`.
- Persistent memory established: `AGENTS.md`, `CLAUDE.md`, `PROJECT_BRIEF.md`,
  `MASTER_CHECKLIST.md`, `CURRENT_STATE.md`, `DECISIONS.md`, `BASELINE_REPORT.md`.
- Folders created: `prompts/`, `qa/baseline/`, `qa/enhanced/`, `enhancement-notes/`.

## Completed in Phase 01

- Existing research reviewed, not repeated: 333-line spec note, `addons.md`,
  21 captured pages. No page re-fetched, no access restriction touched.
- 797 reference images confirmed present locally and correctly untracked; the
  key photographs inspected for material and detail. None redistributed.
- All 23 named components verified against the 31 parts in the repository.
- Verified, estimated and unresolved specifications separated and recorded.
- The running application explored at 1440×900, 834×1112 and 390×844, in German
  and English, including a throttled first load; 12 further shots in
  `qa/baseline/`, reproducible with `qa/shot_experience.mjs`.
- 8 defects and 10 opportunities recorded, kept apart.
- 18 enhancements scored and ordered into six blocks.
- Commercial discrepancies preserved; no price invented, no conflict settled.
- Deliverables: `enhancement-notes/PRODUCT_UNDERSTANDING.md`, `UX_AUDIT.md`,
  `MATERIAL_REFERENCE.md`, `ENHANCEMENT_OPPORTUNITIES.md`.

## Completed in Phase 02

- Design philosophy fixed, with both failure modes named: CAD utility and SaaS
  dashboard.
- Brand references taken from the **captured** Hühnerbaron theme — `#ED1B24`,
  `#282A2C`, `#363D43`, `#FFFFFF`, Montserrat — and product colours sampled from
  the photographs. Payment-widget colours identified and excluded. Nothing
  invented.
- Ten-step customer journey mapped step by step onto the code that already
  carries it; no configuration rule changed.
- Interface designed: header, persistent viewer, three-decision panel, pack /
  running / accessory cards, contextual descriptions, camera controls, interior
  mode, hotspots, summary, honest-pricing rules, review and share actions, and
  wireframes for desktop, tablet and phone.
- 3D strategy defined, with the renderer/Blender split made explicit: everything
  essential except the B-01 geometry fix is renderer-only.
- Ten protected systems documented, each with how it is preserved, how a breach
  would be detected, and what counts as a violation.
- Essential, optional and excluded scope separated; E-19…E-23 added.
- Deliverables: `DESIGN_BLUEPRINT.md`, `UI_BLUEPRINT.md`,
  `3D_ENHANCEMENT_PLAN.md`, `PROTECTED_SYSTEMS.md`.

## Completed in Phase 03

- Pipeline inspected; enhancement routed through the **existing procedural
  scripts**, with the materials moved into their own module so they can be
  reviewed and reverted alone.
- `blender/materials.py` written; `parts.M()` delegates; the duplicated colour
  constants removed.
- One galvanised material, doing fifteen jobs at a chrome-like response, split
  into four grades. Floor, perches, droppings grid, lining, glazing, PV, tank
  and tyre corrected. **No verified base colour altered.**
- Kit re-exported: 31 part names identical, manifest diff is `kitBytes` alone,
  125,640 → 127,676 bytes, no textures.
- Collision audit re-run: 192 configurations, 456 pairs, 6 leaves, **0
  unexpected intersections** — identical to baseline.
- Nine views rendered before and after, with measured differences; browser
  evidence captured against the Phase 00 baselines.
- `blender/render_views.py` added as a reproducible render rig; the `.blend`
  re-saved and verified object-for-object.
- Report: `qa/materials/MATERIAL_ENHANCEMENT.md`.

## Completed in Block B

- Material response applied app-side per material name; no base colour touched.
- The interior view now **restores** materials instead of assuming them opaque
  (finding M-01), proved by a pixel-identical round trip — which is what let
  the windows become real glass.
- Environment replaced with a code-generated sky/horizon/ground gradient, so
  the galvanising finally has something to reflect. Nothing fetched.
- Lighting rebuilt: warm key, sky/ground hemisphere, cool rim, camera-side fill;
  ACES Filmic tone mapping at exposure 1.5, set explicitly.
- Camera now measures the coop and frames it in the area the interface is not
  covering — the fix for UX-02, the phone. Two bugs found and recorded on the
  way. The "Oben" preset is square again (UX-04).
- Evidence: 25 states in `qa/enhanced/`, 73–75% of pixels moved on every 3D
  state; `qa/perf-before.json` / `qa/perf-after.json` with draw calls flat at
  247.
- Report: `enhancement-notes/block-b-lighting.md`.

## Completed in Block C

- Hotspots on the four things that open, built from the manifest, as real
  keyboard-reachable buttons in a projected DOM overlay — drei's `<Html>` had
  to be abandoned: it throws on teardown under React 19, in development and in
  the production build alike.
- The six interior fittings are named, in both languages.
- The highlight is an outline instead of the emissive wash that turned
  galvanised parts beige.
- A configuration change says what changed and turns the camera to it **only**
  when it is facing away.
- Camera moves ease; a drag cancels them; reduced motion cuts them.
- Presentation mode: interface steps back, coop turns, whole canvas used.
  View state — it never reaches the share link.
- A first cut halved the frame rate and was fixed before shipping; draw calls
  stayed flat at 247 throughout.
- Report: `enhancement-notes/block-c-explains-itself.md`.

## Completed in Phase 04

- The Phase 04 brief audited against what already existed: lighting,
  environment, tone mapping, material response, framing, transitions and
  component focus were delivered in Blocks B and C, and are mapped line by line
  in the report rather than rebuilt.
- Gaps closed: **reset view**, **fullscreen** (hidden where unsupported),
  **adaptive pixel ratio** while dragging, **zoom limits derived from the
  object**, and a 1024 shadow map on phones.
- **Bevels on every arris**, approved separately: 7,848 → 23,010 faces,
  kit 127,676 → 274,620 B, collision audit unchanged at 456 pairs and 0
  unexpected intersections.
- 16 validation states in `qa/viewer/`: three packs, both running gears, fully
  equipped, all five views, animations open and shut again, orbit/zoom/reset,
  presentation, German. **0 console errors, 0 404s.**
- Performance *improved* despite 3× the geometry: 184.4 / 86.5 fps at 6×
  throttle, draw calls flat at 247.
- Report: `enhancement-notes/phase-04-viewer.md`.

## Completed in Phase 05

- The interface rebuilt around **product cards**, each carrying an original
  render of the thing it sells — 10 WebP, 118 KB, lazy-loaded, because
  Hühnerbaron's photographs cannot be shipped.
- A real product header, three numbered decisions in the order they are made,
  and a price rail that keeps the honest subtotal in view.
- One panel rendered once: right rail on desktop, bottom sheet on a phone,
  **collapsed on arrival** so the product owns the screen. Opening it re-frames
  the camera.
- Brand tokens applied — charcoal on white, red in exactly one place, amber
  reserved for "auf Anfrage". **Glassmorphism removed app-wide**, including the
  floating viewer controls.
- Three bugs recorded rather than quietly fixed: the phone sheet hid the
  harnesses' readiness hook; a card-shaped button made the checkbox beneath it
  unclickable; and a validation failure that turned out to be the app behaving
  exactly as `setPack` documents, with the test at fault.
- `qa/shot_interface.mjs`: **17 checks, 0 failures**, each selection asserted
  against the share URL. All three older harnesses still pass unchanged.
- Report: `enhancement-notes/phase-05-interface.md`.

## Completed in Phase 06

- **20 components** carry hotspots, built from the kit's own geometry and the
  manifest's openings. The **bell drinker does not** — it is modelled inside
  `water_tank`, so a hotspot would mean inventing a component.
- A detail view with a **sourced** description per component and an
  availability line derived from the catalogue, so nothing can claim to be
  included in a pack that does not include it.
- All **six** manifest animations worked from the detail view, offered only
  where the leaf is on the coop in that configuration.
- Four bugs found and recorded: markers anchored inside the coop for parts
  modelled twice; a shared link announcing changes that never happened;
  occlusion going stale when a leaf swung; and the highlight outline occluding
  every marker, because three's raycaster matches lines within a metre.
- `qa/shot_interactions.mjs`: **29 checks, 0 failures**, every opening worked
  twice through its full travel.
- Report: `enhancement-notes/phase-06-interactions.md`.

## Completed in Phase 07

- The interior view is a **transition**, not a cut: the roof fades, the walls
  take on glass over ~300 ms, and leaving restores every material to what it
  was. `cutaway()` itself is untouched and still tested.
- An interior toolbar with an explicit way back out — before this, leaving
  meant knowing that "3D" meant "outside".
- The optional **exploded view**, built to the blueprint's terms: wrapper-group
  offsets, labelled illustrative, interior only, and a restore proved
  **byte-identical** by screenshot.
- Two things on the brief's equipment list do not exist and were not invented:
  the **bell drinker** is modelled inside `water_tank`, and the **interior
  lamp is not modelled at all**.
- `qa/shot_interior.mjs`: **17 checks, 0 failures**, including the restore.
- Report: `enhancement-notes/phase-07-interior.md`.

## Completed in Phase 08

- **The capacity conflict finally reaches the customer.** `hensAlt` 45/33 and
  `hensConflict` have been in the data since Phase 00 with nothing reading
  them; the specification row now shows both figures and a note says the
  manufacturer publishes both and we choose neither. Same for the two
  published prices.
- **A dependency nobody enforced**: `solar` carries `requires: "power"` and no
  code read it. Photovoltaics on a Starter pack is now flagged — and still
  allowed, because enforcing it would cut the protected 192.
- The unconfirmed window count is stated rather than left to the repository.
- Reset announces itself as a reset; share says what it copied.
- `logic/notes.ts` is pure and tested: **55 tests**, up from 48.
- `qa/shot_configuration.mjs`: **22 checks, 0 failures**, asserting the
  rendered price text rather than the state behind it.
- A correction to our own comment: a malformed link keeps the customer's saved
  configuration, and only reaches the default in a fresh browser. Both paths
  asserted.
- Report: `enhancement-notes/phase-08-configuration.md`.

## Completed in Phase 09

- A **review beside the coop**, not over it, carrying the full configuration,
  the honest pricing, the Phase 08 notes and the configuration link.
- A **simulated quotation**, labelled a demonstration, saying in both languages
  that nothing is sent, nothing is stored and no order is placed. Its mail
  draft has **no recipient**, and no field asks for anything.
- **Four presets**, validated by 16 tests: real catalogue ids, no
  pack-included option ticked, clean share round-trip, legal part set.
- A discreet **presenter panel**: presets, exterior, interior, mechanics,
  review, reset demo — all through the same store actions a customer uses.
- `DEMO_SCRIPT.md`: a repeatable three-minute demonstration with timings, a
  recovery table, and an explicit list of what not to claim.
- The optional **outdoor showroom was not built**, by decision: it is blocked
  until the skirt's 60 mm below-ground reach is fixed, and a believable ground
  is exactly what would expose it.
- `qa/shot_presentation.mjs`: **21 checks, 0 failures**. **76 tests** now.
- Report: `enhancement-notes/phase-09-presentation.md`.

## Completed in Phase 10

- An independent pass that re-ran everything rather than trusting the phase
  reports. Protected contracts checked **by `git diff`**: `product.json`,
  `pricing.ts` and `share.ts` are byte-identical to the baseline, the four
  baseline test files are untouched, and the manifest differs only in
  `kitBytes`.
- 76/76 tests, 192/128 configurations, 456 pairs with 0 unexpected
  intersections — all matching the Phase 00 baseline.
- **Two items reopened and fixed**: German decimal separators (open since the
  Phase 01 audit) and the loading indicator, which watched the 2.7 KB manifest
  rather than the 275 KB kit — a regression the approved bevels made worse.
- 195 requirements graded: **185 PASS, 3 OPEN, 4 BLOCKED, 1 MISSING, 2 OUT OF
  SCOPE**, each with evidence.
- Deliverables: `qa/FINAL_AUDIT.md`, `qa/REGRESSION_REPORT.md`,
  `qa/BEFORE_AFTER.md`.

## Not done, by design

- No geometry change in any phase: not a dimension, origin, hinge, placement or
  clearance. Block B is renderer-only and did not open Blender.
- No change to configuration state, the manifest, share URLs, translations or
  pricing. Only `src/scene/` was touched.
- No textures, no weathering, no added detail meshes.

## Blockers

None blocking Phase 01. Three things to settle before later work:

1. **B-01 / E-09** — the predator skirt sits 60 mm below ground in 48 skids
   configurations. It is invisible today and becomes visible the moment the
   ground changes, so the geometry fix must come **before** Block E's ground
   work. Needs a product decision: shorten the skirt, or hang it from the frame.
2. **Commercial input (B-07)** — prices, the hen-capacity conflict and the price
   conflict are owed by BioGreen. E-12 can *show* the conflict; nothing here can
   settle it.
3. **Payload budget — now a live conflict.** The plan allows 400 KB for kit
   plus textures. The bevels alone take the kit to **274,620 B**, leaving
   ~125 KB against the ~140 KB the M-02 texture work needs. They do not both
   fit: raise the budget to ~450 KB, drop Draco normals from 10 to 8 bits, or
   choose one. Recommendation: keep the bevels, because they change every
   silhouette edge rather than the middle of flat surfaces.
6. **M-02, per-surface variation** — spangle, ply grain and the PV cell grid need
   UV layers and image textures, which is a mesh change. Documented, not applied;
   needs approval. Recommended after Block B, when the lighting is settled.
4. **Brand accent** — D-012 proposes charcoal and the brand red in place of
   emerald. Needs a yes, or BioGreen's own brand sheet.
5. **Vercel preview (E-21)** — a preview URL is public to anyone holding the
   link. Needs explicit approval before anything is deployed.

## Next action

Owner reads `qa/FINAL_AUDIT.md`,
and settles the payload budget above. The nearest remaining work is the
**enquiry route** (BD-R02, a prepared request with no backend) and
**surfacing the capacity conflict** (BD-R03), then Block A's small defects —
the loading state still waits on the manifest rather than the kit, which
matters more now the kit is 275 KB.
The remaining blocks are **A** (five small defects, including the loading
state), **D** (the commercial surface and the enquiry route), **E** (the skirt
geometry fix, then the ground), **F** (payload and accessibility) and **G**
(regression and the Vercel preview, which needs its own approval because the
URL is public). **Nothing proceeds until approved.**

## Completed in the hotspot phase

- Root cause established from the shipped build: Tailwind's `transition`
  animates `transform` at 150 ms; the overlay ran its own rAF; drei's
  `OrbitControls` damps by default, so its `end` event fires early.
- Projection moved into the render loop (`Projector`, priority-0 `useFrame`).
  Chase measured at **0.0 px**, against up to **264.5 px** before.
- Motion-aware visibility from a pixel threshold on the camera, covering the
  wheel and touch — neither of which cleared the markers at all before.
- Occlusion and overlap resolved on settle only, re-resolved through the
  damping tail; closest pair over a full turn 19 px before, 102 px after.
- Mode rules both ways; a selection the view drops closes its panel.
- `Bauteile anzeigen` / `Show components` in the view bar, both languages.
- Markers redesigned: 26 px disc, thin border, plus; 44 px touch target.
- 35 browser checks, 0 failures. 89 tests (up from 76). 192 configurations.
  All eight existing harnesses clean. Draw calls unchanged at 287/304.

## Completed in the interior-tour phase

- Where a customer can stand is **measured**: a 20 mm plan occupancy map over
  the column a standing body sweeps. One island, 0.07 m², at kit
  (0.458, 0.752), the same at every body radius from 0.18 to 0.30 m.
- Three modes, separate: exterior presets, cutaway (*Schnitt*), and the
  first-person tour (*Innenrundgang*). The cutaway's own logic is untouched.
- The camera stands and turns; it does not travel. 32,000 px of drag in eight
  directions and a full zoom sweep leave the eye unchanged to the millimetre.
- Interior lighting: the two leaking lights hidden, the environment down from
  1.0 to 0.20, and the modelled batten lit only when the configuration carries
  it — Starter ceiling 0.442 against Pro 0.733.
- 48 browser checks, 0 failures. 89 tests, 192 configurations, nine harnesses,
  0 console errors. Draw calls inside 277, against 287 outside and 304 in the
  cutaway.
- `qa/walkthrough/tour.webm` records the tour end to end.

## Completed in the view-transitions phase

- One selector, three modes: *Außenansicht* / *Schnittansicht* /
  *Innenrundgang*, with icons, keyboard operation and visible focus.
- The way in is tested against the geometry rather than assumed. Five rays
  per leg along a route through the door's own centre line; a glide when
  every leg is clear, a cross-fade when it is not. **You can only walk in
  through a door somebody has opened.**
- Measured: the glide runs 828 ms and the camera stays **0.001 m** from the
  polyline that was tested, over 162 sampled positions.
- The curtain covers the 3D view only, 710 ms, shortened to 180 under
  reduced motion — which also gets no glide at all.
- Markers frozen for the whole of every move, and cut rather than faded.
- "Drag to look around." and a reset-view control inside.
- A full tour of the three modes leaves the share link byte-identical and
  the price rail character-identical.
- 37 new browser checks, 0 failures; 89 tests, 192 configurations, eleven
  harnesses, 0 console errors.

## Completed in the independent QA

- Ran against the **production build** served by `vite preview`, not the dev
  server. **41 checks, 0 failures.**
- Hotspots: 36 abrupt reversals at 0.0 px of chase; cleared in 63 ms and
  staying clear; 54 px closest pair over 18 stops that all had a pair to
  measure; 0 hidden-but-clickable; pure-translation transforms.
- **One defect found and fixed:** markers flickered — six visibility changes
  over 495 frames of a still scene — because the per-frame edge test had no
  hysteresis against the damping tail. 0 afterwards.
- First person: the eye never moved through six extreme sweeps, eight zoom
  sweeps, a pack change and twenty mode changes; and it moved by exactly
  0.170 m when the running gear changed, which is the floor moving under it.
- Solidity measured against a control: ceiling 0.4 %, wall 1.7 %, floor
  7.7 %, open door 31.7 %.
- Regression: 89 tests, 192 configurations / 128 part sets, 456 co-visible
  pairs with 0 unexpected intersections, 11 harnesses clean, clean build,
  geometry byte-identical since `b32782b`.
- Five faults in the QA's own instruments are written up in §5 of
  `qa/stress/FINAL_QA.md`; four would have been filed against the
  application.

## Blockers and open decisions

- **Deployment is blocked.** `vercel whoami` reports *Logged out* and
  `vercel login` is an interactive browser flow. No deployment has been
  approved either. BL-R28, BL-R29 and BL-R30 are open and the enhancement is
  **not** marked complete.

- **PR-024 — the water tank.** Four photographs (one of them `21-q40--wasser`,
  three of them official spec cards) against one untitled CAD illustration.
  The model still follows the drawing. BioGreen's call.
- **BE-R01 — the predator skirt** sits 60 mm below ground on skids in 48
  configurations. Pre-existing. Gates the outdoor showroom (BH-R02).
- **PR-048 — the roof** reads at 1.58 of the lit wall in the browser where
  Blender has 0.50. Cause not isolated; three ruled out.
- **Deployment.** Nothing is deployed. A Vercel preview is public to anyone
  holding the link and stays blocked pending an explicit instruction.

## Where the work is, 18 December 2026

Branch `geometry/forensic-polish`. Phase 03 `fcc9162`; Phase 04 run
autonomously on the user's instruction of the same day.

- **Phase 03** took the glass out of the cutaway. The near walls are cut
  away with clipping planes and nothing is made see-through; the floor
  stays opaque, so the running gear no longer shows through it.
  `geometry-audit/PHASE03_REPORT.md`. Steps 1, 2, 3 and 6 of that brief
  were not started and the report says so.
- **Phase 04** added the instrument the harness never had —
  `blender/audit_mount.py`, which asks whether a piece is attached to
  anything, was built twice, or is wound inside out. First honest run:
  **163 pieces inside out, 12 attached to nothing, a 58 mm hole through
  the middle of each wheel.** All now zero.
  `geometry-audit/PHASE04_QA.md`.

Fixed and verified this round: G-012 (the nest lever, against the
manufacturer's own close-up), G-015 (the winding), G-016 (the nest brace),
G-017 (the egg hatch chain), G-018 (the wheel hub), G-019 (the slider
cable). G-020 accepted after testing the claim that nobody can see it.

192 configurations, 0 unexpected intersections, nothing added to
`EXPECTED`, manifest byte-identical apart from `kitBytes`, Vitest 109.

## G-021, found by eye after Phase 04

The user looked at the nest from inside the coop and asked whether the shape
was right. It was not. The side cheeks were rectangles - flat-topped at
z 1.850 across the full 560 mm depth - under a lid that falls 16.5 degrees,
so each cheek stood **153.2 mm proud of the lid at the room side** and the
lid's edge cut a diagonal across the cheek's face. The real part is a
trapezoid: 580 mm at the wall, 414 mm at the front.

Fixed with a new `plate_x()` helper that extrudes a `(y, z)` profile along x.
Clearance under the lid is now **-12.6 mm at both ends**, where it was -12.6
and +153.2. No researched dimension moved.

**Four instruments pass this defect and always would.** A cheek that is too
tall penetrates nothing, touches the lid correctly, and is a closed,
correctly wound solid: `audit`, `audit_deep`, `audit_mount` and
`check_attachment` are all satisfied by it. Dimensionally wrong,
topologically perfect. See D-117.

Re-verified after the change: audit 0 unexpected, audit_deep 35 / 0 outside
`EXPECTED`, audit_mount 0 floating / 0 inside out / 0 duplicate with 868 of
868 measured, check_attachment unchanged on all six leaves, forensic 653 rows
in 275 groups unchanged, manifest changed in `kitBytes` only, Vitest 109,
build clean.

## G-022 and G-023, the nest lid

The owner photographed the nest OPEN and said it was different. It was, in
four ways at once: the lid was SPLIT with half of it welded into the static
nest, it folded SIDEWAYS on a centre hinge, it was brown ply where the
photographs show galvanised sheet, and the red shutters sat in the static
part so they never moved. It is now one zinc_sheet slab hinged along its
wall edge on a plain +X axis, with the shutters carried on it.

All four rested on one unsourced paraphrase - "Nest roof half-opens inside
for cleaning" - the only line in that list with no German original beside
it. See D-118.

**It swings 36.1 degrees, not the ~120 the photograph shows.** 248 mm of
headroom over the hinge; `lid_grip` reaches the ceiling at 38.2, measured on
the built mesh. Going further means lowering the nest, which is G-011 and
not settled.

**G-023 is open and deliberately unfixed.** Giving the lid its own part
surfaced an 8 mm overlap with the left window's reveal that
`('nest', 'windows')` in EXPECTED had been covering. The lid was held 9 mm
clear rather than exempted; the carcass still passes through it, and the
cure moves a researched position.

Re-verified: audit 0 unexpected, **nothing added to EXPECTED**; audit_deep
35 penetrations, 0 outside it; audit_mount 867 of 867 measured, 0 floating /
0 inside out / 0 duplicate; check_attachment nest_lid **improved** - host
gap 2.47 -> 0.00 flat at every pose, axis 8.02 -> 5.58; forensic 650 rows in
273 groups; manifest still 6 openings; Vitest 112; build clean.

## Phase 01 — the nesting assembly. COMPLETE, awaiting approval.

**The reference images were in the repository the whole time.** 782 of
them. `30-Q0040-SP-05-nestaustrieb.jpg` at full size settles in one look
what two phases guessed at: the nest roof is **two panels**, a fixed rear
one overhanging a moving front one.

So "Nest roof half-opens inside for cleaning" was RIGHT, and D-118 was
wrong to discard it. What was misread was which half: front/back, not
left/right. See D-119.

| | before Phase 01 | after |
|---|---|---|
| roof | one full-depth slab | **two panels**, rear fixed, front moving |
| hinge | wall edge | **the seam**, y -0.9156 z 1.816, axis +X |
| material | `zinc_sheet` | **`lid_board`**, grey-faced ply with a tan edge |
| cheek top | straight slope | **stepped**, following both panels |
| shutters | 98.5 mm below the lid | **reach it**, 400 mm, folded lip |
| nest floor | dark matting | **green mesh lattice**, 38 bars |
| swing | 36.1 deg | **54.4 deg** |

Two bugs found and fixed en route, both mine: the legs loop uses `sy` as
its iterator and **clobbered the seam variable**, building the leaf with
its hinge edge a metre outside the coop; and a 30 mm step was not enough
because the rear panel slopes as it overhangs, dipping 5 mm into the leaf.
Now 42 mm with 9.1 mm measured clearance.

Verified: audit **0 unexpected** with nothing added to `EXPECTED`;
audit_deep 35 penetrations, **0 outside it**; audit_mount **908 of 908
measured, 0 floating / 0 inside out / 0 duplicate**; check_attachment
nest_lid gap to host **0.00 mm flat at every pose**; manifest still **6
openings**; Vitest **117**, up from 112; build clean; 0 console errors.

**Not matched, and recorded rather than faked:** the shutters are rigid,
so with the leaf up they project forward instead of hanging (MV-009), and
the leaf opens 54.4 deg where the photograph shows about 120 (MV-010,
blocked on G-011).

## Next action

Present Phase 04 and wait for release approval. Four things still need the
user: `transmission` for the window sash (G-010), whether the nest's
proportion may move (G-011), BE-R01's skirt, and deployment.

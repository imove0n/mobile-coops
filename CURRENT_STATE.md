# CURRENT STATE

**Updated:** 2026-12-13 (end of Phase 03)

| | |
| --- | --- |
| Baseline commit | `47c374b40ab35d89c39f53452febaceed8839f86` (on `main`) |
| Working branch | `enhancement/premium-3d-experience` |
| `main` | untouched, not pushed to |
| Current phase | **Phase 03 — Blender asset visual enhancement** |
| Phase status | Work complete; awaiting owner approval |
| Approval status | Phases 00–02 approved. Phase 03 delivered. **No further work approved.** |
| First change to the product | Phase 03. Materials only; geometry untouched |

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

## Not done, by design

- No change to any **application** source file, in any phase so far. The web app
  is untouched; it simply loads the re-exported kit.
- No geometry change: not a dimension, origin, hinge, placement or clearance.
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
3. **Payload budget** — proposed in `3D_ENHANCEMENT_PLAN.md` §12: kit plus all
   textures under 400 KB. Needs the owner's agreement before Block B.
6. **M-02, per-surface variation** — spangle, ply grain and the PV cell grid need
   UV layers and image textures, which is a mesh change. Documented, not applied;
   needs approval. Recommended after Block B, when the lighting is settled.
4. **Brand accent** — D-012 proposes charcoal and the brand red in place of
   emerald. Needs a yes, or BioGreen's own brand sheet.
5. **Vercel preview (E-21)** — a preview URL is public to anyone holding the
   link. Needs explicit approval before anything is deployed.

## Next action

Owner reviews `qa/materials/MATERIAL_ENHANCEMENT.md` and the before/after
renders. The Phase 03 finding points straight at the next step: the kit's
material values are now right, and how much of that the customer sees is gated
by the renderer's lighting, which is **Block B**. **Nothing proceeds until
approved.**

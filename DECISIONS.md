# DECISIONS

Every decision that changes what the product looks like, claims, or is built on.
Newest last. A decision that is later reversed is struck through, not deleted.

---

### D-001 — Work on a branch off the exact baseline commit
**2026-12-13 · Phase 00**
`enhancement/premium-3d-experience` created from
`47c374b40ab35d89c39f53452febaceed8839f86`. `main` is neither modified nor
pushed to.
**Why:** the existing configurator is working software; the enhancement must be
abandonable without touching it.

### D-002 — Reconcile dependencies rather than reinstall from scratch
**2026-12-13 · Phase 00**
Ran `npm install` (lockfile authoritative) instead of `npm ci`.
**Why:** `npm ci` deletes `node_modules` first. The tree was already complete and
consistent with the lockfile, and the project lives in a synced OneDrive folder,
so a destructive reinstall bought nothing and risked a long rebuild. npm
reported "up to date", which is the same guarantee for this purpose.

### D-003 — Drive Blender headless instead of through MCP
**2026-12-13 · Phase 00**
The geometry audit was run with
`D:/blender.exe --background --factory-startup --python-expr "… audit.run()"`.
**Why:** the `blender_mcp` addon is installed, but no Blender MCP server is
connected to this session. Headless Blender produced the real audit, so the
check is evidenced rather than deferred. `--factory-startup` keeps third-party
addons out of the result.

### D-004 — Add `qa/shot_url.mjs` rather than extend the existing harness
**2026-12-13 · Phase 00**
A second, small Playwright script shoots one configuration named by its share
code.
**Why:** `shoot_configurator.mjs` is the existing regression harness and its
thirteen states are the comparison baseline. Pinning down one state (the skids +
skirt evidence for B-01) must not change what that harness does.

### D-005 — Record B-01 rather than fix it in Phase 00
**2026-12-13 · Phase 00**
The predator skirt reaching 60 mm below ground on skids is documented, with
evidence, and left unfixed.
**Why:** Phase 00 is an audit. Changing `parts.py` would mean a geometry change,
a kit rebuild and a new manifest — all of which belong to an approved phase, and
the right answer (shorten the skirt, or model it to the skid frame) is a product
question, not a rendering one.

### D-006 — Correct the image count in the brief, keep everything else
**2026-12-13 · Phase 00**
The brief said 793 reference photographs; the repository holds 797 image files.
Recorded as a correction; no other claim in the brief was found false.

### D-007 — Renumber the phases to the owner's plan
**2026-12-13 · Phase 01**
Phase 01 is **product research and experience audit**, as the owner set it. The
speculative plan written in Phase 00 (materials, lighting, UI, interaction,
performance, regression) has been renumbered to Phases 02–08 and re-grouped
into the blocks in `enhancement-notes/ENHANCEMENT_OPPORTUNITIES.md` §2.
**Why:** the checklist has to describe the work that is actually being approved,
and requirement IDs are only useful if they are stable afterwards.

### D-008 — Material work goes app-side, not through Blender
**2026-12-13 · Phase 01 (recommendation, not yet implemented)**
The proposed material upgrade (E-01) sets roughness, metalness, environment
intensity, transparency and procedural detail in `scene/useKit.ts`, where the kit
is loaded.
**Why:** `useKit` already clones every material per part, so the hook exists.
Going through `parts.py` instead would mean a geometry rebuild, a new kit, a new
manifest and a fresh collision audit for a change that alters no geometry at all.
Blender is still needed where *geometry* is missing — the PV cell grid, tyre
sidewalls, roof fixings.

### D-009 — Shoot the loading state under throttling
**2026-12-13 · Phase 01**
`qa/shot_experience.mjs` holds the `.glb` and `.wasm` back by three seconds
before shooting `20-loading-throttled.png`.
**Why:** locally the kit arrives in milliseconds, so the first unthrottled
attempt photographed a finished app and showed nothing. Throttling is what
exposed UX-01: the loading message is tied to the manifest, so a customer on a
real connection gets a complete interface over an empty field.

### D-010 — `parts.py` is the source of truth for ESTIMATED dimensions
**2026-12-13 · Phase 01**
Where `reference/spec-huehnerbaron-40.md` and `blender/parts.py` disagree on a
figure read off a photograph — the large door (1.26 m note vs **1.10 m** built),
the egg hatch (0.78 m vs **0.98 m**) — the code is correct and the note is stale.
Published figures still belong to the research note.
**Why:** both code figures were changed later, for a stated reason, with the
evidence written beside them. The fix is to annotate the note (E-18), never to
"restore" the older numbers.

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

### D-011 — Phases renumbered once more, for the blueprint
**2026-12-13 · Phase 02**
Phase 02 is the **design blueprint**. The implementation blocks move down one:
Block A → Phase 03, B → 04, C → 05, D → 06, E → 07, F → 08, regression → 09,
optional extras → new Phase 10.
**Why:** the owner's phase numbering is authoritative and the blueprint took the
02 slot. No requirement under the old numbering had been started, so nothing is
in flight and no evidence is orphaned. This is the last renumbering: Phases
03–10 now match the approved plan.

### D-012 — Propose the brand's own colours, and retire emerald
**2026-12-13 · Phase 02 (proposal, needs approval)**
The interface accent should become charcoal `#282A2C` with brand red `#ED1B24`
used sparingly; amber stays for "auf Anfrage"; Tailwind emerald is retired.
**Why:** `#ED1B24` is `primaryAccent` and `#282A2C` is `text_color` in
Hühnerbaron's own captured theme, with Montserrat as the typeface. The emerald
currently in the app matches nothing the brand publishes. The coop stays the
only green thing on screen, which is how a showroom reads.
**Caveat:** if BioGreen holds a brand sheet, it supersedes this. Nothing was
invented — every value is quoted from `reference/product-page.html`.

### D-013 — Brand colours read from the captured page, product colours sampled
**2026-12-13 · Phase 02**
Interface colours come from the captured Shopify theme config; product colours
come from Pillow samples of the reference photographs, recorded as *photographic
samples under their own lighting, not material albedos*.
**Why:** it keeps "do not invent brand guidelines" verifiable. It also settled
the central design question: the model's albedos already sit in the same family
as the photographs, so the gap between render and reality is **lighting**, and
the plan spends its effort there rather than on repainting the coop.
The payment-widget colours in the captured markup (Visa, Mastercard, Maestro)
were identified and excluded.

### D-014 — Stop numbering the unapproved work; use block letters
**2026-12-13 · Phase 03**
Phases 00–03 keep their numbers and their evidence. Everything not yet approved
is identified by **block letter** instead: `BA-R01`, `BB-R03`, and so on.
**Why:** the owner sets the phase numbers as instructions arrive, and the
blueprint's proposed Phase 03 (quick wins) was superseded by the Blender asset
work. Two renumberings in three phases is churn, and a requirement ID is only
useful if it survives. Block letters are stable whatever slot the work lands in.

### D-015 — Materials live in their own module, delegated from parts.py
**2026-12-13 · Phase 03**
`blender/materials.py` holds every material; `parts.M()` delegates to it and the
six colour constants re-export from it rather than being declared twice.
**Why:** the material work had to be reviewable and revertible without a line of
geometry moving. Keeping a second copy of the colours in `parts.py` is the same
trap the project already avoids for hinges and the lift — the two would part
company at the first change.

### D-016 — Set values, not node graphs
**2026-12-13 · Phase 03**
Materials are plain base colour, roughness and metalness. No procedural node
textures were built.
**Why:** verified against the exporter — a Blender procedural does **not** reach
glTF unless it is baked. A noise plugged into roughness would look right in
Blender and ship nothing. What is set here is what the browser receives.

### D-017 — One galvanised material became four
**2026-12-13 · Phase 03**
`zinc`, `zinc_sheet`, `zinc_mesh`, `zinc_rim`, split by how the metal is formed.
**Why:** a single material at roughness 0.34 / metalness 0.9 was doing fifteen
jobs, and that is the response of polished chrome. Hot-dip galvanising scatters.
The feeder was rendering as a stainless milk churn. Cost: +2,036 bytes, no
textures.

### D-018 — Glazing stays opaque until the renderer can keep glass
**2026-12-13 · Phase 03**
The window, tank and inlet lid are shipped opaque and very glossy, not
transmissive.
**Why:** finding M-01. `Coop.tsx` ghosting forces `transparent = false` on every
material when the interior view is left, so a material that ships transparent
would turn opaque after one toggle. Shipping working glass means fixing the
renderer first (BB-R02). A known regression is not worth a nicer window.

### D-019 — The evidence rig had to be fixed before the evidence meant anything
**2026-12-13 · Phase 03**
`render_views.py` now lights the scene with a ground-horizon-sky gradient
instead of a flat grey, and the interior fill dropped from 28 W to 9 W. **Both**
render sets were re-shot, the "before" from the pre-change `parts.py` taken out
of Git.
**Why:** the first pass produced before/after images that were nearly identical,
and the reason was the rig, not the work: a uniform world gives metal nothing to
reflect, so roughness changes nothing and galvanising reads as painted
aluminium. A comparison that cannot show a difference is not evidence.

### D-020 — The browser gets a sky, for the same reason Blender did
**2026-12-13 · Block B**
`scene/environment.ts` draws a sky-horizon-ground gradient on a canvas and
PMREMs it, replacing three's `RoomEnvironment` at 0.35 intensity.
**Why:** Phase 03 measured the consequence of a uniform environment in Cycles -
metals mirror the same value from every angle, roughness stops mattering, and
galvanising reads as painted aluminium. The browser was making the identical
mistake, which is why the enhanced kit only moved 5-12% of browser pixels
against 15-40% in Cycles. Still nothing fetched: drei's `<Environment preset>`
needs a CDN and this has to work offline.

### D-021 — Glass is alpha, not transmission
**2026-12-13 · Block B**
Glazing ships transparent via opacity, not `KHR_materials_transmission`.
**Why:** transmission in three.js costs a second render pass of the whole scene.
This is one 0.8 m pane seen against a dark interior. The correctness is not
worth the frame rate, and the interior view - which is where glass matters -
ghosts the walls anyway.

### D-022 — Materials remember what they were
**2026-12-13 · Block B**
`materials.ts` records each material's transparency, opacity, depth-write and
side when the kit is cloned; `Coop.tsx` restores that on leaving the interior
view instead of assuming opaque.
**Why:** finding M-01. "Put it back" has to mean what it was. The old code
turned every transparent material solid on the way out, which is why real glass
could not ship before this block.

### D-023 — The camera measures the coop instead of being told where to stand
**2026-12-13 · Block B**
Fixed eye positions replaced by a bounding-box fit plus an offset into the area
the interface is not covering.
**Why:** UX-02. A fixed camera cannot know that the drawbar is folded out, or
that a phone has covered the bottom half of the canvas. Two bugs fell out of
writing it and are worth remembering: the frustum must be fitted against the
CANVAS aspect with the free area as a fraction of it, not against the free
area's own aspect; and the camera basis has to be built from the direction the
camera looks, or "right" is screen-left and the frame slides the product under
the panel.

### D-024 — Markers are projected DOM, not drei <Html>
**2026-12-13 · Block C**
Hotspots and interior labels are plain DOM in `ui/SceneOverlay.tsx`, positioned
by projecting anchor points published from the scene.
**Why:** drei's `<Html>` mounts a React root per marker and portals it. Under
React 19 the teardown throws - a warning in development, a `removeChild`
NotFoundError in the production build - and the interior view changes the
marker set on every visit. Both were observed before this was written. The
replacement also re-renders only when the marker SET changes, and adds no draw
calls, because DOM is not geometry.

### D-025 — Anchors are measured from geometry, not world matrices
**2026-12-13 · Block C**
Marker positions come from each part's geometry bounding box.
**Why:** a leaf sits inside a group at its hinge with its own position at
-pivot, and its world matrix is not correct when the effect that measures it
runs. The boxes landed in the wrong place and every marker was judged to be
behind something. Every part is modelled in world coordinates and exported with
no node transform, so the vertices already are kit space. It also keeps a
hotspot on the opening when the leaf swings, which is what it points at.

### D-026 — Occlusion ignores the assembly a leaf belongs to, and ignores glass
**2026-12-13 · Block C**
A hit hides a marker only if it is more than 0.25 m nearer than the anchor, and
a material that is transparent at 0.4 or less never hides anything.
**Why:** a leaf is modelled inside its own surround, so a strict test hid every
marker on the coop; and the interior view's ghosted walls hid every fitting
label, which is the one place those labels exist to be read.

### D-027 — The camera only turns for something it cannot already see
**2026-12-13 · Block C**
On a configuration change, the camera moves to the changed part only when that
part's wall is facing away (dot product below 0.15).
**Why:** three of the five options change something out of sight, and that is
the problem worth solving. Moving the camera for a part already on screen is
motion sickness dressed as helpfulness.

### D-028 — Occlusion runs when the camera moves, not on a timer
**2026-12-13 · Block C**
The first overlay raycast ten times a second regardless and read
`clientWidth`/`clientHeight` every frame per marker. Measured cost: **half the
frame rate** under a 6x CPU throttle - 177.8 to 81.6 fps outside, 83.7 to 46.3
inside.
**Why it is recorded:** it was caught by the standing performance measurement
and not by looking at the screen, where everything seemed fine. The answer only
changes when the camera does, so the test now watches the camera, and the
canvas is measured on resize.

### D-029 — Bevel every arris, one segment, clamped
**2026-12-13 · approved separately after Phase 03**
A single bevel step in `join_part`: 1.5 mm, one segment, 35° angle limit,
clamp-overlap on, with smaller overrides on fine parts.
**Why:** the close-up renders showed every edge mathematically sharp, and that
is the strongest "this is CG" tell on the whole model - stronger than the
placeholder door handle or the flat surfaces. One segment because a 1.5 mm
chamfer reads as a radius at product distance and costs a third of the
geometry. Clamping matters more than the width: the skirt is 8 mm sheet and the
ribs are 5 mm deep, and an unclamped bevel cuts straight through them.
**Cost:** 7,848 → 23,010 faces, kit 127,676 → 274,620 B, audit unchanged at
456 pairs and 0 unexpected intersections - as it must be, since a bevel only
ever removes material at a corner.

### D-030 — The window mesh and the droppings grid are not beveled
**2026-12-13**
Both set to 0 in `BEVEL_OVERRIDE`.
**Why:** they are lattices - 4 mm wire and 16 mm slats - and between them they
cost 4,100 faces, a sixth of the entire model, for a chamfer that cannot be
resolved at any distance this coop is ever seen from. The decision is a cost
argument, not a visual one, and it is recorded so nobody "fixes" it later.

### D-031 — Phase 04 was audited, not re-done
**2026-12-13 · Phase 04**
Most of the Phase 04 brief - studio environment, key/fill, reflections, contact
shadows, exposure, tone mapping, material response, framing, transitions,
component focus - was already delivered in Blocks B and C. The phase recorded
that line by line and closed only the real gaps: reset view, fullscreen,
adaptive quality, object-relative zoom limits, phone shadow budget.
**Why:** rebuilding working, evidenced work to make a phase look busy would
have burned the owner's money and risked a regression in the one part of the
app that had just been measured.

### D-032 — Pixel ratio drops while dragging
**2026-12-13 · Phase 04**
DPR falls to 1 on OrbitControls `start` and returns on `end`.
**Why:** the most expensive frames are the ones during interaction, and nobody
inspects a product mid-spin. The still frame - the one anybody actually looks
at - is rendered at full ratio.

### D-033 — Card imagery is rendered, not photographed
**2026-12-13 · Phase 05**
`blender/render_cards.py` renders ten WebP thumbnails from our own model.
**Why:** Huehnerbaron's photographs are their copyright and the project forbids
shipping them. Rendering our own also keeps a card honest - it shows the
geometry the viewer is about to draw, bevels included - and the whole set is
118 KB, lazy-loaded.

### D-034 — The accessory control is a checkbox over the card, not a button
**2026-12-13 · Phase 05**
Each accessory is a real `<input type="checkbox">` filling the card, with the
card as its visual label.
**Why:** `[data-value="x"] input` has been the harnesses' hook since Phase 00.
The first implementation put a card-shaped `<button>` on top and hid the
checkbox behind it: Playwright reported the input visible and enabled, and
every click was intercepted. One native control keeps the semantics, the
keyboard, and the contract.

### D-035 — `options-panel` moved to the outer panel
**2026-12-13 · Phase 05**
The hook is on the panel container; the scroller is `options-list`.
**Why:** on a phone the sheet is collapsed on arrival so the product owns the
screen, which made the inner scroller invisible - and every harness that waits
for `options-panel` to be visible hung. The hook belongs on the thing that is
on screen at every viewport.

### D-036 — Glassmorphism removed everywhere, including the viewer controls
**2026-12-13 · Phase 05**
`bg-white/95 backdrop-blur` is gone from the header, the panel, the open
controls and the view bar.
**Why:** the approved blueprint rules it out, and a translucent bar over a
moving 3D scene is also simply hard to read. Solid surfaces on hairline borders
instead.

### D-037 — Hotspots sit on a named FACE of a part, not at its centre
**2026-12-13 · Phase 06**
`scene/components.ts` gives each component a face (`z+`, `x-`, `y+` …); the
marker sits 3 cm proud of the part's own measured bounds on that face.
**Why:** a bounding-box centre is inside the coop for anything modelled twice.
The two wheels share one box whose centre is under the floor and both windows
share one whose centre is in mid-air inside the box, so the markers were
correctly judged to be behind a wall and hidden: sixteen rendered, one visible.
The face is a hint; every number still comes from the geometry.

### D-038 — Hydration is not a change
**2026-12-13 · Phase 06**
The first configuration delta after mount is ignored by the change feedback.
**Why:** opening a shared `?c=` link swung the camera and announced "predator
skirt added" to somebody who had just arrived. Nothing changed for them - that
IS their configuration.

### D-039 — Only meshes occlude a marker
**2026-12-13 · Phase 06**
The occlusion raycast skips any hit that is not a `Mesh`.
**Why:** the highlight is a `lineSegments` box and three's raycaster matches a
line within `params.Line.threshold`, which is **one world unit** by default. The
moment a component was selected, its own outline became an occluder a metre
thick and every marker on the coop went dark. The symptom looked like a
hotspot bug; the cause was a raycaster default.

### D-040 — Occlusion re-tests when the scene changes, not only when the camera does
**2026-12-13 · Phase 06**
Anything that moves geometry sets a dirty flag, and the test then re-runs for
1.5 s - longer than a leaf takes to swing.
**Why:** the camera-movement guard added in Block C was the right optimisation
and the wrong condition. Open the door and the egg hatch's marker is correctly
hidden behind the leaf; shut it again and the marker stayed hidden, because the
camera had not moved.

### D-041 — The bell drinker gets no hotspot
**2026-12-13 · Phase 06**
It is named in the water tank's description instead.
**Why:** the spec lists "100 l water tank + bell drinker, hoses and mounts" as
one line, so parts.py builds one part. A hotspot for it would mean inventing a
component that the model does not have, and the brief asked for the components
that are actually supported.

### D-042 — The interior view fades; cutaway() stays as it is
**2026-12-13 · Phase 07**
Every part stays mounted when the interior view opens, and one scalar runs
0 to 1 over ~300 ms: the roof fades out, the walls go to 0.13 opacity.
`logic/resolve.ts` gained one export, `CUTAWAY_HIDE`, and nothing else.
**Why:** `cutaway()` is tested and correct, and the brief said not to discard a
working interior system. Fading needs the parts to still exist, which is a
renderer concern - so the renderer took it, and the tested function kept its
job of deciding WHAT is hidden.

### D-043 — The exploded view offsets a wrapper, never a part
**2026-12-13 · Phase 07**
Each part sits inside a group whose position is the explode offset; zeroing
the group restores the scene.
**Why:** the blueprint's terms for an optional exploded view were temporary
transforms, exact restore, clear labelling and no change to the configuration
or manifest. Moving the part itself would have meant remembering and replacing
its position, which is the kind of restore that works until it does not. The
proof is a byte-identical screenshot before and after.

### D-044 — The interior lamp is not modelled, so it has no hotspot
**2026-12-13 · Phase 07**
The spec's pack table lists an interior light from Pro upwards; `part_light`
builds the exterior oval bulkhead lamp and its PIR module only.
**Why:** the brief listed an interior lamp among the equipment to expose. It
does not exist in the kit, and inventing a marker for it would be the first
thing in this project to claim something the model cannot show. Recorded here
so it can be modelled deliberately later.

### D-045 — The capacity and price conflicts are shown, not settled
**2026-12-13 · Phase 08**
The specification row carries both published hen figures, and notes explain
that the manufacturer states both and that we choose neither. The two
published prices get the same treatment.
**Why:** product.json has carried `hensAlt` and `hensConflict: true` since
Phase 00 and nothing read them, so the interface was quietly picking a side on
a number Huehnerbaron publishes two ways. Showing one figure is a decision;
this project is not entitled to make it.

### D-046 — `requires` is surfaced, not enforced
**2026-12-13 · Phase 08**
`solar` carries `requires: "power"` and no code read it. Selecting
photovoltaics on a Starter pack now produces a note; it is still allowed.
**Why:** enforcing it would remove configurations, and the reachable count -
192 - is a protected number that the audit, the tests and three harnesses all
depend on. If BioGreen confirms the combination genuinely cannot be ordered,
that is a correction to the coverage and needs its own approval.

### D-047 — A malformed link keeps the customer's saved configuration
**2026-12-13 · Phase 08 (documentation correction)**
`share.ts` says a bad code "degrades to the default". It does not, quite:
`configFromLocation() ?? loadLocal()` falls back to the SAVED configuration,
and only reaches the default when there is nothing saved.
**Why it is recorded:** the first validation run asserted the comment and
failed. The application's behaviour is the better one - a broken link should
not discard the work somebody already did - so the test was corrected to
assert both paths, and the behaviour was left alone.

### D-048 — The review sits beside the coop, not over it
**2026-12-13 · Phase 09**
On desktop the summary is a right-hand panel; on a phone it stays a sheet.
**Why:** the point of a review is to look at what you configured while you read
what it costs. A modal centred over the viewer hides the only thing the
customer is actually buying.

### D-049 — The simulated quotation has no recipient
**2026-12-13 · Phase 09**
The mail action is `mailto:?subject=...&body=...` - an empty To field - and no
form field asks for anything.
**Why:** the brief forbids a real submission and unnecessary personal data.
Addressing the draft would mean inventing where a request goes, which this
project does not know; collecting a name or an address would mean storing
something, which it must not do. The disclaimer says in both languages that
nothing is sent, nothing is stored and no order is placed.

### D-050 — Presets are tested, not asserted
**2026-12-13 · Phase 09**
`logic/presets.test.ts` checks every preset for real catalogue ids, no
pack-included option ticked, a clean share round-trip, and a legal part set.
**Why:** a presenter's preset that produces an unreachable or illegal
configuration would be the worst possible thing to discover in front of a
stakeholder. Sixteen tests cost less than that moment.

### D-051 — The outdoor showroom is still not built
**2026-12-13 · Phase 09**
Phase 09 offered it as optional; it is deliberately skipped.
**Why:** the blueprint approved it as BH-R02 **blocked until BE-R01**, and
BE-R01 - the predator skirt hanging 60 mm below ground on skids, found in
Phase 00 - is still open in 48 configurations. A believable outdoor ground is
exactly what would expose it. Building the thing that reveals a known defect,
for a stakeholder demonstration, is the wrong order.

### D-052 — Two closed items reopened by the audit, and fixed
**2026-12-13 · Phase 10**
`BA-R01` (German decimal separators) and `BA-R03` (loading indicator) were
reopened and fixed during the independent audit.
**Why:** BA-R01 was found in the Phase 01 audit as UX-03, survived the Phase 05
interface rewrite, and was still printing `2.4 × 2.3 × 2.4 m` to German
customers - the default language getting foreign punctuation. BA-R03 is more
than a defect: the loading indicator watched the 2.7 KB manifest rather than
the 275 KB kit, and the approved bevels made the kit 2.2 times larger, so work
we shipped made an existing bug materially worse. That makes it a regression,
and the audit brief says to correct those.

### D-053 — The audit records its own false alarm
**2026-12-13 · Phase 10**
The first i18n completeness check reported 16 keys missing a language. They
were not: the regex stopped at the `}` inside placeholders like `{n}`. A
corrected parse found 157 keys, all complete.
**Why it is written down:** an audit that quietly deletes its own mistakes is
worth no more than the claims it was brought in to check.

### D-054 — Smoothing by angle, with weighted normals, on every part
**2026-12-13 · Photorealism Phase 01**
`join_part` now marks edges sharp above 50 degrees, smooths the rest, and
bakes a WEIGHTED_NORMAL modifier before the part is handed to the exporter.
**Why:** the approved 1.5 mm chamfer was a *facet*, not a radius. Flat-shaded,
it read as a third face with a hard line each side of it, which is what the
Phase 00 close-ups were actually showing. Fifty degrees is chosen, not
default: a chamfer on a right angle leaves two 45-degree transitions, which
soften, while a corner that was never bevelled - the window guard, the
droppings grid - stays at 90 and stays sharp. Weighting by face area is what
keeps the flats flat, so the whole gradient lands in the chamfer.
**What it cost:** nothing. The kit got *smaller*, 274,620 to 215,788 bytes,
because flat shading splits a vertex per face and smooth shading lets Draco
share them again. This is the measurement that answers the payload question
open since Phase 02.

### D-055 — The window sash is polycarbonate, and the guard is coarser
**2026-12-13 · Photorealism Phase 01**
Two readings in `reference/spec-huehnerbaron-40.md` are superseded by
`15-Q-Fenster.jpg`, which is a close-up of this sash and which no earlier
phase had opened.
- The slid-across half is **clear corrugated polycarbonate**, not "a piece of
  the same ribbed panel". The yard is legible through it. The earlier reading
  came from `13-Q40-Deichsel.jpg`, at thirty times the distance.
- The predator guard is **round welded wire at roughly a 60 mm aperture**, not
  26 mm square bar: about nine squares across the 580 mm opening.
**Why it is recorded rather than quietly fixed:** the research note is the
project's memory, and a corrected line that does not say it was corrected is
indistinguishable from a line nobody checked. The superseded text is struck
through in place, with the photograph that supersedes it named.
**Note on the aperture:** 26 mm was never a sourced figure - it was
`grid_mesh`'s default. The new figure is read off a photograph and is cited as
such. Mesh aperture is a predator-protection property, so if BioGreen can give
the manufacturer's figure it should replace this reading.

### D-056 — The interior lamp is built, because there is now a photograph
**2026-12-13 · Photorealism Phase 01**
Phase 07 recorded the interior lamp as unmodelled and declined to invent one.
`21-q40--wasser.jpg` shows it: a sealed IP65 batten on the ceiling. It is now
modelled, and it rides on the `light` part so it arrives and leaves with the
exterior lamp and the manifest's part list is unchanged.
**Confidence is split on purpose:** the fitting is high - it is plainly in the
photograph - and where it RUNS is medium. One oblique shot puts it on the
ceiling parallel to a wall, and that is all the photograph says.

### D-057 — Screws only where a photograph shows them
**2026-12-13 · Photorealism Phase 01**
Fixing heads are added to the corner posts, the base trim, the roof fascia and
the window jambs, and nowhere else.
**Why:** the brief warns against adding bolts to raise the detail count, and
it is right - invented fasteners are the fastest way to make a model look like
a game asset. Every run here is on a line where `26-...-hauptbild.jpg` or
`12-Q-Raubtierschutz-Boden.jpg` shows the heads, at roughly the spacing they
show. The door surround has none, because at that angle the photographs do
not resolve them.

### D-058 — The droppings grid stays a lattice
**2026-12-13 · Photorealism Phase 01**
PR-023 proposed remodelling the droppings grid as a moulded honeycomb mat.
Not done.
**Why:** it is the same argument that kept the bevel off this part. A
honeycomb over 1.4 x 1.6 m at a realistic cell size is several thousand faces
for a difference you cannot resolve from inside the coop, where the grid is
seen at an acute angle under a bird. If it is ever wanted, it belongs in
Wave 3 as a normal map with an alpha, not as geometry.

### D-059 — Textures are generated here, not downloaded
**2026-12-13 · Photorealism Phase 02**
`blender/textures.py` builds six tileable families — paint, zinc, rubber,
ply, turf, PV — as twelve maps, and nothing is fetched from anywhere.
**Why:** the brief allows original or authorised textures only, and the one
thing that must never happen is the manufacturer's photographs projected onto
the model. Generating them also buys the property a downloaded tile rarely
has: they are exactly tileable, so a 0.5 m square repeats across a 2.4 m wall
with no seam.
**How the scale survives export:** one UV layer in METRES, and each material
puts a Mapping node in front of its texture scaled 1/tile. The exporter turns
that into `KHR_texture_transform`. Verified by parsing the exported GLB and
by watching the WebGL uploads in a browser, not by reading a changelog.

### D-060 — The UV projection is per VERTEX, and that is worth 134 KB
**2026-12-13 · Photorealism Phase 02**
`uv_world()` picks the projection axis from the vertex normal, not the face
normal, so every loop on a vertex gets the same pair and nothing splits.
**Why:** a per-face box projection is the textbook answer and it is
discontinuous wherever the dominant axis changes — on a model assembled from
several thousand small boxes, nearly every edge. glTF can only store a
discontinuity by duplicating the vertex, and the duplicate costs the position
and the normal again as well as the UV. **Measured: 220,640 bytes for the
per-face version, against 215,332 for the entire geometry.** Per vertex it is
86,956.
**What it costs instead:** a little skew where three faces meet and the
vertices disagree about the axis. Every map here is tileable noise with no
horizon and no lettering, and the one map with structure — the PV cell grid —
sits on a flat slab whose vertices all agree.

### D-061 — The green albedo is NOT changed, and now there is a measurement
**2026-12-13 · Photorealism Phase 02**
`qa/photorealism/tools/sample_colour.py` reads the coated green and the
galvanising off the photographs, decoding sRGB properly and white-balancing
the studio shot on its own background.

| photograph | green, R/G and B/G | condition |
| --- | --- | --- |
| `26-...-hauptbild` | 0.58 / 0.68 | studio, white backdrop, neutral |
| `27-...-wetterfest` | 0.66 / 0.24 | full sun |
| `35-...-versetzbar` | 0.83 / 0.78 | overcast |
| **the model** | **0.58 / 0.42** | — |

**The three photographs disagree with each other by far more than any of them
disagrees with the model.** The blue ratio alone spans 0.24 to 0.78. There is
no defensible way to pick one, so the Phase 02 finding stands: the albedo is
right and the lighting is what differs. PR-002 said not to change it; this is
the measurement that backs it up rather than repeating it.
**Galvanising fares better:** the studio corner post reads neutral
(1.00/1.00) and the skirt close-up slightly cool (0.88/1.06); the model sits
between them at 0.91/1.07. PR-008 verified.

### D-062 — Roughness map means are measured, not written down
**2026-12-13 · Photorealism Phase 02**
A roughness map here is a MODULATION hovering just under white, and the
material's own number rides in front of it as a Math MULTIPLY that the
exporter writes as `roughnessFactor`. The divisor has to be the map's actual
mean or the two do not cancel.
**Why it is a decision and not a detail:** the first cut used hand-written
constants and every one of them was wrong. The exported file said so out
loud — `coop_green` came out at `roughnessFactor` 0.83 where Phase 03 had
measured 0.38, and `panel_white` hit the clamp at 1.00. `ensure()` now
measures each map and `wire()` divides by that, which cannot drift when a map
is redrawn.

### D-063 — Glazing is alpha, and the kit now agrees with the renderer
**2026-12-13 · Photorealism Phase 02**
The kit's `glazing` material is transparent in Blender too, at the same 0.28
the renderer has used since Block B.
**Why alpha and not `KHR_materials_transmission`:** transmission in three.js
means re-rendering the scene into a buffer, for one 0.40 × 0.44 m pane seen
against a dark interior. The brief allows "an optimized browser-compatible
alternative" and this is one.
**What changed is the agreement.** The kit used to carry an opaque stand-in
that only Cycles ever saw, so a Blender render and the browser showed
different windows. They now show the same one.
**The physical glazing is still separate from the interior view's ghosting:**
Coop.tsx fades the real materials and restores them from a saved base state.
There is no second "transparent wall" material for the two to be confused
with.

### D-064 — The door's window had never been cut
**2026-12-13 · Photorealism Phase 02**
The pane and both its frames have been in `_door` since the door was built,
and the leaf behind them had no hole in it: the glass was embedded in 45 mm
of green steel, so what a customer saw through that galvanised surround was
the door.
**How it was found:** a material close-up aimed straight at the glazing came
back flat green. At any ordinary distance a green rectangle inside a frame
reads as a window with something dark behind it, which is why eleven phases
of screenshots went past it.
**Risk:** none that the audit can see — a boolean cut only removes material,
so no clearance can get worse. Re-run anyway: 456 pairs, 0 unexpected.

### D-065 — The tyre is charcoal, not black
**2026-12-13 · Photorealism Phase 02**
`RUBBER` goes from 0.014 to 0.021 linear.
**Why:** the brief asks for this one by name, and it is right. At 0.014 the
sidewall had no shading left to read and the new tread blocks disappeared
into their own shadow. A tyre photographs as a very dark grey and never as
zero.

### D-066 — The perches are battens on white steel, not poles on galvanising
**2026-12-13 · Photorealism Phase 03**
`part_perches` now builds rectangular planed softwood rungs, 85 × 38, on
white-painted steel stringers with an angle bracket under every rung.
**Why:** `31-...-artgerecht.jpg` is a clear shot straight down the ladder and
every rung is a batten laid flat with its arrises eased; `21`, `28` and `32`
agree, and all four show the stringers as white painted steel rather than
galvanising. The CAD cutaway draws the rungs round, and it draws a lot of
things round.
**What did not move:** `PERCH_X0/X1`, `PERCH_Y0/Y1`, `PERCH_Z0/Z1` and
`PERCH_N`. Only the section changed, and the audit was re-run.

### D-067 — The droppings grid is light grey plastic
**2026-12-13 · Photorealism Phase 03**
`kotrost` goes from 0.200 linear to 0.400.
**Why:** `30-...-nestaustrieb.jpg` and `31-...-artgerecht.jpg` both put the
grid beside the Siebdruck floor, and it is markedly BRIGHTER than the floor
and close in value to the white wall lining. The old comment reasoned that a
plastic grid ought to be darker than the galvanising around it. The product
disagrees, and a reasoned value is still a guess when a photograph is
available.

### D-068 — The nest gains its red shutters
**2026-12-13 · Photorealism Phase 03**
Two rigid red flaps on the room side, a finger gap between them; dark
film-faced ply cheeks instead of white; a pale coated-ply lid and front;
rectangular landing battens on brackets; round galvanised tube legs; a black
rubber grip on the lever.
**Why the shutters are ADDED and the green fringe stays:** they are different
things doing different jobs. The fringe darkens the nest so a hen will use
it; the red flaps are the *manueller Nestaustrieb* the product page names —
you drop them at dusk so the hens cannot sleep in the nest. `30` shows the
green mesh of the nest floor through the gap between the two red flaps, so
both are present at once.
**They are also the only strong colour in the interior**, which is most of
why the nest now reads as the fitting in the photograph.

### D-069 — The bell drinker hangs
**2026-12-13 · Photorealism Phase 03**
A yellow adjuster on the bell, a green cord from it to the ceiling, a
translucent supply hose, and a yellow valve where the hose meets the ceiling.
**Why:** `31-...-artgerecht.jpg` and the sixth panel of
`28-...-lieferumfang.jpg` both show the bell suspended, which is how a
drinker's height is set. The pan does not move — it still rests on the floor,
which is what `34-...-ausstiegsklappe.jpg` shows through the pop hole and why
the earlier reading was reasonable. Everything added is above the pan.

### D-070 — PR-024: the evidence is now four photographs to one drawing
**2026-12-13 · Photorealism Phase 03 · STILL NOT CHANGED**
The water tank was blocked in photorealism Phase 00 as a genuine conflict
between manufacturer sources. It is no longer evenly balanced.

| source | what it shows | kind |
| --- | --- | --- |
| `21-q40--wasser.jpg` | white translucent tank, wall bracket, straps | photograph |
| `28-...-lieferumfang.jpg` | the same, captioned *Trinksystem 100 L* | photograph, official spec card |
| `31-...-artgerecht.jpg` | the same, with the hose running to the drinker | photograph, official spec card |
| `32-...-trinksystem.jpg` | the same, captioned *100 L Trinksystem* | photograph, official spec card |
| `25-Unbenannt-1_….png` | a blue box on the raised platform | **untitled CAD illustration** |

**The model still follows the drawing**, because moving the tank changes the
interior layout, the stand disappears, a bracket and straps and a filter
appear, and the collision audit changes with it — and because this was called
BioGreen's decision twice in writing. It is one commit's work once somebody
says so.
**The recommendation is unambiguous:** build what the photographs show.

### D-071 — The restore check measures pixels instead of hashing the file
**2026-12-13 · Photorealism Phase 03**
`qa/shot_interior.mjs` asserted that leaving the interior restores the
exterior by comparing a SHA of two PNGs. Byte equality stopped holding.
**Why it was the proxy that broke, not the restore:** the kit gained hair-thin
geometry — a 3.5 mm drinker cord, a 6 mm hose — and the door's pane is cut
now, so the interior shows through transparent glass from outside. Both put
sub-pixel edges in frame, and an antialiased sub-pixel edge does not have to
resolve to the same coverage twice. On a failing run, **five pixels out of
1,296,000 moved and the largest channel difference was 3 of 255.**
**The assertion is now the thing it always meant** — the images agree — at a
bar far below anything a real fault could hide under: 40 pixels in 1.3
million and no channel past 8/255. A component left a millimetre out of place
moves thousands of pixels; a material restored wrong moves a whole surface.
It currently reports **0 pixels moved, max 1/255**.
**This is written down because weakening a test to make it pass is exactly
what the Phase 10 brief forbade.** The byte hash is still tried first and
still passes on its own terms when it can.

### D-072 — The audit caught the hose running through the lamp
**2026-12-13 · Photorealism Phase 03**
The first routing of the drinker's supply hose was a straight diagonal across
the ceiling from the tank to the bell. It went through the interior batten —
16 faces, found by `blender/audit.py`, not by looking at a render.
**The fix was also the more accurate answer:** every photograph runs the hose
along the wall and the ring beam, because that is where the clips are. Two
axis-aligned legs instead of one diagonal.

### D-073 — The studio is a new file; the evidence rig is untouched
**2026-12-13 · Photorealism Phase 04**
`blender/studio.py` and `blender/render_studio.py` are new.
`render_views.studio()` is not changed by a line.
**Why:** `render_views` carries EVIDENCE lighting. It is identical for every
run on purpose, so that a difference between two render sets is a difference
in the model and nothing else — that is the whole basis on which Phases 01,
02 and 03 compared a before against an after. Changing it would make every
one of those comparisons unreproducible after the fact.

### D-074 — AgX, chosen by measurement
**2026-12-13 · Photorealism Phase 04**
The view transform for reference renders is **AgX with the Base Contrast
look**, at exposure −1.00.

| transform | lit green, G | lit/shade contrast |
| --- | --- | --- |
| **AgX — Base Contrast** | **0.2159** | 4.08 |
| Filmic | 0.2582 | 3.30 |
| AgX — Punchy | 0.1221 | 5.28 |
| **the photograph** | **0.2159** | **3.85** |

AgX lands the green exactly on the manufacturer's own studio shot and holds
the contrast. Filmic is 20% hot and flattens it; Punchy crushes the shaded
wall, because a punchy look on a product that is already dark olive has
nowhere to go. All three are rendered and kept under
`qa/photorealism/studio/` so the choice can be looked at.

### D-075 — The lighting is calibrated against the hero photograph
**2026-12-13 · Photorealism Phase 04 · closes PR-030**
Key 5800 W at 4 × 3 m, fill 540 W at 6 × 4 m, rim 1100 W, world 0.13,
exposure −1.00.

| | render | photograph |
| --- | --- | --- |
| lit wall | 0.1714 0.2195 0.1500 | 0.1248 0.2159 0.1470 |
| shaded wall | 0.0423 0.0545 0.0382 | 0.0331 0.0561 0.0409 |
| contrast | 4.03 | 3.85 |

**Green and blue land within a few per cent. Red runs about 1.3× the hero
photograph's, and that is reported rather than chased** — the three reference
photographs disagree with each other about R/G by far more than that (0.58
studio, 0.66 sunlit, 0.83 overcast) and this render's 0.78 sits inside their
spread. Tuning red to one of them would be fitting noise.

The fill is about a sixth of the key, not a quarter. A quarter was the first
setting and it erased the shadow the key had just made: the contrast came
out at 2.57 against the photograph's 3.85.

### D-076 — The sweep is neutral, because a warm one tinted the product
**2026-12-13 · Photorealism Phase 04**
The cyclorama is grey at (0.420, 0.421, 0.428) — a fraction cooler than
neutral.
**Why:** it was warm grey first, which is the conventional choice. Measured,
it bounced warm light back onto the walls and pushed the green's red up by
2% and its blue down by 4%, on a product whose colour is the thing being
judged. A sweep that changes the answer is not a background.

### D-077 — The cutaway deletes faces; it does not use a boolean
**2026-12-13 · Photorealism Phase 04**
Hiding `roof` does not open this coop — the shell carries its own white
ceiling, because the panels really do, so a camera above a roofless coop
looks at a blank white lid.
**The first fix was a boolean and it produced a green box twice the height
of the coop.** `shell` is forty-odd pieces joined into one mesh — panels,
linings, floor, ceiling, trims and a hundred loose screw heads — and an EXACT
solver has no defensible answer on geometry like that. `part_shell`'s own
cuts work because they happen BEFORE the join, on single closed walls.
So the ceiling faces are deleted directly, in the render scene only, with
30 mm of clearance that keeps the white inner skin on the walls. The second
attempt had only 5 mm and took the lining off the top of every wall, so the
cutaway looked into a green box — which is exactly what the inside of this
coop is not.

### D-078 — AgX in the browser too, and calibrated the same way
**2026-12-13 · Photorealism Phase 05**
`gl.toneMapping = AgXToneMapping`, exposure 1.75, replacing ACES Filmic at
1.5. three.js has had its own AgX since r160 and it is close enough to
Blender's to calibrate against the same patches.

| | browser | photograph | ratio |
| --- | --- | --- | --- |
| lit wall | 0.1845 **0.2195** 0.1845 | 0.1248 **0.2159** 0.1470 | 1.48 / **1.02** / 1.25 |
| shaded wall | 0.0369 **0.0561** 0.0296 | 0.0331 **0.0561** 0.0409 | 1.11 / **1.00** / 0.72 |
| lit : shade | **3.91** | **3.85** | 1.02 |

**Green lands within 2% and the shaded green exactly; the contrast within
2%.** Red runs about 1.5× and blue 1.25× the photograph's, where Blender ran
1.37 and 1.02 — three.js's AgX is a little less saturated than Blender's, and
a neutral environment adds desaturated light on top. Reported rather than
chased, on the same grounds as D-075: the three reference photographs
disagree with each other about R/G by more than the gap between any two of
these.
**The settings are NOT Blender's**, and could not be: three rasterises
against a prefiltered environment map where Cycles path-traces a room. The
measurement is what matches, not the numbers.

### D-079 — The browser's studio environment is DARKER than Blender's
**2026-12-13 · Photorealism Phase 05**
The equirect gradient is linear ~0.25 at the zenith where the Blender world
is 0.88, and the key and fill are painted on as bright blobs.
**Why:** in three a prefiltered environment map supplies the diffuse ambient
as well as the specular, so a map bright enough to *look* like a studio
floods the shaded wall. Measured, the first version gave a lit : shade
contrast of **1.54** where the photograph has 3.85 — the product was evenly
lit and had no form at all.
The fix is the one a real studio uses: **dark walls, bright softboxes.** The
gradient is low and the blobs stay white, so metal still has a shape to
mirror and the shaded wall still goes dark.

### D-080 — Variance shadow maps, because a softbox has a penumbra
**2026-12-13 · Photorealism Phase 05**
`shadows={{ type: VSMShadowMap }}`, radius 26, 28 blur samples.
**Why:** the key stands in for a 4 × 3 m softbox at 8 m, which throws a
penumbra about a third of a metre wide. A directional light throws a hard
edge, and PCF-soft has a fixed kernel that ignores `radius` — so the first
cut put a hard black quadrilateral on a studio floor. VSM takes a blur
radius, which is the only way to get a penumbra out of a light with no area.
**The radius is in shadow-map TEXELS**, not world units: on a 2048 map across
a 12 m camera, the 7 that looked reasonable is four centimetres.

### D-081 — The fog IS the horizon, so it has to match the sweep
**2026-12-13 · Photorealism Phase 05**
Fog colour `#44454a`, matching the backdrop at the row the floor's far edge
lands on.
**Why:** the floor runs to 110 m and the fog's far plane is at 46 m, so
everything beyond it is pure fog colour — the fog is not haze here, it is the
horizon. Darkening the backdrop without moving the fog left a hard black
stripe along the top of the canvas.
**And the backdrop texture is square now.** three draws a plain-texture
background with COVER behaviour, so an 8 × 256 gradient is scaled to the
viewport's width and almost all of it ends up off-screen. That is why four
rounds of changing it moved nothing: the patch that was supposed to be
measuring the sweep was measuring the fog, and it read a constant 0.5089
every time.

### D-082 — The four-way comparison ships as three panes
**2026-12-13 · Photorealism Phase 05**
The brief asks for manufacturer reference / original browser / Blender render
/ enhanced browser, side by side. The committed composites carry **three**:
the manufacturer's photograph is not in them.
**Why:** `AGENTS.md` forbids committing third-party reference photography,
and a composite is a copy. The comparison against the photograph is still
made — it is the calibration table above, which is a stronger claim than a
visual pairing because it is a number anyone can re-measure with
`qa/photorealism/calibrate_browser.mjs`.

### D-083 — A `tint` nudge on the browser material profiles
**2026-12-13 · Photorealism Phase 06**
`Profile` gains an optional `tint`, a multiplier on the base colour, applied
in `dressPart`.
**Why:** the window sash measured at **1.51 of the lit wall where the
approved Blender render has 0.30** — five times too bright, a flat white
rectangle where Blender shows corrugation. `env` and `roughness` alone could
not close it.
**What it is and is not:** it compensates the RENDERER, not the product. The
kit's albedo is untouched, so the Blender renders, the exported GLB and the
sampled values all stay true; only what three draws is nudged. That is
exactly what this table was built for — the type's own comment has said
"nudges, in the rare case the browser needs a different answer to Cycles"
since Block B.
**Measured after:** sash at **0.33** against Blender's 0.30.

### D-084 — The roof is left alone, and the finding is shipped instead
**2026-12-13 · Photorealism Phase 06 · OPEN**
The roof measures **1.58 of the lit wall where the approved Blender render
has 0.50** — three times too bright, on the largest surface in a
three-quarter view.

| tried | effect |
| --- | --- |
| `envMapIntensity` 0.5 → 0.22 | none |
| `envMapIntensity` → 0.0 | −13% |
| hemisphere 0.26 → 0.0 | none |
| key height 6.6 → 3.0 | −7%, and it broke the wall calibration |
| tint scaling the albedo 5× | −11% |

**Whatever lights that surface is not its reflection, its ambient or its base
colour.** No change was made: a nudge that measures as a no-op is worse than
no nudge, because it leaves a confident comment where there is no
understanding. `scene/materials.ts` carries the finding where the next person
will meet it, and `FINAL_VISUAL_AUDIT.md` §4 proposes the experiment that
would isolate it — one flat upward-facing quad in both renderers, one light,
no environment, no texture.

### D-085 — This audit records its own failed measurement
**2026-12-13 · Photorealism Phase 06**
The first roof patch straddled the slab's lower edge, so two thirds of it
was wall and trim. It took blacking the roof out entirely — and still
reading 0.23 — to expose it. Three rounds of material sweeps before that
produced identical numbers to four decimal places, which should have been
the tell and was not read as one.
**Why it is written down:** the Phase 10 audit of the enhancement programme
recorded its own false alarm on the same grounds, and the reason holds. An
audit that quietly deletes its own mistakes is worth no more than the claims
it was brought in to check — and in this case the mistake is load-bearing,
because it is why §4's conclusion is "three causes ruled out" rather than
"cause found".

---

## D-086 · The marker's position carries no CSS transition, ever

**2026-12-13 · Hotspot phase**
Tailwind's bare `transition` includes `transform`, at 150 ms. On an element
whose transform is rewritten every frame from a projection, that is not an
animation, it is a lag: the marker was drawn up to **264.5 px** from where it
had been computed, measured as the gap between `element.style.transform` and
`getComputedStyle(element).transform`.
**The rule:** the element that carries a projected position gets no
transition, and no class that could add one. Appearance lives on a child.
**How a breach shows:** `qa/shot_hotspots.mjs` asserts the chase at 0.6 px.

## D-087 · Per-frame overlay work runs inside the render loop

**2026-12-13 · Hotspot phase**
The overlay had its own `requestAnimationFrame`. Two rAF loops have no
ordering guarantee, and drei's `OrbitControls` damps at priority -1 with the
render after priority 0, so an overlay scheduled first reads the camera a
frame stale.
**The rule:** anything that must agree with the rendered frame is called from
a priority-0 `useFrame` and refreshes `matrixWorld`/`matrixWorldInverse`
itself. `anchorStore.onFrame` is the seam.

## D-088 · "Stopped" is a threshold; damping decays towards one

**2026-12-13 · Hotspot phase**
Overlap was resolved when the camera settled, and a pair resolved at 36 px was
later found 31 px apart. The first two explanations offered were wrong — a
settling tail had been assumed away. Measured over eight settled orbits: the
markers kept moving by up to **5.8 px after the resolution had already run**.
**The rule:** the overlay re-resolves three times across the half second after
a settle, and the desktop separation is 40 px rather than 36 to cover the
remainder. Both numbers come from that measurement.
**Why it is written down:** the wrong first instinct was the interesting part.
Re-aiming the measurement was a real fix to a real measurement bug and changed
the number by nothing at all, which is exactly when it is tempting to stop.

## D-089 · A component is offered where you could reach it, both ways round

**2026-12-13 · Hotspot phase**
Interior fittings were appearing in the exterior view — correctly, by the
occlusion rules, because the glazing has been real glass since photorealism
Phase 02 and a ray to the perch ladder passes straight through a window.
**The rule:** `outside` components are not offered in the interior view, and
`interior` components are not offered outside it. Openings belong to both; a
pop hole is a hole from either side. A selection the view stops offering has
its panel closed, the same way Phase 06 handles one an option swaps away.

## D-090 · No grouped markers, for the reason the bell drinker has no hotspot

**2026-12-13 · Hotspot phase**
The brief allows merging close components into one contextual marker. A
grouped marker has to be named, and the only honest name for "the wheel and
the skid together" is one this product does not have.
**The rule:** close markers are suppressed by priority, not merged. Same rule
as D-033: the model may say less than the product, never more.

---

## D-091 · Where a customer stands is measured, and there is one of them

**2026-12-13 · Interior tour**
`blender/viewpoints.py` projects every triangle of every solid thing inside
the coop into a 20 mm plan grid — counting only the triangles whose height
range overlaps the column a standing body sweeps — and distance-transforms
what is left. At a 0.25 m body radius the answer is **one island of 0.07 m²**
at (0.458, 0.752), and it is the same island at every radius from 0.18 to
0.30 m.
**The rule:** the camera position and the four headings are generated into
`scene/viewpoints.ts` by that script and never edited by hand.
**Why it is written down:** the brief asked for two or three viewpoints and
the geometry permits one. Reporting one, with the sweep that proves it, is
the answer; inventing a second would have been the easy thing.

## D-092 · A sparse test of a column is not a test of a column

**2026-12-13 · Interior tour**
The first clearance map cast horizontal rays at four heights and reported the
best standing position in the coop to be on top of the droppings grid, inside
the perch ladder. The lowest sample grazed the grid's top surface; the rays at
head height passed between the rungs.
**Why it is written down:** the wrong answer was specific, confident and
plausible — 0.59 m of clearance, better than the right answer's 0.35 — and
the only thing that exposed it was knowing where the furniture is.

## D-093 · No walking inside

**2026-12-13 · Interior tour**
The floor a body fits on is 0.07 m² in one patch by the door. A walking
system over that is a collision system nobody can test.
**The rule:** the camera stands at the measured point and turns. It cannot
escape, cannot clip a wall and cannot end up inside the feeder — not because
something stops it, but because there is nothing to stop. Zoom changes the
field of view, which also moves nothing.
**How a breach shows:** `qa/shot_walkthrough.mjs` drags 32,000 px in eight
directions, runs the zoom to both stops, and reads the eye back.

## D-094 · One Escape, innermost first

**2026-12-13 · Interior tour**
Three separate listeners, one per thing that can take over the screen, all
firing together. Harmless until the tour arrived, when Escape to close a
fitting's panel also put the customer back outside.
**The rule:** one handler, ordered — selection, then the tour, then
presentation.

## D-095 · One reading of "indoors"

**2026-12-13 · Interior tour**
The markers asked `inside || walk`; the rule that clears a selection the view
no longer offers asked `inside` alone. Clicking the feeder from inside
selected it and immediately deselected it.
**The rule:** the predicate that decides what is reachable lives in one place
and both call it.

## D-096 · Measure the render, not the interface

**2026-12-13 · Interior tour**
The first interior brightness reading said a quarter of the frame was blown.
The canvas is full-screen with the header, the configuration rail, the tour
panel and the open-controls painted over it, and most of those are white.
Masked, the real figure was 1 %.
**The rule:** any pixel measurement of the scene masks the interface first,
and names the mask.
**Why it is written down:** the lights had already been cut on the strength
of the bad number. The cut was right for another reason — the screenshot was
blown too — but the number that justified it was worth nothing, and that is
exactly the kind of coincidence that hides a broken instrument.

---

## D-097 · The camera flies in only where the rays say it can

**2026-12-13 · View transitions**
`scene/path.ts` casts five rays per leg — a centre line and four offset by a
shoulder — along the route from wherever the camera is, through a gate a
stride outside the door and a threshold just inside, to the standing place.
Every leg clear means a glide; anything solid means a cross-fade.
**The rule:** the camera is never animated through geometry, and the branch
taken is published on the curtain as `data-why` so it can be checked rather
than believed. The harness measures the camera's distance from the tested
polyline: 0.001 m over 162 samples.
**What falls out of it:** you can only walk in through a door somebody has
opened. That was not coded; it is what the test says.

## D-098 · Anything that must agree with the first frame is a layout effect

**2026-12-13 · View transitions**
`useEffect` is passive. React may run it after the browser has painted, and
R3F's loop is a `requestAnimationFrame` — so a frame was drawn with the tour
already on and the effect not yet run, that frame moved the camera to the
standing place, and the effect then recorded the camera's position as the
place it had come from. Every exit afterwards tested a path from the seat to
the seat, found it clear, and offered to glide a distance of zero.
**The rule:** state that must be captured before the renderer can act on a
prop is captured in `useLayoutEffect`.

## D-099 · Lights are mounted all the time, at zero intensity

**2026-12-13 · View transitions**
Adding or removing a light changes every material's program and three
recompiles the lot. Doing that when the customer asks to step inside cost a
**500 ms stall**; the glide's first frame then carried half a second of delta
and swallowed three quarters of the move.
**The rule:** the interior rig is always in the scene and ramped by
`anchorStore.inside01`, which also cross-fades the two rigs over the glide
instead of swapping them at its end. First camera movement is now 32 ms after
the click.
**What it costs:** about 4 % of the exterior frame rate at a 6× CPU throttle,
because every light that exists is evaluated in every fragment shader. Half
of that came back by folding the interior's ambient into its hemisphere
light. Measured both ways; the stall was the worse of the two.

## D-100 · A mode change cuts the markers; motion fades them

**2026-12-13 · View transitions**
The 100 ms fade is right for ordinary camera motion, where the markers belong
to the view still on screen. A change of mode replaces the scene, so those
hundred milliseconds are the old view's furniture lying over the new one.
Measured: two markers, every time.
**The rule:** `frozen` hides with no transition at all.

## D-101 · A generated file is still code, and can still be shadowed

**2026-12-13 · View transitions**
`viewpoints.py` already used `cx` for the standing position; the new
entry-point code reused the name for the door's centre line, and `WALK.x`
silently became 0.760 instead of 0.458 — the viewpoint moved into the
doorway. Nothing looked wrong: the generated file was still well-formed and
the camera still ended up somewhere inside the coop.
**The rule:** the generator names its locals for what they are, and the
browser harness asserts the published eye against the generated constants
rather than against a remembered number.

---

## D-102 · The per-frame edge test needs hysteresis

**2026-12-13 · Independent QA**
Whether a marker is inside the area the interface leaves free is tested every
frame, because a marker must disappear the moment it leaves the screen. But
OrbitControls' damping keeps the camera drifting by fractions of a pixel for
seconds after a drag, and a marker on the margin flipped in and out with it:
**six visibility changes over 495 frames of a scene nobody was touching**.
**The rule:** a marker has to come 8 px further inside than it went out
before it is offered again.
**Why it needed an audit to find:** every earlier harness sampled the markers
once per settle and asked what was visible. None of them watched a still
scene for two and a half seconds and asked whether the answer kept changing.

## D-103 · QA runs against the production build

**2026-12-13 · Independent QA**
This project has already shipped one defect that existed only there: drei's
`<Html>` threw a `removeChild` NotFoundError under React 19 in the production
build and only warned in development.
**The rule:** the interaction QA targets `vite preview` over `dist/`, and the
target is named at the top of its report.

## D-104 · A check that cannot fail is not a check

**2026-12-13 · Independent QA**
The overlap test reported *"no two markers ever overlap: Infinity px apart,
markers 0 px wide"* and scored it a pass. There had never been two markers on
screen at once in any of its fourteen stops.
**The rule:** a comparative check asserts first that it had something to
compare — here, that at least eight of eighteen stops showed a pair — and the
count goes in the report beside the result.
**Four of this audit's five instrument faults** would have been filed as
defects against the application. They are written up in §5 of the report for
that reason.

## D-105 · Deployment is not something this session can do

**2026-12-13 · Independent QA**
`vercel whoami` exits 1 with *Logged out*; `vercel login` is an interactive
browser flow. `vercel deploy --temporary` would work without a login, and
would publish BioGreen's work in progress to a URL public to anyone holding
it.
**The rule:** no deployment without the user saying so in as many words, and
the enhancement is not marked complete while BL-R28 and BL-R29 are unmet.

## D-106 · The cutaway is a cut, not a sheet of glass

**2026-12-18 · Phase 03**
Fourteen parts at opacity 0.13 is not one veil, it is eight on a line of
sight. The green read as off-white, the fittings sat behind a haze, nothing
cast a shadow, and the floor was see-through — a wheel was visible from
inside the coop.
**The rule:** the cutaway removes the one or two walls between the camera and
the inside with clipping planes, and makes nothing see-through. Real glazing
stays glass; artificial transparency is gone from the view entirely.
Measured: the cutaway got 56% faster (62.5 → 97.4 fps at 6× CPU throttle)
and 21 draw calls cheaper.

## D-107 · Carry the clipping planes always, and pay for it

**2026-12-18 · Phase 03**
three.js keys a shader on how many clipping planes a material carries, so
attaching them when the view opens rebuilds every one of them in the first
frame of the transition — the mistake the interior lights made before they
were mounted at zero intensity.
**The rule:** attach at kit load, park when idle. Measured cost against a
same-session control with clipping off: **117.9 → 98.7 fps at 6× throttle in
the exterior, a 16% CPU-side charge the exterior view does not use.** Taken
deliberately: at 98.7 fps throttled 6× there is no frame to drop, and a hitch
every time the customer opens the cutaway would be seen every time.

## D-108 · Measure the mesh, do not add up the constants

**2026-12-18 · Phase 03**
The cut was placed at PANEL_T + LINING_T = 48 mm, which is what parts.py
says a wall is. It left a white picket fence across the opening: the lining
is built from the same ribbed section as the outer panel, turned round, so
its ribs point *into* the room. 53 mm put the plane level with the rib tips
and three.js keeps what is on a plane, so the fence came back as
zero-thickness slivers.
**The rule:** the number came from the built mesh — `lin_right` runs
x 1.1470..1.1600 against a body half-width of 1.2000 — and the test adds the
four terms up out of parts.py so it cannot drift back. Reading the constants
is what produced the fence twice.

## D-109 · A material may be split so the renderer can address a piece

**2026-12-18 · Phase 03**
The ceiling is a piece of `shell`, so the vertical cut barely grazed it:
taking the roof off left a white slab over the whole interior. There was no
handle on it that did not also take the linings.
**The rule:** `blender/materials.py` gives it `ceiling_white` — identical
white, identical texturing — purely to be addressable. Geometry, part names,
openings and the manifest are untouched; the manifest came back
byte-identical apart from `kitBytes`, and `audit.py` reported 0 unexpected
intersections with nothing added to EXPECTED. A material split is a
presentation change. Moving a vertex would not have been.

## D-110 · A Raycaster does not honour a clipping plane

**2026-12-18 · Phase 03**
The hotspot overlay raycasts to decide what hides a marker. A cut wall is
gone from the picture and still in the scene, so left alone the overlay would
have found it standing in front of everything inside and hidden every
interior marker in the one view whose purpose is the fittings.
**The rule:** the occlusion test asks whether the hit POINT survives the
material's clipping planes, not whether the object has any. Half a wall can
be cut while the other half stands, and only the half still there hides
anything.

## D-111 · Ask whether a piece touches anything, not only whether it touches too much

**2026-12-18 · Phase 04**
Four instruments, six phases, and every one of them asked the same shape of
question: does this intersect that? A bracket that misses its wall by 4 mm
intersects nothing and passes all four. So does a box wound inside out,
because for a symmetric section that is invisible in the silhouette.
**The rule:** `blender/audit_mount.py` asks the other three questions —
attached to anything, built twice, wound which way out. Its first honest run
found **163 pieces inside out, 12 attached to nothing, and a 58 mm hole
through the middle of each wheel**. All of them now zero.

## D-112 · A left-handed frame is a silent defect

**2026-12-18 · Phase 04**
`bar_between()` built its cross-section from `(s, t, d)` with
`t = s.cross(d)`. That frame is left handed, so every face came out with its
normal pointing into the solid — 163 pieces, across chains, chamfers,
drawbar legs, braces and coupling levers.
**The rule:** `t = d.cross(s)`. Flipping `t` mirrors a section that is
symmetric about it, so no vertex moves and only the winding changes.
Confirmed by two independent tests — signed volume, and the fraction of
faces pointing away from the piece's own centroid — which agreed on all 163.

## D-113 · Test the comment that says nobody will notice

**2026-12-18 · Phase 04**
`parts.py` keeps the wheel's hub stub 321 mm short of the axle and calls it
"a stub nobody can see the inboard end of anyway". That is a claim about the
camera, and the camera is measurable.
**The rule:** it was tested, not taken. `OrbitControls` clamps
`maxPolarAngle` to `π/2 − 0.04`, so the camera can never get under the coop;
at the clamp, skirt off and zoomed in, the chassis rail hides the whole
under-floor region. The claim held, so G-020 is **accepted rather than
fixed** — and the evidence is two browser frames, not a sentence. The same
test applied to the wheel's outer face found the opposite: a hole you can
see straight into (G-018).

## D-114 · `(x or 1)` is not a default when x can be zero

**2026-12-18 · Phase 04**
The line summarising the two winding tests read
`(r['facesPointingOut'] or 1) < 0.5`. A piece with 0.0 of its faces pointing
outward — every single one wrong — is falsy, so `or 1` replaced it, and the
summary said the two tests agreed on **none** of 163 pieces when they agreed
on all of them.
**The rule:** compare to `None`. Had the summary been trusted, the worst
finding of the phase would have been written off as one test's noise. This
is the third instrument fault this project has caught before it lied, and
they are written up each time for the same reason: an instrument fault filed
as a defect is worse than no instrument.

## D-115 · Mutual exclusion is not duplication

**2026-12-18 · Phase 04**
The duplicate check reported 13 pieces built twice — every one of them
hardware shared between `door` and `door_large`, which are alternatives that
no configuration has together.
**The rule:** co-visibility comes from `shots/configs.json`, the
application's own enumeration, so the check cannot drift from the real
configuration rules. 0 duplicates, and 13 shared between parts that never
appear together, reported as a separate number rather than exempted by name.

## D-116 · The audit's conclusions belong in the test suite

**2026-12-18 · Phase 04**
Phase 01 put the pop hole's hinge back on its own axis — 16.45 mm to 5.41 —
and the only thing holding that in place was a report nobody runs.
**The rule:** `configurator/src/scene/geometry.test.ts` reads
`attachment.json` and `mount.json` and asserts them, including that the
mounting check measured a neighbour for every piece, so it cannot pass by
having nothing to measure. A correction made in one phase can no longer come
undone quietly in the next.

## D-117 · The cheeks are trapezoids, cut to the lid

**2026-12-18 · after Phase 04, found by eye**
The nest's side cheeks were `box()` — rectangles, flat-topped at z 1.850
across the full 560 mm depth — under a lid that falls 16.5° from the wall to
the room side. At the wall that is correct and the lid laps 12.6 mm over the
ply; at the front the cheek stood **153.2 mm above the lid**, so from inside
the coop the lid read as a bar slicing diagonally across a tall brown panel.

**The rule:** a part whose top carries a sloping board is cut to that board.
`plate_x()` extrudes a `(y, z)` profile along x, and the cheek's top edge is
derived from `NEST_LID_W`/`NEST_LID_R`, so it stays parallel to the lid if
either ever moves. 580 mm at the wall, 414 mm at the front.

**What this says about the audit suite.** Four instruments pass this defect
and always would. A cheek 153 mm too tall penetrates nothing, touches the lid
correctly at the hinge end, and is a closed, correctly wound solid, so the
intersection, attachment, winding and duplicate tests are all satisfied. It
is *dimensionally wrong while being topologically perfect* — a class the
suite has no instrument for. It was found by a person looking at the model
and asking whether the shape was right. That remains the only method that
finds this class, and it is a reason to keep showing renders to someone, not
a reason to add a fifth audit.

## D-118 · A paraphrase is not a source

**2026-12-18 · after Phase 04, found by eye**
The nest lid was two leaves of brown ply folding sideways on a centre hinge.
It is one galvanised slab hinged along its **wall edge**, opening up and
over, with the red shutters fixed to its free edge so they travel with it.

All of it rested on one line in `reference/spec-huehnerbaron-40.md`:

> Nest roof half-opens inside for cleaning.

"half-opens" was read as "splits in half". That line is the **only entry in
that Fittings list with no German original recorded beside it** — every
neighbour keeps one: *Schiebefenster mit Schutzgitter*,
*Abroll-Familienlegenest*, *Nestaustrieb*, *Ausstiegsklappe*,
*Sitzstangenleiter*. A paraphrase with no source behind it was carrying four
decisions: how many leaves, which axis, what material, and whether the
shutters move.

**The rule:** where a spec line in this repository has no original recorded
beside it, it is a note, not a source, and it does not get to settle
geometry on its own. The source line is kept and annotated rather than
rewritten — it is a record of what the page said, and the correction belongs
beside it, not on top of it.

**What the model cannot do.** The lid swings 36.1°, not the ~120° the
photograph shows. There are 248 mm of headroom over the hinge and `lid_grip`
reaches the ceiling at 38.2°, measured. Opening it further means the nest
sits lower, which is **G-011** and still the owner's to decide. The limit is
recorded as a measurement, not presented as the real thing.

**And one exemption not taken.** Re-attributing the lid to its own part
surfaced an 8 mm overlap with the left window's reveal that
`('nest', 'windows')` in `EXPECTED` had been covering all along. The lid was
moved 9 mm clear instead of adding `('nest_lid', 'windows')` beside it: a
carcass resting against a reveal is not a moving part sweeping through one.
The carcass's own share is **G-023**, open, because the cure is to move a
researched position.

## D-119 · The paraphrase was right; I misread which half

**2026-12-18 · Phase 01, mechanical fidelity**
D-118 concluded that "Nest roof half-opens inside for cleaning" was an
unsourced paraphrase that had misled the model. **That was wrong, and the
correction matters more than the original finding.**

`reference/images/30-Q0040-SP-05-nestaustrieb.jpg` — which was in this
repository the whole time — shows at full size that the nest roof **is two
panels**: a fixed REAR panel whose front edge overhangs a moving FRONT
panel, with a shadow gap and a light tan plywood edge on both. The roof
really does half-open. What was misread was **which half**: the split runs
front to back, not left to right.

So the line was accurate twice over and wrong-footed two designs:
- the original centre hinge split it left/right;
- D-118 then threw the line away entirely and made it one full slab.

**The rule:** before deciding a spec line is unreliable, open the reference
images the repository already holds. 782 of them are here. Both corrections
today could have been made in one step by looking at `30` at full size.

**What also came out of looking properly:**
- The lid panels are grey-faced **plywood**, not galvanised sheet. The tan
  ply edge shows at every cut. `zinc_sheet` was a step away from the
  photograph.
- The cheek's top edge is **stepped**, not a straight slope — it follows
  the lower panel to the seam and steps up over the rear one. G-021's
  trapezoid was closer than the rectangle, still not right.
- The nest floor is **green mesh**, confirmed twice: through the gap
  between the shutters in `30`, and straight on through the open egg hatch
  in `29-Q0040-SP-04-saubere-eier.jpg`.

**Still not matched, and recorded rather than faked:** the shutters are
rigid, so with the leaf up they project forward instead of hanging. Making
them hang needs either a seventh entry in `openings[]` — which is the
manifest contract — or counter-rotation in the viewer. Neither was done
unilaterally. See MV-009.

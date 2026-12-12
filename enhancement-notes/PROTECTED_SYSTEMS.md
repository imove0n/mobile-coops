# PROTECTED SYSTEMS — what the enhancement must not break, and how we will know

**Phase 02 · 2026-12-13.** For each protected system: what it is, where it
lives, how the design preserves it, how a breach would be detected, and what
would count as a violation. `AGENTS.md` holds the rules; this holds the proof
obligations.

---

## 1. Existing configuration state

**What** `Config = { pack, running, options[] }` — three fields, nothing more.
Plus the view state that deliberately sits *outside* it (`view`, `open`,
`hovered`, `pointing`), because whether a door happens to be open must not ride
along in a shared link.

**Where** `logic/types.ts`, `store/useConfigStore.ts`.

**Preserved by** The blueprint adds **no field to `Config`**. Presentation mode,
hotspots, the exploded view and camera state are all view state, like the
interior view, and are applied after `resolveParts`.
The `setPack` carry-over rule — stepping down from Elite keeps the options it
was giving away, as paid extras — is unchanged.

**Detected by** `resolve.test.ts` (17 tests); a new test asserting that
`encodeConfig` output is unchanged for a fixed set of configurations.

**Violation** Any new key in `Config`. Any view concern stored in it.

## 2. Geometry manifest

**What** `coop_kit.json`: `parts`, `base`, `lift`, `openings[]`, `body`,
`footprint`, `clear`, `drawbarReach`, written by the same Blender run that
builds the geometry.

**Where** `blender/export.py` writes it; `scene/useKit.ts` types it.

**Preserved by** No renderer work writes or edits the manifest. It is read-only
to the app, as today. Hotspots, labels and the exploded view **consume** it and
add nothing to it. The only phase permitted to change it is the B-01 geometry
fix, and then only by re-running `export.build_and_export()` — never by hand.

**Detected by** `openings.test.ts`; the `kit.missing(parts)` dev warning; the
audit, which reads `parts.openings()` directly.

**Violation** A hand-edited `coop_kit.json`. A hinge figure copied into
TypeScript. A manifest key removed or renamed.

## 3. Mechanical hinges

**What** Six openings: five hinges (door, large door, egg hatch, manual flap,
nest lid) and one slide (driven pop hole), each with researched pivots, axes and
angles — including the nest lid's non-axis-aligned hinge and its 50° limit,
which exists because past that the lid meets the roof.

**Where** `parts.openings()` in `blender/parts.py`, exported to the manifest.

**Preserved by** The plan changes **presentation only**: easing, stagger, camera
holds. No pivot, axis, angle or travel is touched. `3D_ENHANCEMENT_PLAN.md` §9
says so explicitly.

**Detected by** `openings.test.ts`; `blender/audit.py`, which sweeps every leaf
through its whole travel in 8 steps against every co-visible part.

**Violation** Changing an angle to make an animation look better. Adding a hinge
in TypeScript. Easing that overshoots a leaf past its stated angle.

## 4. Component placement

**What** Every part is modelled at its final world position; the runtime does no
assembly. The single placement transform in the app is `manifest.lift`, applied
to the whole group, because wheels and the deployed drawbar are modelled low by
that same amount.

**Where** `parts.py` (positions), `scene/Coop.tsx` (one group transform).

**Preserved by** No per-part placement is introduced. The exploded view (E-22,
optional) is the one deliberate exception: a presentation-only offset, zeroed
when it is off, never persisted and never in the share URL.

**Detected by** Side-by-side of `qa/baseline/` and `qa/enhanced/` at identical
configurations; the collision audit's ground-clearance table.

**Violation** Any part nudged in the app "to look right". Any placement maths
that outlives the frame that drew it.

## 5. Share URL format

**What** `?c=<pack>.<running>.<opt-opt-opt>`, deliberately readable, with a
malformed code degrading to the default rather than throwing. Plus the
localStorage copy, with a link winning over the saved copy.

**Where** `logic/share.ts`.

**Preserved by** The format is **frozen**. The share *experience* improves
around it (a preview of what the link contains, a better copy affordance), but
`encodeConfig`/`decodeConfig` keep their output and their tolerance. Presentation
mode, camera and hotspot state never enter the URL.

**Detected by** `share.test.ts` (11 tests), plus a regression check that a set of
links captured today resolve to identical part lists after the enhancement.

**Violation** Compressing the code. Adding a view parameter. Any change that
makes an existing link resolve differently — including silently.

## 6. Translations

**What** German and English, German default, every string in both, option names
and prices kept together in `product.json` rather than in the dictionary.

**Where** `i18n/index.ts`, `data/product.json`.

**Preserved by** No key is removed. Every new string lands in both languages in
the same commit. German formatting is *fixed*, not reduced: decimal commas in
dimensions (UX-03). Opening labels keep matching `parts.openings()`.

**Detected by** A new test asserting every `StringKey` has a non-empty `de` and
`en`; the DE/EN screenshot pairs in `qa/enhanced/`.

**Violation** An English-only string reaching the interface. A removed key. A
hard-coded number formatted for one locale.

## 7. Pricing logic

**What** The honesty rules: `null` is "auf Anfrage" and never 0; `quote()`
returns a floor plus the named unpriced lines; `headline()` returns `request`
rather than "ab 0 €" when nothing is priced; `confirmed` and `_source` on every
line; both sides of each source conflict recorded.

**Where** `logic/pricing.ts`, `data/product.json`.

**Preserved by** The redesign changes **presentation only**. `quote()` and
`headline()` are not touched. E-12 *surfaces* the capacity conflict that is
already recorded; it does not resolve it. The enquiry action (E-11) prepares a
request and submits nothing — no cart, no backend, no checkout.

**Detected by** `pricing.test.ts` (10 tests), including the "ab 0 €" case; the
summary screenshots at an all-priced and an all-unpriced basket
(`qa/*/23-…`, `24-…`).

**Violation** A price invented or defaulted. A `null` treated as 0. A total
presented as final. Anything that looks like a purchase.

## 8. Existing tests

**What** 48 tests in 4 files: openings 10, share 11, pricing 10, resolve 17.

**Preserved by** Tests may be **added**; none may be deleted or weakened. If a
test fails, the change is wrong until proven otherwise — these encode decisions,
not implementation details.

**Detected by** `npm test` at the end of every phase.

**Violation** A deleted assertion. A test edited to match new behaviour without
a recorded decision in `DECISIONS.md`.

## 9. Collision audit

**What** BVH collide-testing of real geometry across every co-visible pair, every
leaf swept through its travel, and ground clearance — currently 456 pairs, 6
leaves, **0 unexpected intersections**, with 39 pairs listed as expected by
design.

**Where** `audit_configs.mjs` (enumerates from the app's own resolver) +
`blender/audit.py`.

**Preserved by** Renderer-only work cannot affect it, which is most of the plan.
Any Blender change — B-01, or added geometry — re-runs it, and the result goes in
the checklist as evidence. `EXPECTED` may gain an entry only with a written
reason, as it has today.

**Detected by** `node audit_configs.mjs` then `audit.run()` in Blender.

**Violation** A Blender change shipped without a fresh audit. An unexplained
addition to `EXPECTED`.

## 10. Configuration coverage

**What** 192 reachable configurations, 128 distinct part sets, 20–26 parts each.
Exactly one of `pop_hole_auto` / `auto_blank` present in every one. Every opening
is a surround plus its leaf, added and removed together.

**Where** `logic/resolve.ts`, enumerated by `audit_configs.mjs`.

**Preserved by** No option is removed, renamed or merged. No new option is added
without the owner's approval, because each one doubles nothing but it does
change the count and the audit surface.

**Detected by** `audit_configs.mjs` must keep printing **192 configurations**;
`resolve.test.ts` holds the pair-integrity and exactly-one-blank assertions.

**Violation** A configuration count that changes without a decision. A surround
shown with no leaf.

---

## 11. The standing regression gate

Run at the end of every implementation phase. A block is not complete until all
seven pass and the evidence is in `MASTER_CHECKLIST.md`.

```bash
cd configurator && npm test          # 48+ passing
npm run build                        # tsc clean, bundle size recorded
node ../shoot_configurator.mjs       # 13 states, 0 console errors, 0 404s
node ../qa/shot_experience.mjs enhanced   # the 12 experience states
node ../audit_configs.mjs            # must print 192 configurations
# Blender audit only when geometry changed:
"/d/blender.exe" --background --factory-startup --python-expr "…audit.run()"
# and: a fixed set of pre-existing ?c= links resolve to identical part lists
```

# PHASE 07 — immersive interior exploration

**2026-12-13.** The interior view kept, and made a transition instead of a cut;
an interior toolbar; an illustrative exploded view that restores exactly. No
geometry changed.

Changed: `scene/Coop.tsx`, `scene/Scene.tsx`, `App.tsx`, `logic/resolve.ts`
(one export), `store/useConfigStore.ts`, `i18n`. Added: `qa/shot_interior.mjs`.

---

## 1. What was already there, and stayed

`cutaway()` has decided what the interior view hides and ghosts since before
any of this work, it is tested, and it is **unchanged**. The only edit to
`logic/resolve.ts` is exporting `CUTAWAY_HIDE`, so the renderer can fade those
parts rather than drop them.

Phase 06's hotspots already covered the interior equipment with sourced
descriptions, configuration awareness and the nest-lid animation. This phase
did not rebuild any of it.

## 2. Transitions, not cuts

Everything now stays **mounted** when the interior view opens, and a single
scalar runs 0 → 1 over about 300 ms:

- the roof and the panel bolted to it fade out, then stop drawing at 98%;
- the walls go from solid to 0.13 opacity, picking up `DoubleSide` and losing
  depth-write on the way, because all four properties have to move together or
  the fittings behind them are culled and the inside looks empty.

Leaving reverses it and **restores each material to what it was** — not to an
assumed "opaque", which is the bug that was blocking real glass until Block B.

## 3. The interior toolbar

Top left, only inside: the illustrative view's toggle, its warning, and a plain
**"Außenansicht" / "Exterior view"** button. Before this the only way out was
to know that the "3D" preset meant "outside".

## 4. The exploded view

Approved as optional in the blueprint (BH-R01), and built to its terms.

Each part is pushed along the direction from the body's centre to its own,
0.55 m at full spread. The offset is applied to a **wrapper group** — never to
the part — so every component keeps the position Blender modelled it at, and
coming back sets the wrapper to zero. It is labelled *"Nur zur Veranschaulichung
— der Stall wird so nicht geliefert"*, it lives in the interior view only, and
leaving the interior puts the coop back together so nobody can wander the
exterior with a model in pieces.

Nothing about it reaches the configuration, the manifest, the kit or the share
URL.

## 5. Interior equipment — what exists

Nest, nest lid, egg hatch (the egg collection system is those two), droppings
grid, perch ladder, CLUCK-O-MATIC 6, water tank, both pop holes, and the
mechanical control — hand lever or, when ordered, the nest slider.

**Two things on the brief's list do not exist and were not invented:**

- **The bell drinker** is modelled inside `water_tank`, because the spec lists
  "100 l tank + bell drinker, hoses and mounts" as one line. It is named in the
  tank's description.
- **The interior lamp** is in the Pro pack per the spec table, and is **not
  modelled** — `part_light` builds the exterior oval bulkhead lamp and its PIR
  only. No hotspot claims otherwise. Worth adding to the model one day; not
  worth faking today.

## 6. Validation — `qa/interior/`

`qa/shot_interior.mjs`: **17 checks, 0 failures, 0 console errors.**

- Interior across all three packs: nest and feeder reachable, roof genuinely
  off (no solar marker).
- Ordered vs not: the nest slider appears only when ordered, and replaces the
  hand lever when it does.
- A ghosted wall does not block interaction — the feeder, which sits behind
  one, takes a click.
- The camera still orbits and resets inside.
- The nest lid opens and closes from the interior.
- The exploded view is labelled.
- **Leaving restores the scene exactly**: the exterior screenshot before
  entering and after returning — via the interior AND the exploded view — is
  **byte-identical** (`sha256` prefix `6dd880a1…` both times). That is the one
  check worth more than all the others, because an approximate restore is the
  failure mode nobody would notice for weeks.

Regression: 48 tests, 192 configurations, and all five harnesses —
`shoot_configurator`, `shot_interactions`, `shot_interface`, `shot_viewer`,
`shot_experience` — pass with no console errors. Draw calls 247/216, unchanged.

## 7. Known, and left

- **No dedicated interior camera presets** beyond the single "Innen" angle and
  the component focus. Orbiting works; a "nest side / feed side" pair would be
  a small addition if anyone misses it.
- The exploded view spreads uniformly; a staged explode (roof, then fittings)
  would read better but is decoration, and the brief says not to prioritise it.
- The interior lamp remains unmodelled, as above.

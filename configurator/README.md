# Hühnermobil Konfigurator — Q0040

A 3D configurator for the Hühnerbaron Hühnermobil for up to 40 hens, built on
the same stack as the ErnteMAXX Hochbeet planner: React 19 + Vite 6, React
Three Fiber 9 / drei 10 on three.js r178, Zustand 5, Tailwind 4, Vitest.

```bash
npm install
npm run dev        # http://localhost:5175
npm test
npm run build
```

## How it differs from the Hochbeet planner

The planner is a **layout** tool: a grid, modules you place, and an assembler
that works out which part goes at which lattice point. This is a **product**
configurator — one coop, a handful of choices — so the two hardest pieces of
the planner are simply absent here:

| | Hochbeet planner | This |
| --- | --- | --- |
| Geometry | assembled at runtime from a lattice | modelled in place in Blender |
| Kit | 26 parts, instanced, shared materials | 24 parts, shown/hidden |
| Textures | wood grain, so materials must be **baked** | flat PBR, **nothing to bake** |
| Kit size | 624 KB | **86 KB** |
| State | modules, fences, area, undo/redo | three fields |

Because every part is modelled at its final world position, the runtime does
no assembly at all: `resolveParts()` returns a set of names and one vertical
offset, and the scene shows those nodes. That offset is the only placement
logic in the app, and it exists because the wheels lower to lift the runners
clear of the ground — see below.

## The pipeline

```
blender/parts.py      build_all()   24 parts, each joined into one object
blender/export.py     export_kit()  → public/models/coop_kit.glb + .json
```

There is **no bake step**, unlike the ErnteMAXX kit. Every surface here is
painted steel, galvanising or rubber, which glTF carries as plain base
colour / roughness / metalness. Baking would ship megabytes of flat-coloured
images for no gain.

To rebuild after changing the geometry, run this in Blender (MCP, or the
scripting tab):

```python
import sys; sys.path.insert(0, 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/blender')
import parts, export
export.build_and_export('c:/Users/Hermes/OneDrive/Desktop/mobile-coops/configurator/public/models')
```

`coop_kit.json` is written by the same run that produces the geometry, so the
lift and the dimensions in the app can never be out of step with the model.

`build_all()` leaves **all 24 parts stacked** — both doors in one hole, both
pop holes, and both drawbars at once. That is what the export needs and it is
unreadable to look at, so follow it with `parts.stage('wheels')` (or
`'skids'`) to see one real configuration. `stage()` also applies the lift as a
*viewing* transform; `export_kit()` zeroes every object's location first, so
staging can never leak into the exported kit.

## The interior view

A coop is a closed box, and the nest, the droppings grid, the perch ladder,
the feeder, the bell drinker and the 100 L tank are all inside it. Without a
way to look in, the configurator would hide most of what the customer is
actually buying.

"Innen" is the fifth camera preset, and it does what the product's own CAD
cutaway does: takes the roof off (and the solar panel bolted to it) and
turns the walls to glass. `cutaway()` in `logic/resolve.ts` works out which
parts go and which are ghosted; `Coop.tsx` does the ghosting, which needs
four material properties moved together — opacity alone leaves the walls
writing depth, so the fittings behind them are culled and the inside looks
empty.

It is a way of **looking**, not a configuration, so it is applied after
`resolveParts` and never touches what was ordered or what it costs.

Metals need something to reflect or they render black, so `Scene.tsx` builds
a PMREM from three's `RoomEnvironment`. That is still not drei's
`<Environment preset>`: RoomEnvironment is generated in code and ships inside
three, so it works offline and behind a corporate proxy.

## Axes, and the lift

Blender is Z-up; the kit exports with +Y up. So Blender −Y (the tall wall
with the door) becomes three.js **+Z**, which is why the `front` preset looks
down −Z onto the doors and `side` looks along −X at the drawbar wall.

Choosing wheels raises the whole coop by `manifest.lift` (0.17 m). The wheels
and the deployed drawbar are modelled **low** by that same amount in
`parts.py`, so one group transform puts the tyres on the ground and the
runners clear of it, with no per-part special case. The skids stay on the
coop: the wheels lower to lift them, they are not removed.

## Prices

**Read this before shipping.** Hühnerbaron publishes a pack price and nothing
else. Every bolt-on, and the wheels, are *auf Anfrage* at the source. So:

- `src/data/product.json` carries a `confirmed` flag per line and a `_source`
  note saying where the figure came from. Almost everything is
  `confirmed: false` and needs BioGreen to check it.
- An unpriced line is `null`, **never 0**. `quote()` sums only what has a
  price and returns the rest in `onRequest`, so the subtotal is shown as a
  floor and the unpriced items are named.
- `headline()` exists because a configuration where nothing is priced sums to
  zero, and "ab 0 €" would tell a customer the most expensive build is free.
  It returns `request` instead of a figure. There is a test for this.

Two figures also conflict between the product page and the collection page
(capacity 40/26 vs 45/33, price 7.999 € vs ab 7.499 €). Both are recorded in
`product.json`; BioGreen has to settle them.

## What this does not cover yet

- Only the **Q0040**. The 120 and 200 are the same construction, just longer
  (6.73 m and 10.73 m), so `parts.py` can be parameterised for them — but
  their interior layout differs (slatted droppings floor, nests both sides)
  and they are not modelled.
- The CluckMobil TINY and MAXI are a different product line (timber, 599 €
  and 999 €) and are out of scope.
- No cart. The planner hands off to Shopify variants; there are no variant
  IDs for the coop options yet, because there are no published prices.

## Checking a change in the real app

`../shoot_configurator.mjs` drives the running dev server with Playwright and
writes `../shots/*.png` for seven states, reporting console errors and 404s.
Run the dev server first.

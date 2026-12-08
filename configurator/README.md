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
| Kit | 26 parts, instanced, shared materials | 31 parts, shown/hidden |
| Textures | wood grain, so materials must be **baked** | flat PBR, **nothing to bake** |
| Kit size | 624 KB | **124 KB** |
| State | modules, fences, area, undo/redo | three fields |

Because every part is modelled at its final world position, the runtime does
no assembly at all: `resolveParts()` returns a set of names and one vertical
offset, and the scene shows those nodes. That offset is the only placement
logic in the app, and it exists because the wheels lower to lift the runners
clear of the ground — see below.

## The pipeline

```
blender/parts.py      build_all()   31 parts, each joined into one object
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

`build_all()` leaves **all 31 parts stacked** — both doors in one hole, both
pop holes, and both drawbars at once. That is what the export needs and it is
unreadable to look at, so follow it with `parts.stage('wheels')` (or
`'skids'`) to see one real configuration. `stage()` also applies the lift as a
*viewing* transform; `export_kit()` zeroes every object's location first, so
staging can never leak into the exported kit.

## What opens

Four things move: the door, the egg hatch, the pop hole and one half of the
nest lid. Each is **two parts** in the kit — a surround bolted to the wall
and a leaf that moves — because one glTF node cannot have half of itself
rotate. `resolve.ts` always adds and removes the pair together; there is a
test that no configuration can ever produce a surround with no leaf.

The two pop holes are not variants of one fitting and they do not replace
each other. The manual flap is on the BACK wall of **every** coop; the
driven door is an **extra**, on the DRAWBAR wall, in a different and
narrower hole. The shell cannot be cut per configuration, so a separate
`auto_blank` part fills the driven door's hole when it is not ordered -
green outside, white lining inside, like the wall it stands in. Exactly
one of the two is present in every configuration, and there is a test for
that.

Three of the four swing. The **driven** pop hole does not: it is a door on
guides and goes straight up, so an opening in the manifest is a hinge
(pivot, axis, angle) **or** a slide (one displacement), and `slides()`
narrows which. A slide needs no pivot — a translation does not care where
the object's origin is, so it is the one place in this project where the
origin trap that `bar_between` and `squash` exist for does not bite.

The hinges themselves are **not in this app**. `parts.openings()` states each
one beside the geometry it belongs to and `export_kit()` writes it into the
manifest, exactly as `lift` is handled: a pivot repeated in TypeScript would
be a second copy of a figure that lives in `parts.py`, and the two would part
company the first time a dimension moved. `logic/openings.ts` is only the
plumbing that reads them back.

Blender is right-handed and the export turns the world a quarter turn about
X, which is a proper rotation — so an axis converts like a point and the
rotation *sense* survives. That is why `openings()` can state plain
right-hand-rule angles about Blender axes and the app can use them as given.

One trap, found by sweeping the canvas with the pointer rather than by
reading the code: **R3F raycasts only against objects that carry an event
handler.** A wall with none is not merely unclickable, it is invisible to the
pointer, and the nest lid a metre behind it answered hovers aimed at the
wall. So every solid part is wrapped, whether it opens or not, and the
nearest one calls `stopPropagation`. Ghosted parts are the deliberate
exception: in the interior view the walls are glass, so they let a click
through as well as a look.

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

## Auditing the combinations

`../shoot_configurator.mjs` looks at thirteen states. The configurator can
reach **192**, and a part modelled on its own can sit inside a part that
only appears when some box is ticked. The predator skirt ran straight
through both tyres for weeks, in the DEFAULT running gear, because no
screenshot happened to frame a wheel.

```bash
node ../audit_configs.mjs          # shots/configs.json, from the app's own resolver
# then in Blender:  import audit; audit.run()
```

`audit_configs.mjs` runs `resolveParts` itself rather than restating the
rules, so the audit can never check a coop nobody can order.
`blender/audit.py` then collide-tests real geometry - BVH, not bounding
boxes, which would say the roof and the drawbar collide - for every pair of
parts that can be on the coop at once, for every leaf swept through its
whole travel, and for ground clearance after the lift.

A hit is **not** automatically a defect: frames are meant to sit in the
panels they are screwed to. `EXPECTED` in that file carries the ones that
have been looked at and are right; everything else prints.

## Checking a change in the real app

`../shoot_configurator.mjs` drives the running dev server with Playwright and
writes `../shots/*.png` for thirteen states — including everything open, and
everything shut again, because a leaf that cannot come back is a one-way
trick. It reports console errors and 404s. Run the dev server first.

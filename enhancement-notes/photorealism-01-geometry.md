# Photorealism Phase 01 — hard-surface geometry and manufacturing detail

**Branch** `photorealism/product-accuracy` · **baseline** `8311a39` ·
`main` untouched at `47c374b`.

Nothing in this phase moved a researched dimension, a hinge axis, a component
placement or a part name. The manifest diff is `kitBytes` and nothing else.

---

## 1. The finding that paid for the phase

The chamfer approved in Phase 04 was a **facet, not a radius**. One bevel
segment, flat-shaded, gives a third face with a hard line down each side of
it — which is exactly what the Phase 00 close-ups were showing when they said
"every edge is mathematically perfect". The geometry was right and the
*shading* was wrong.

`join_part` now marks edges sharp above 50 degrees, smooths the rest, and
bakes a `WEIGHTED_NORMAL` modifier before the exporter sees the part.

- **50 degrees is chosen, not default.** A chamfer on a right angle leaves two
  45-degree transitions, which soften; a corner that was never bevelled — the
  window guard, the droppings grid — is still 90 and stays sharp. Panel ribs
  come in at 48.7 degrees and soften too, which is correct, because rolled
  sandwich-panel ribs have no arris either.
- **Weighted normals keep the flats flat.** Averaging a 1.5 mm band's normal
  equally with a 2 m panel's would tilt the panel. Weighting by face area
  puts the whole gradient in the band, which is what a radius does.

It cost nothing. **The kit got smaller** — 274,620 → 215,332 bytes — because
flat shading splits a vertex per face and smooth shading lets Draco share
them again. That answers the payload question open since Phase 02: the kit now
uses 215 KB of the 400 KB allowance, so Wave 3's ~140 KB of textures fits
with room over.

## 2. Two readings the photographs overturned

Both come from `15-Q-Fenster.jpg`, a close-up that had been in
`reference/images/` since the first research pass and that no phase had opened.

**The sliding half of the window is clear corrugated polycarbonate**, not
"a piece of the same ribbed panel". The yard is legible through it. The
earlier reading came from `13-Q40-Deichsel.jpg`, at thirty times the distance.
The flutes were right; the material was not, and they are shallower and
closer than a wall rib.

**The predator guard is round welded wire at roughly a 60 mm aperture**, not
26 mm square bar — about nine squares across the 580 mm opening. 26 mm was
never a sourced figure; it was `grid_mesh`'s default. The coarse grid costs
*less* geometry and looks *more* like the photograph, which is a rare
direction for those two arguments to agree.

Both are struck through in place in `reference/spec-huehnerbaron-40.md` with
the photograph that supersedes them named. See D-055. Mesh aperture is a
predator-protection property, so if BioGreen can give the manufacturer's
figure it should replace a reading taken off a photograph.

## 3. The interior lamp exists

Phase 07 recorded it as unmodelled and declined to invent one. That was right
then: the spec listed a lamp and nothing showed it. `21-q40--wasser.jpg`
shows it — a sealed IP65 batten on the ceiling, channel base, tubular
diffuser, clipped end caps — so it is built from a photograph rather than
from the word *Lampe*. Evidence: `qa/photorealism/enhanced/detail/d17`.

It rides on the `light` part, so it arrives and leaves with the exterior lamp
and the manifest's part list is unchanged. **Confidence is split on purpose**:
the fitting is high, where it runs is medium. One oblique photograph puts it
on the ceiling parallel to a wall, and that is all the photograph says.

## 4. What was remodelled

Everything below is in `blender/detail.py`, a new module called from thirteen
sites in `parts.py`. The brief asked that cosmetic geometry be kept apart from
collision-critical geometry: it cannot be kept apart in the *output*, because
one glTF node per part is the manifest contract and a hinge has to be joined
into the part it hangs on, but it is kept apart in the *source*, which is what
matters when somebody has to decide a year from now whether a thing is
load-bearing or decoration.

| Fitting | Was | Is | Reference |
| --- | --- | --- | --- |
| Door furniture | One green bar | Long backplate, lever with a downturned tip, both faces, brass key barrel, brass forend with latch and deadbolt | `17-Q40-grosse-Tuer.jpg` |
| Door hinges | Three blocks | Butt hinges with the barrel **on the published axis**; the leaf-side plate swings with the leaf | `26-...-hauptbild.jpg` |
| Door jamb | — | Black weatherstrip down both jambs and across the head | `17` |
| Window guard | 26 mm square bar | Round welded wire, ~60 mm aperture, cross wires lying on the uprights | `15-Q-Fenster.jpg` |
| Window head | — | Drip hood, jamb straps, screw lines | `15`, shadow visible in `13` and `35` |
| Window sash | White steel panel | Polycarbonate, fine shallow flutes, slim pull | `15` |
| Tyres | Smooth torus, 14 slabs | Shoulder and bead on the carcass, two staggered rows of tread inside the crown | `13`, hero |
| Rims | Cone with a slot | Dished rim, five-bolt circle, centre cap, rubber valve stem | hero |
| Drawbar head | A bare ring | Ball coupling: body collar, socket mouth, release lever with a knob; eye plate and hitch gussets | `13`, `35` |
| Chassis | Clean mitres | Corner gussets and bolt heads; brackets and bolts where the runners meet the frame | `13`, `35` |
| Skirt fixings | Black cubes | Three-lobe wing knobs | `12-Q-Raubtierschutz-Boden.jpg` |
| Gutter | Swept half-round | Rolled lip and three brackets | `35` |
| Egg hatch | Flat flange | Rolled edge on the tray's free flange | `07-Q40-Eierklappe.jpg` |
| Perches | Flat sawn ends | Eased ends | `21` |
| Feeder | No lid handle | Lid grip on posts | `28-...-lieferumfang.jpg` |
| Trim | No fixings | Screw runs on corner posts, base trim, roof fascia, window jambs — **and nowhere else** | `26`, `12` |

**Screws only where a photograph shows them.** The brief warns against adding
bolts to raise the detail count and it is right: invented fasteners are the
fastest way to make a model read as a game asset. The door surround has none,
because at that angle the photographs do not resolve them. See D-057.

**The droppings grid stays a lattice.** A honeycomb over 1.4 × 1.6 m at a
realistic cell size is several thousand faces for a difference you cannot
resolve from inside the coop, where the grid is seen at an acute angle under
a bird. If it is wanted it belongs in Wave 3 as a normal map with an alpha.
See D-058.

## 5. A defect in our own evidence, found and fixed

`render_detail.py` stages `BASE` plus the skirt plus whatever a shot's
`extras` names. Two shots named a fitting and passed nothing, so
**`d02-exterior-lamp` and `d05-power-inlet` have been rendering bare wall**
since the table was written in Phase 03 — and both were offered as evidence
then. Found here only because `d17` failed the same way and I went looking.

Both are fixed and re-rendered. It is written down because a close-up of a
fitting that does not contain the fitting is worse than no close-up: it reads
as having been checked.

## 6. Measurements

| | before | after |
| --- | --- | --- |
| Faces | 23,010 | **33,202** (+44%) |
| Kit | 274,620 B | **215,332 B** (−22%) |
| Budget | 400 KB kit + textures | **215 KB used, 185 KB free** |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** |
| Manifest | — | `kitBytes` only |
| Configurations | 192 / 128 part sets | **192 / 128** |
| Tests | 76 in 7 files | **76 in 7 files** |
| Harnesses | 8 | **8, 0 failures, 0 console errors, 0 404s** |
| Production build | clean | **clean** |

Pixel movement, baseline against enhanced, same nine Cycles elevations:

| view | moved | view | moved |
| --- | --- | --- | --- |
| interior | **28.1%** | left | 10.0% |
| running gear | 19.7% | front | 7.9% |
| mechanical | 19.3% | right | 7.7% |
| three-quarter | 11.0% | rear | 7.6% |
| roof | **2.1%** | | |

The roof barely moves because from directly above there is nothing for a
shading change to catch and no fitting in frame. That was true of the bevel
phase too, and it is reported rather than dressed up.

### The cost, measured rather than assumed

Both kits measured back to back on the same machine, headless Chrome at 6×
CPU throttle (the raw figure saturates at the 200 fps rAF cap):

| | before | after |
| --- | --- | --- |
| Draw calls / frame | 247 | **263** |
| inside, draw calls | 216 | **230** |
| iso @6× | 172.6 fps | **168.5** |
| inside @6× | 80.2 fps | **74.9** |
| time to kit | 217 ms | **281 ms** |

**This phase costs about 7% of the interior frame rate**, and the honest
reason is the three new materials: a merged mesh gets one draw call per
material group, and the shadow pass draws each again. Brass, the diffuser and
the polycarbonate are worth their four slots; the valve stem was changed from
`dark` to `rubber` during this phase precisely because `rubber` was already a
slot on that part and a valve stem is rubber anyway.

74.9 fps inside at a 6× throttle against a 30 fps target is comfortable. It is
reported because "draw calls flat" was the standard set in Block B and this
phase does not meet it.

## 7. Still open

- **PR-024 / PR-025, the water tank.** Two manufacturer sources disagree —
  the CAD cutaway puts a blue box on the platform, the photograph puts a white
  translucent tank on a wall bracket. Nothing changes until BioGreen says
  which is current. This is the one category-D item and the only thing in the
  matrix that cannot be settled by looking harder.
- **PR-035, real transmission** on the window sash and PR-015 on the glazing.
  Renderer work, Wave 1.
- **Wave 3 textures** — spangle, ply grain, nest pile, tyre lettering. They
  need UV layers, which is mesh data, which needs approval. The payload
  objection is now gone.
- **BE-R01**, the predator skirt 60 mm below ground on skids in 48
  configurations. Untouched by this phase and still the thing that gates a
  believable outdoor ground.
- The **perch stringers** are galvanised in the model and white-painted steel
  in `21-q40--wasser.jpg`. A one-line material change, left alone here
  because this phase was geometry.

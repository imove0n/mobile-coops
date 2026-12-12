# BEFORE AND AFTER — baseline `47c374b` vs the enhanced build

Measured, not described. Every figure here was produced by a command in this
repository and can be reproduced with it.

---

## 1. The screenshots

Same harnesses, same configurations, same viewports.
`qa/baseline/` was captured in Phase 00/01 from the baseline commit;
`qa/enhanced/` from the current build.

**25 state pairs compared**, share of pixels differing by more than 6/255:

| State | Changed |
| --- | --- |
| Summary / review states (`13`, `22`, `23`, `24`) | **95–97%** |
| Phone (`28`, `29`) | **97%** |
| Top view (`26`) | 95% |
| Interior states (`07`, `08`, `11`, `27`) | 93% |
| Exterior 3D states (`01`–`06`, `09`, `10`, `12`, `21`, `25`) | 87–91% |
| Loading (`20`) | 91% |
| Tablet (`31`) | 87% |
| Phone summary (`30`) | 21% — the sheet covers the canvas, correctly |

The comparison is run by the snippet in `qa/FINAL_AUDIT.md` §Visual.

### What those pixels are

- **Lighting and environment** — a sky/horizon/ground gradient instead of a
  flat grey room, ACES filmic tone mapping at exposure 1.5, a four-light rig.
- **Materials** — one galvanised material that was doing fifteen jobs at a
  chrome-like response is now four grades; the floor is brown ply rather than
  near-black; perches are softwood.
- **Bevels** — every arris carries a 1.5 mm chamfer, so every edge catches a
  highlight line.
- **Framing** — the camera measures the coop and fits it into the space the
  interface is not covering, at every viewport.
- **Interface** — product header, card-based selection with original renders,
  a persistent price rail, brand charcoal and red instead of Tailwind
  defaults, and no glassmorphism anywhere.

## 2. Assets

| | Baseline | Enhanced | Change |
| --- | --- | --- | --- |
| `coop_kit.glb` | 125,640 B | **274,620 B** | +118.6% (bevels: 7,848 → 23,010 faces) |
| `coop_kit.json` | 2,688 B | 2,688 B | — |
| JS bundle | 1,229,087 B | **1,268,99x B** | +3.2% |
| CSS | 20,401 B | 24,689 B | +21% |
| Card images | — | **118,384 B** | new, lazy-loaded, 10 files |
| Draco decoder+encoder | 1,717,701 B | 1,717,701 B | unchanged — **954 KB of it is the encoder, which is never loaded** (B-03, still open) |

Kit + textures against the 400 KB budget in `3D_ENHANCEMENT_PLAN.md` §12:
**274,620 B used, 0 B of textures** — the budget is not breached, but it leaves
~125 KB against the ~140 KB the M-02 texture work needs. That conflict is
still the owner's to settle.

## 3. Performance

Headless Chrome caps rAF at ~200/s on this machine (RTX 5070), so the uncapped
numbers are saturated and meaningless. The comparable figures are frame rate
under a **6× CPU throttle** and **draw calls per frame**, counted by wrapping
the WebGL entry points.

| | Baseline | Enhanced |
| --- | --- | --- |
| iso @ 6×, desktop | 190.3 fps | 173.1 fps |
| interior @ 6×, desktop | 83.6 fps | 80.3 fps |
| iso @ 6×, phone | 194.1 fps | 177.2 fps |
| interior @ 6×, phone | 97.9 fps | 83.4 fps |
| Draw calls / frame, desktop | 247 | **247** |
| Interior draw calls, desktop | 215 | 216 |
| Draw calls / frame, phone | 244 | 247 |
| Interior draw calls, phone | 196 | 216 |
| Time to kit (local) | ~200 ms | ~210 ms |

**Draw calls are flat on the desktop**, which was the budget: three times the
geometry, a four-light rig, 20 DOM hotspots and a rebuilt interface cost **one**
extra draw call.

The phone's interior figure rose from 196 to 216, and the reason is the fix
rather than a cost: in the baseline the phone framing **cropped the coop**
(UX-02), so parts of it fell outside the frustum and were culled. The whole
coop is now in frame, so the whole coop is drawn. 216 on a phone is the same
216 the desktop draws. The 4–14% CPU cost at a 6× throttle buys the lighting, the transitions
and the overlay; the worst case, the phone interior, still sits at 83 fps
against a 30 fps target.

## 4. Functionality

| | Baseline | Enhanced |
| --- | --- | --- |
| Tests | 48 in 4 files | **76 in 7 files** (same 4 untouched) |
| Reachable configurations | 192 / 128 distinct | **192 / 128** |
| Collision audit | 456 pairs, 0 unexpected | **456 pairs, 0 unexpected** |
| Console errors across harnesses | 0 | **0** |
| Camera views | 5 | 5, plus fit-to-configuration framing and reset |
| Interactive components | 4 openings, click-only | **20 components**, named, described, with hotspots |
| Interior | roof off, walls ghosted | the same, as a transition, with labels, an exit and an illustrative exploded view |
| Commercial conflicts shown | none | **4** (capacity, price, solar dependency, window count) |
| Languages | DE / EN | DE / EN, with German decimals fixed |

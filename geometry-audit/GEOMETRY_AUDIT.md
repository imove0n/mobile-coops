# Forensic geometry and assembly audit — Phase 00

**Branch** `geometry/forensic-polish`, from `2f8e1e4` ·
**Nothing corrected.** Three new instruments, one existing audit left exactly
as it was, and a register of what they found.

---

## 0. A note on what was supplied

**No screenshots arrived with the brief.** It names the reported areas in
words — exterior hatch frames, protruding triangular metal fittings, panel
and frame intersections, the interior nesting assembly, its sloped lid, its
metal trim, its vertical supports, surface shading and the transparent
cutaway — and those words are what this audit went looking for, together
with everything the instruments turned up on their own.

---

## 1. Why a passing audit was not evidence

`blender/audit.py` reports **0 unexpected intersections** across 192
configurations, 456 co-visible pairs and 6 leaves, and has done since Phase
00 of the first programme. It is not wrong. It is answering a narrower
question than anybody has been reading it as answering.

Its own docstring says the first part of this out loud:

> ONE BLIND SPOT, worth knowing before trusting a clean run: parts are
> JOINED before export, so a clash between two things inside the same part
> is invisible here.

Here is the full coverage analysis.

| What it does not see | Why | Scale |
| --- | --- | --- |
| **Anything inside a part** | Parts are joined before the test; it compares part to part | **859 pieces** live inside the 31 parts. `shell` alone is 92, `windows` 160, `wheels` 111. None has ever been tested against its neighbours. |
| **Anything in an EXPECTED pair** | The exemption is whole-pair: once `('nest','shell')` is expected, every intersection between them is silent, including a new one of a different kind | 44 pairs are exempt |
| **Thin obstacles between sweep samples** | A leaf's travel is sampled in 8 steps — 12.5° at a time on the main door | 6 leaves |
| **Two leaves open at once** | Each leaf is swept against everything else **at rest** | The main door and the egg hatch are on the same wall and a customer can have both open |
| **How deep a penetration is** | It counts overlapping face pairs. Two panels meeting flush report hundreds; a bracket buried in a wall reports a dozen | every row |
| **Mesh health** | Not tested at all | degenerate faces, duplicate vertices, coplanar surfaces, normals |
| **The exported file** | It reads the Blender build, not the GLB that ships | — |
| **Whether a leaf stays attached to its frame** | Only collisions are tested, never contact | the finding in §3 |

`audit.py` has not been modified. It is the gate every earlier phase was
measured against and changing it would make those results incomparable. The
three instruments below run beside it.

---

## 2. What the new instruments found

### 2.1 Inside the parts — `blender/forensic.py`

Wraps `join_part`, keeps every piece as it was before the join, and asks of
each part the question `audit.py` asks of the whole coop. Severity is
**penetration depth in millimetres** — how far the deepest vertex of one
piece lies inside the other — not face counts.

**643 intra-part penetrations deeper than 0.3 mm, in 268 groups.** Most are
intentional joinery and are classified as such in `GEOMETRY_ISSUES.json`;
the register records a reason for each.

### 2.2 Mesh health — same instrument, per piece and per part

| | pre-join, by builder | after join and bevel |
| --- | --- | --- |
| Zero-area faces | `light/plate` 32, `pop_hole_auto/adrum` 20, `skids/skid_y±1` 8 each — **68** | **242** |
| Coplanar face pairs | **0** | 358 |
| Loose vertices | 0 | 0 |
| Edges used by 3+ faces | 0 | 0 |

Two things fall out of that table.

**The degenerate faces have one cause and it is `revolve()`.** It spins a
profile and closes it — `j = (i + 1) % n` — so the last profile point joins
back to the first. Where both of those points sit on the axis at radius
zero, every segment produces a quad with all four corners on the axis. The
lamp's backplate profile begins `(0.000, 0.000)` and ends `(0.000, -0.016)`:
32 segments, 32 zero-area faces. The driven pop hole's drum is the same
shape at 20 segments.

**The bevel multiplies them by four.** 68 becomes 242. A bevel on a
degenerate quad makes more degenerate geometry, and it is applied after the
join, so nothing between the builder and the export ever looks at them.

The 358 coplanar pairs are **candidates, not confirmed defects**: the test
is "same centroid to a millimetre, parallel normals", which a 1.5 mm bevel's
own small faces can satisfy. They are concentrated in exactly the two parts
that carry the degenerate faces, which points at the same cause. A sharper
test — same centroid, parallel normals **and** equal area — is proposed
rather than claimed.

### 2.3 Deeper collision — `blender/audit_deep.py`

36-step sweeps instead of 8, leaf against leaf at 12×12 poses, and a depth
in millimetres for every hit including the exempt ones.

**No new part-level collisions.** 35 penetrations deeper than 0.3 mm, and
**every one of them is already in `audit.py`'s EXPECTED set**. The finer
sweep and the two-leaf test found nothing the 8-step test had missed. That
is a real result and it is worth stating plainly: at the level `audit.py`
works, the model is clean.

What the depths add is a view of how broad the exemptions are:

| pair | depth | at |
| --- | --- | --- |
| `door` / `door_leaf` | **29.6 mm** | 1/36 of travel |
| `door_large` / `door_large_leaf` | 13.5 mm | 3/36 |
| `egg_hatch` / `egg_hatch_leaf` | 12.5 mm | 1/36 |
| `pop_hole_auto` / `pop_hole_auto_leaf` | 8.5 mm | 14/36 |
| `nest` / `nest_lid` | 6.6 mm | 10/36 |
| `roof` / `solar` | 17.7 mm | static |
| `chassis` / `skids` | 21.5 mm | static |

A leaf 30 mm inside its own frame one step into its travel is a mechanical
fact the current audit cannot report, because the pair is exempt entirely.

**A limitation of this instrument, recorded rather than hidden:** depth is
measured by ray parity, and the shell is a hollow box, so a fitting standing
in the room counts as "inside" it. `nest`/`shell` reads 782 mm, which is the
height of the nest and not a penetration. **Depths against `shell` are not
meaningful**; depths between two solid fittings are.

### 2.4 The exported file — `geometry-audit/glb_forensic.py`

The other instruments read Blender. This reads what ships.

| | |
| --- | --- |
| Nodes / meshes / materials | 31 / 31 / 30 — matches the manifest exactly |
| In the manifest and not in the file | none |
| In the file and not in the manifest | none |
| Duplicated node names | none |
| **Node transforms** | **every node is identity** |
| Primitives | 90, all mode 4, all Draco |
| Missing NORMAL | none |
| Missing TEXCOORD | none |
| Manifest pivots | all five inside their leaf's bounds |
| `kitBytes` | 376,956 stated, 376,956 actual |

**The export pipeline is clean.** No stray transform, no lost or duplicated
mesh, no missing attribute. Any defect found in the browser therefore
originates in `parts.py` or in the application, not in the export — which
narrows every root-cause question that follows.

---

## 3. The test nobody had written

`audit.py` asks whether parts **collide**. Nothing in the project has ever
asked whether they stay in **contact** — and a leaf that drifts away from its
frame as it opens is a defect no collision test can report, because
separating is the opposite of colliding.

`blender/check_attachment.py` measures, at each twelfth of a leaf's travel,
the shortest distance from the leaf to the part it hinges on. A real hinge
holds that at zero.

| leaf | host | worst gap | shape of it |
| --- | --- | --- | --- |
| `egg_hatch_leaf` | `egg_hatch` | 0.20 mm | flat — attached throughout |
| `pop_hole_auto_leaf` | `pop_hole_auto` | 0.50 mm | flat |
| `door_leaf` | `door` | 1.06 mm | flat |
| `door_large_leaf` | `door_large` | 1.06 mm | flat |
| `nest_lid` | `nest` | **2.47 mm** | **constant, shut included** |
| `pop_hole_leaf` | `pop_hole` | **33.24 mm** | **grows monotonically** |

0.5, 0.18, 0.65, 4.65, 2.63, 12.78, 14.78, 17.59, 20.65, 23.73, 26.9, 30.1,
**33.24** — that is the manual pop hole's flap leaving its frame, a
millimetre at a time, all the way open. It is on every coop in every
configuration, and 192 configurations of a clean collision audit never said
a word about it.

`qa/geometry/renders/f29-pop-hole-open.png` shows it: the flap, hinged at
its top edge and swung up like an awning, with daylight between its hinge
edge and the head of the frame it is supposed to be hanging from.

The nest lid's 2.47 mm is a different shape and therefore a different fault:
it does not grow, so it is a placement offset, not a hinge error. The lid
rests 2.5 mm above its box in every pose including shut.

**And one thing this test cleared.** The egg hatch *looks* detached in a
render of it part open — 0.20 mm says it is not. What is actually wrong
there is §4's G-003, and without the measurement this audit would have
filed a hinge defect that does not exist.

---

## 4. The register

Nine issues, in `GEOMETRY_ISSUES.json` with evidence, root cause, proposed
correction and verification method for each.

| ID | Component | Class | Severity | What |
| --- | --- | --- | --- | --- |
| **G-001** | Manual pop hole | H | **HIGH** | The flap drifts 33.2 mm away from its frame as it opens |
| G-002 | Nest lid | D | LOW | Rests 2.47 mm above the nest in every pose |
| G-003 | Egg hatch | D | MEDIUM | The surround is modelled on the leaf, so the opening is unframed whenever it is open |
| G-004 | `revolve()` | F | MEDIUM | 68 zero-area faces from one unguarded profile edge |
| G-005 | `join_part` / bevel | F | MEDIUM | The bevel multiplies them by four, 68 → 242 |
| G-006 | all parts | F | LOW | 358 coplanar candidates after the bevel, 0 before it |
| **G-007** | `audit.py` | coverage | **HIGH** | 859 pieces inside 31 parts have never been tested against each other |
| G-008 | `audit.py` EXPECTED | coverage | MEDIUM | Whole-pair exemptions hide real penetrations inside them |
| G-009 | 210 intra-part groups | unreviewed | MEDIUM | Classified by hand: 58. Not cleared: 210, all under 8 mm |

Statuses in use: **OPEN** (G-001, G-002, G-004 depends, G-005, G-007, G-008,
G-009), **INVESTIGATING** (G-003, G-006), **READY_TO_FIX** (G-004).
Nothing is FIXED or VERIFIED, because nothing has been changed.

### Classification

The brief's letters, with one addition it does not have a letter for.

| | |
| --- | --- |
| A | Intentional manufacturing connection |
| B | Intentional mechanical attachment |
| C | Hidden construction overlap, physically and visually acceptable |
| D | Unintended visible penetration |
| E | Unintended hidden penetration |
| F | Coplanar or duplicate surface artifact |
| G | Mechanical collision during movement |
| **H** | **Unintended separation through travel** — added here, because the brief's list has no letter for two things that should touch and do not, and that is this audit's biggest finding |

**58 intersections are classified A, B or C with a written reason each** —
tread blocks set into a tyre carcass, a gusset welded across a drawbar leg, a
window frame bedded into the leaf it is screwed to. The brief's "protruding
triangular metal fittings" are among them: the drawbar's gussets are real
fittings and they belong where they are.

**210 groups are not cleared.** They are all shallower than 8 mm and they are
presumed joinery, but presuming is not reviewing and the register says so.

---

## 5. Unresolved manufacturer reference questions

1. **Does the egg hatch have a wall-side frame?** (G-003.) Photographs 86 and
   89 show it shut and nearly shut. Neither shows the opening empty, so
   whether the real product leaves a bare reveal or a flanged surround is not
   established — and the correction depends on the answer.
2. **How is the manual pop hole's flap hinged?** (G-001.) The correction moves
   a published pivot, so the hinge line wants a photograph rather than an
   inference.
3. **The water tank**, carried over: four photographs including three official
   spec cards show a white translucent tank on a wall bracket; one untitled
   CAD illustration shows a blue box on the platform, and the model follows
   the drawing. BioGreen's call, open since photorealism Phase 03.

---

## 6. Proposed correction sequence

In this order, because each step makes the next one measurable.

1. **G-004** — guard `revolve()`. Two lines, no silhouette change, and it is
   the only issue already at READY_TO_FIX. Re-measure G-005 and G-006 after
   it: both may be consequences.
2. **G-002** — seat the nest lid. Smallest geometry change in the register,
   and it exercises the new attachment test on something harmless.
3. **G-001** — the pop hole's hinge. Changes a published pivot, so it needs
   approval and a manifest change, and it is the highest-severity item.
4. **G-003** — the egg hatch surround, once the reference question is
   answered.
5. **G-009** — work down the 210 unreviewed groups in depth order.
6. **G-007 / G-008** — adopt `forensic.py` and the depth ceilings as standing
   checks, so none of this can come back unnoticed.

---

## 7. What this audit did not establish

- **The nest was not inspected to the standard the brief asks.** Three
  attempts at interior framing put the camera outside the coop, in a corner,
  or against an unlit slab; the shots that did land show the carcass on thin
  posts and an end panel that reads as a void, which is a suspicion and not a
  finding. It needs a dedicated pass with the camera placed by hand.
- **The 358 coplanar pairs are candidates**, not confirmed defects (G-006).
- **Depths against `shell` are not meaningful** — the shell is a hollow box
  and the ray-parity test counts the room as inside it. `nest`/`shell` reads
  782 mm, which is the height of the nest.
- **Pieces are captured before the bevel**, because the bevel runs after the
  join. A bevel can shrink a penetration but never create one, so §2.1
  over-reports slightly at the shallow end and cannot under-report.
- **Blender MCP is still not connected to this session.** Everything here ran
  headless, which is reproducible and leaves no editor state, but it is not
  the interactive inspection the brief describes.

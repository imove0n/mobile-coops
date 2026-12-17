# Phase 01 — exterior geometry correction

**Branch** `geometry/forensic-polish` · Three defects corrected, one cleared
by measurement, one blocked for want of a photograph that does not exist.

---

## 1. The reference answered the first question

Phase 00 left G-001 — the manual pop hole's flap drifting 33 mm away from
its frame — with the hinge line "wanting a photograph rather than an
inference". The photograph is in the local set and nobody had opened it:
`reference/images/34-Q0040-SP-09-ausstiegsklappe.jpg`, Hühnerbaron's own
Starter Pack card, captioned *Separate Ausstiegsklappe zusätzlich zur Tür*.

It shows the flap propped open at about 110°, and it settles three things:

- The flap is **noticeably larger than its opening**, overlapping the frame
  all round — which the model already had right, at 42.5 mm.
- The hinge is a **strap plate screwed flat to the wall above the frame**,
  with its knuckle at the frame's head, standing proud by about the flap's
  own thickness.
- The flap's hinge edge **stays hard against that knuckle** at every angle.

So the motion was right and the hinge line was not.

### What was wrong, exactly

The pivot sat at `(POP_X, hy + 0.030, FLOOR_Z + POP_H + 0.058)` — **15.5 mm
above the flap's top edge and 30 mm proud of the wall**. Rotation preserves
distance to the axis, so the flap orbited a line in mid-air on a 16 mm arm
and walked away from its frame as it went.

### What changed

The axis moved onto the flap's own top-outer arris, and the single box that
stood in for a hinge became hardware that could hold it: a knuckle on that
line, a plate screwed to the wall above the frame, an arm between them, and
a strap down the flap's outer face.

| | before | after |
| --- | --- | --- |
| Hinge axis to the nearest point of the flap | **16.45 mm** | **5.41 mm** |
| Worst gap to the frame through travel | **33.24 mm** | **1.73 mm** |
| Shape of the series | 0.5 → 33.24, climbing all the way | 0.5, 0.33, 1.46, 1.63, 1.73, 1.71, 1.65, 1.64, 1.71, 1.73, 1.63, 1.66, 1.7 — **flat** |

A flat series is the signature of a hinge that is on the hinge line. The
5.41 mm that remains is the strap starting just below the knuckle, which is
where a strap starts.

**This changed a published pivot** — kit `[0.65, 0.808, -1.18]` →
`[0.65, 0.7925, -1.198]` — which `AGENTS.md` allows only on verified
evidence. The evidence is the photograph above and the measurement beside
it. Nothing else in the manifest moved.

Evidence: `qa/geometry/compare/f27`–`f30`, and `qa/geometry/browser/c01`–`c03`.

---

## 2. Degenerate faces: two causes, both removed

**G-004.** `revolve()` closes its profile — `j = (i + 1) % n` — so the last
profile point joins back to the first. Where both sit on the axis at radius
zero, every segment makes a quad with all four corners on the centre line.
The lamp's backplate profile begins `(0.000, 0.000)` and ends
`(0.000, -0.016)`: 32 segments, 32 faces with no area. The driven pop hole's
drum is the same shape at 20. Three lines of guard, no silhouette changed.

**G-004b**, which the same scan found and which is *not* `revolve()`. Each
skid's ski-tip curves ran to `t = 1`, the same point as the flat section's
own end, so `(-flat, 0)` and `(flat, 0)` each appeared twice in the profile.
A cross-section repeated is a ring of four faces with nothing between it and
its twin: 8 per skid, 16 in the kit. The tip curves now stop one step short.

**G-005** needed no fix of its own. It was the bevel multiplying degenerate
input by four; with the input gone there was nothing left to multiply.

| | before | after |
| --- | --- | --- |
| Zero-area faces, by builder | 68 | **0** |
| Zero-area faces, as exported | 242 | **2** |
| Pieces with degenerate or coplanar faces | 4 | **0** |

The two that remain are in `water_tank` and are made by the bevel itself,
not by any builder. They are recorded rather than chased.

---

## 3. The coplanar count was mostly a consequence

**G-006** reported 358 coplanar candidates. Two things happened to it.

**290 of them disappeared when G-004 did** — they were the bevel's own small
faces crowding round the degenerate rings, and they went with the rings,
before the test was touched at all.

Then the test was sharpened, as Phase 00 proposed: a true duplicate surface
is the same face built twice, so it has the same **area** as well as the
same centroid and a parallel normal. That took the remaining candidates from
66 to **45** — `shell` 17, `chassis` 12, `door` 7, `egg_hatch_leaf` 7,
`auto_blank` 1, `nest` 1.

45 is a number somebody can work through. It stays **INVESTIGATING**: they
have been narrowed, not explained.

---

## 4. What was cleared, and what is blocked

**G-003, the egg hatch surround, is BLOCKED and that is the finding.** Both
files named *Eierklappe* in the local reference set — `reference/images/07`
and `reference/huehnermobil/images/10` — are the same photograph, and it is
of the egg channel **inside** the nest, not of the hatch on the wall. Nothing
in 797 images shows that opening with the hatch away from it. The brief says
not to remove real manufacturer fittings because they look unusual, and
`AGENTS.md` says not to resolve a contradiction by guessing. So the surround
was left exactly as it is.

**G-002, the nest lid**, is interior and this phase is exterior. Its 2.47 mm
gap is unchanged and still OPEN.

---

## 5. Regression

| | before | after |
| --- | --- | --- |
| Vitest | 89 | **89** |
| Reachable configurations | 192 / 128 part sets | **192 / 128** |
| `audit.py` unexpected intersections | 0 | **0** — and **nothing was added to EXPECTED** |
| `audit_deep.py`, 36-step sweeps, leaf-vs-leaf | 35 rows, 0 unexempt | **35 rows, 0 unexempt** |
| Ground clearance | skirt −0.060 m on skids | **unchanged** (BE-R01, pre-existing) |
| GLB nodes / meshes / materials | 31 / 31 / 30 | **31 / 31 / 30** |
| Node transforms | all identity | **all identity** |
| Manifest `kitBytes` | 376,956 | **375,540**, and it matches the file |
| Harnesses | clean | **5 run, 0 failures, 0 console errors** |

**The kit got 1,416 bytes smaller** while gaining a knuckle, a plate, an arm,
a strap and eight screws — the degenerate faces cost more than the hardware.

Verified dimensions are untouched: `BODY_X`, `BODY_Y`, `POP_W`, `POP_H`,
`CLEAR_FRONT`, `CLEAR_BACK`, `LIFT` and every other researched constant is
exactly as it was. The only numbers that changed are the two that describe
where the pop hole's hinge is.

---

## 6. Not done in this phase

- **G-003** — blocked above.
- **G-002** — interior.
- **G-006** — 45 candidates narrowed, not explained.
- **G-009** — 211 intra-part groups still unreviewed, all under 8 mm. The
  pop-hole hardware added one group to that count, and it is classified.
- **The nest's visual pass**, still outstanding from Phase 00 §7.

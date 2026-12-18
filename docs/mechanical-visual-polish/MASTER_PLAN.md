# MASTER PLAN — mechanical fidelity and viewing experience

Baseline `463cb2b`, branch `mechanical/visual-polish`. Phase 00 complete;
nothing below is started.

## Proposed corrected hierarchy, nest

Current, after `463cb2b` — correct in structure:

```
nest        (static)  carcass, cheeks, tray, trough, curtain, legs, HINGE BARREL
nest_lid    (moving)  lid slab, lid_grip, shutter_-1, shutter_1
            pivot (-0.6, 1.884, 1.098) kit   axis +X   angle +0.63 rad
```

One change is needed, and it is **not** hierarchical: `shutter_*` sit 98.5 mm
below the lid with nothing between. They rotate correctly and read as
detached. The fix is geometry, not parenting (MV-001).

**No evidence was found for any of the transform faults the brief asks
about.** Pivot, axis and sense are right; `check_attachment` puts the gap to
the host at 0.00 mm flat across the travel; there is no double transform and
no independent curtain animation — the shutters are in the moving part and
move with it.

## Priority

| | Item | Why first |
|---|---|---|
| 1 | **MV-001** shutter gap | Highest visible-wrongness per unit of work; one measured number; no contract touched |
| 2 | **MV-002** cutaway artifact | Affects every interior view. Starts with one experiment, not a change |
| 3 | **MV-003** Step Inside faces a wall | Cheap, and it blocks hotspot use in that mode |
| 4 | **MV-004** nest grid vs photograph | Needs reference work before any modelling |
| 5 | **MV-006** raw interior / ghosted exterior | Design first. Ghosting was deliberately REMOVED in Phase 03 |
| 6 | **MV-005** stuttering | Not reproducible here; do not change code against an unmeasured fault |

## Sequencing rules

- One variable at a time, measured before and after.
- Re-run all five Blender audits plus Vitest after any geometry change.
- **Nothing is added to `EXPECTED`** without saying so in the open.
- The manifest keeps 6 openings and DE/EN stay complete.
- No researched dimension moves without the owner's decision — **G-011**
  (nest height) and **G-023** (nest against the window reveal) are already
  waiting on one.

## Deliberately not planned

- Re-deriving the nest from the photograph wholesale. The dimensions are
  researched; only what a photograph actually shows gets changed.
- Making the lid open to ~120° to match the photograph. That needs the nest
  to sit lower, which is **G-011**.
- Coupling the lever to the lid. No evidence it is coupled.

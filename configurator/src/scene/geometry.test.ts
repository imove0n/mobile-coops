/**
 * The geometry audit's conclusions, in the test suite.
 *
 * Every number here was measured by a Blender instrument and written to
 * geometry-audit/*.json; this file asserts them, so that a correction made
 * in one phase cannot quietly come undone in the next. Until now the only
 * thing holding Phase 01's hinge fix in place was a report nobody runs.
 *
 * These assert the LAST RECORDED audit, not the current model: the JSON is
 * a build artefact, and `blender/audit_mount.py` and
 * `blender/check_attachment.py` have to be re-run when the geometry moves.
 * That is the same arrangement as the manifest, and it fails the right way
 * - a stale file keeps asserting the old numbers, and the next audit run
 * writes the new ones and breaks the test if they got worse.
 *
 * Phase 04 Step 3 asks specifically for regression tests on the exterior
 * hatch and the nesting assembly. Those are G-001 and G-002 below.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const AUDIT = join(__dirname, '..', '..', '..', 'geometry-audit')
const read = (name: string) =>
  JSON.parse(readFileSync(join(AUDIT, name), 'utf8'))

interface Attach {
  leaf: string
  host: string
  worstGapMm: number
  axisToLeafMm: number
  series: number[]
}
const attachment = read('attachment.json') as { steps: number; rows: Attach[] }
const mount = read('mount.json')
const leaf = (name: string) => {
  const row = attachment.rows.find((r) => r.leaf === name)
  if (!row) throw new Error(`${name} is not in attachment.json any more`)
  return row
}

describe('mounting: nothing floats, nothing is built twice, nothing is inside out', () => {
  /**
   * The check has to have had something to measure. This project has
   * twice shipped a check that passed because it never ran (D-104), and
   * audit_mount.py's own first run was one of them.
   */
  it('measured every piece', () => {
    expect(mount.pieces).toBeGreaterThan(800)
    expect(mount.measured).toBe(mount.pieces)
    expect(mount.attached).toBeGreaterThan(mount.pieces * 0.9)
  })

  it('has no piece attached to nothing', () => {
    expect(mount.floating).toEqual([])
  })

  it('has no piece built inside out', () => {
    expect(mount.winding).toEqual([])
  })

  /**
   * Pieces shared between `door` and `door_large` are two variants of one
   * door, not duplication - no configuration has both. The count is
   * pinned so that a real duplicate cannot hide inside it.
   */
  it('has no duplicate geometry in any reachable configuration', () => {
    expect(mount.duplicate).toEqual([])
    expect(mount.sharedByAlternatives).toBe(13)
    expect(mount.coVisiblePairs).toBe(456)
  })
})

describe('G-001 the exterior pop hole, after Phase 01', () => {
  /**
   * The flap used to hang 16.45 mm off its own hinge axis and open to a
   * 33.24 mm gap that grew all the way through the travel - a leaf
   * swinging about a line that was not its hinge. The correction put the
   * axis on the flap's outer face.
   */
  it('hangs on its own hinge line', () => {
    expect(leaf('pop_hole_leaf').axisToLeafMm).toBeLessThan(6)
  })

  it('and keeps a constant gap instead of a growing one', () => {
    const s = leaf('pop_hole_leaf').series
    expect(leaf('pop_hole_leaf').worstGapMm).toBeLessThan(2.5)
    // Flat, not climbing: the last third no wider than the middle.
    expect(Math.max(...s.slice(8))).toBeLessThan(Math.max(...s.slice(2, 8)) + 0.2)
  })

  it('and the egg hatch beside it is on its line too', () => {
    expect(leaf('egg_hatch_leaf').axisToLeafMm).toBeLessThan(2)
    expect(leaf('egg_hatch_leaf').worstGapMm).toBeLessThan(0.5)
  })
})

describe('G-002 the nesting assembly', () => {
  /**
   * The FLATNESS is the argument, and it always was: a defect grows through
   * the travel and this does not move at all. Phase 00 ranked the raw
   * number without asking what it was made of.
   *
   * The constants changed on 2026-12-18 when the lid stopped being two
   * leaves folding sideways and became one slab hinged along its wall edge
   * (G-022). They changed the right way. The gap to the host was 2.47 mm of
   * clearance against a hinge bar lying ON the lid; it is now 0.00 - the
   * slab rests on the carcass the whole way round - and the hinge axis sits
   * 5.58 mm from the leaf where it sat 8.02. Both are held here so neither
   * can quietly drift back.
   */
  it('turns on its hinge: the gap does not change through the travel', () => {
    const s = leaf('nest_lid').series
    expect(Math.max(...s) - Math.min(...s)).toBeLessThan(0.01)
    expect(leaf('nest_lid').worstGapMm).toBeCloseTo(0.0, 2)
    expect(leaf('nest_lid').axisToLeafMm).toBeLessThan(6)
  })

  it('and every leaf was swept over the whole travel, not just shut', () => {
    expect(attachment.steps).toBeGreaterThanOrEqual(12)
    expect(attachment.rows).toHaveLength(6)
  })
})

describe('G-021 the nest cheeks are cut to the lid', () => {
  /**
   * This one is a SOURCE assertion, not a measurement, and deliberately so.
   *
   * A cheek that is too tall penetrates nothing, touches the lid correctly
   * at the hinge end, and is a closed, correctly wound solid - so every
   * instrument that writes the JSON above passes it, and would pass it at
   * any height. There is no measured number to assert. What can be held in
   * place is the SHAPE: that the cheek is an extruded profile rather than a
   * box, and that its top edge is still derived from the lid constants
   * instead of being pinned to a literal that the lid could drift away from.
   */
  const parts = readFileSync(join(AUDIT, '..', 'blender', 'parts.py'), 'utf8')
  const nest = parts.slice(parts.indexOf('def part_nest('),
                           parts.indexOf('def part_kotrost('))

  it('builds them with plate_x, not box', () => {
    expect(nest).toMatch(/plate_x\('end_x%d' % sx/)
    expect(nest).not.toMatch(/box\('end_x/)
  })

  it('takes the top edge from the lid, so the two cannot drift apart', () => {
    expect(nest).toMatch(/lid_fall = \(NEST_LID_R - NEST_LID_W\)/)
    expect(nest).toMatch(/cheek_r = cheek_w \+ lid_fall \* \(yr - yw\)/)
  })

  it('and plate_x still winds its caps the way box does', () => {
    const plate = parts.slice(parts.indexOf('def plate_x('),
                              parts.indexOf('def bar_between('))
    // -x cap reversed, +x cap forward: the same pattern as box()'s
    // (3, 2, 1, 0) and (4, 5, 6, 7). 163 pieces were once built inside out.
    expect(plate).toMatch(/range\(n - 1, -1, -1\)/)
    expect(plate).toMatch(/range\(n, 2 \* n\)/)
  })
})

/**
 * The cutaway's cut, held to the model that it cuts.
 *
 * The planes are placed from two numbers that live in parts.py - the panel
 * thickness and the lining thickness - and from one material name. None of
 * the three is visible from TypeScript, so each is read back out of the
 * sources here. A millimetre of drift in parts.py would otherwise show up
 * as a sliver of green left standing in the browser, which nobody would
 * think to look for.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  CEILING_MATERIAL,
  CUT_ENTER,
  CUT_EXIT,
  CUT_MARGIN,
  FLOOR_MATERIAL,
  WALL_T,
  WALLS,
  innerFaces,
  wallsInTheWay,
  type WallId,
} from './cut'
import { CUTAWAY_CUT } from '../logic/resolve'

const ROOT = join(__dirname, '..', '..', '..')
const parts = readFileSync(join(ROOT, 'blender', 'parts.py'), 'utf8')
const manifest = JSON.parse(
  readFileSync(join(ROOT, 'configurator', 'public', 'models', 'coop_kit.json'), 'utf8'),
) as { body: { x: number; y: number } }

const pyNumber = (name: string) => {
  const m = parts.match(new RegExp(`^${name} = ([\\d.]+)`, 'm'))
  if (!m) throw new Error(`${name} is not in parts.py any more`)
  return Number(m[1])
}

describe('where the cut falls', () => {
  /**
   * Three numbers, not two. The lining is ribbed and its ribs point INTO
   * the room, so a cut at the nominal inner face leaves every rib tip
   * standing and the customer looks out through a picket fence.
   */
  it('cuts past the lining AND the ribs on it, as parts.py builds them', () => {
    const ribD = Number(parts.match(/^RIB_PITCH, RIB_W, RIB_D = [\d.]+, [\d.]+, ([\d.]+)/m)?.[1])
    expect(ribD).toBeGreaterThan(0)
    expect(WALL_T).toBeCloseTo(
      pyNumber('PANEL_T') + pyNumber('LINING_T') + ribD + CUT_MARGIN,
      6,
    )
    // Past the tips, never level with them: level is what made the fence.
    expect(CUT_MARGIN).toBeGreaterThan(0)
    expect(CUT_MARGIN).toBeLessThan(0.002)
  })

  /**
   * The number the fence was measured at. `lin_right` is built from
   * x = 1.1600 inward, and its rib tips reach 1.1470; the plane has to
   * clear them. Against the manifest's own body, not a literal.
   */
  it('clears the innermost surface the lining actually reaches', () => {
    expect(innerFaces(manifest.body).x).toBeLessThan(1.147)
    expect(innerFaces(manifest.body).x).toBeGreaterThan(1.144)
  })

  it('puts the plane inside the body and outside the fittings', () => {
    const f = innerFaces(manifest.body)
    expect(f.x).toBeCloseTo(manifest.body.x / 2 - WALL_T, 6)
    expect(f.z).toBeCloseTo(manifest.body.y / 2 - WALL_T, 6)
    // Inside the body line, and not so far in that it reaches the nest,
    // which stands against a wall: 1.15 m of coop, 0.048 m of wall.
    expect(f.x).toBeLessThan(manifest.body.x / 2)
    expect(f.x).toBeGreaterThan(manifest.body.x / 2 - 0.1)
    expect(f.z).toBeLessThan(manifest.body.y / 2)
    expect(f.z).toBeGreaterThan(manifest.body.y / 2 - 0.1)
  })

  /**
   * The floor is a piece of `shell`, so the cut has to skip it by material
   * or it takes the near half of the floor away with the near wall - and
   * the customer looks down past the gap at the chassis, which is the
   * fault the glass cutaway had.
   */
  it('leaves the floor, and the floor is the only Siebdruck in the shell', () => {
    const shell = parts.slice(parts.indexOf('def part_shell'))
    const body = shell.slice(0, shell.indexOf('\ndef '))
    const ply = body.split('\n').filter((l: string) => l.includes("m['ply']"))
    expect(ply).toHaveLength(1)
    expect(ply[0]).toContain("'floor'")
    expect(FLOOR_MATERIAL).toBe('siebdruck')
  })

  /**
   * The ceiling spans the inside, so the vertical planes barely graze it.
   * It needs a material of its own or the cutaway takes the roof off and
   * leaves a white slab over everything.
   */
  it('gives the ceiling a material of its own, and only the ceiling', () => {
    const shell = parts.slice(parts.indexOf('def part_shell'))
    const body = shell.slice(0, shell.indexOf('\ndef '))
    expect(body).toContain("m['ceiling']")
    expect(parts.split("m['ceiling']")).toHaveLength(2)
    expect(CEILING_MATERIAL).toBe('ceiling_white')
    const mats = readFileSync(join(ROOT, 'blender', 'materials.py'), 'utf8')
    expect(mats).toContain("'ceiling': mat('ceiling_white'")
  })

  it('cuts the box and nothing that stands in it', () => {
    expect(CUTAWAY_CUT).toContain('shell')
    for (const fitting of ['nest', 'kotrost', 'perches', 'water_tank', 'feeder']) {
      expect(CUTAWAY_CUT).not.toContain(fitting)
    }
  })
})

describe('which walls are in the way', () => {
  const none = new Set<WallId>()
  const at = (deg: number, held: ReadonlySet<WallId> = none) =>
    [...wallsInTheWay(Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), held)].sort()

  it('takes one wall when the camera is square on to it', () => {
    expect(at(0)).toEqual(['x+'])
    expect(at(90)).toEqual(['z+'])
    expect(at(180)).toEqual(['x-'])
    expect(at(270)).toEqual(['z-'])
  })

  it('takes both walls of the corner the camera is standing at', () => {
    expect(at(45)).toEqual(['x+', 'z+'])
    expect(at(135)).toEqual(['x-', 'z+'])
    expect(at(225)).toEqual(['x-', 'z-'])
    expect(at(315)).toEqual(['x+', 'z-'])
  })

  /**
   * Three would mean a wall behind the camera had been taken, and the
   * customer would be looking at an open-ended box with no far side. It
   * cannot happen while the two thresholds are both above zero, because
   * the opposite of a wall that is in the way never is - but the hysteresis
   * makes that an argument rather than an observation, so observe it.
   */
  it('never takes more than two, at any angle, carrying the state round', () => {
    let held = new Set<WallId>()
    for (let deg = 0; deg < 1440; deg += 1) {
      held = wallsInTheWay(
        Math.cos((deg * Math.PI) / 180),
        Math.sin((deg * Math.PI) / 180),
        held,
      )
      expect(held.size).toBeLessThanOrEqual(2)
      expect(held.size).toBeGreaterThanOrEqual(1)
    }
  })

  /**
   * The hysteresis, which is the whole reason the thresholds are a pair.
   * In the band between them the answer is whatever it already was, so a
   * camera resting on the boundary cannot flick a wall in and out.
   */
  it('holds what it has while the camera sits in the band', () => {
    // Half way between the two thresholds, measured off the x+ wall's own
    // normal - so at this angle it is x+ that is undecided, while z+ is
    // square enough on to be taken either way.
    const deg = (((Math.acos(CUT_EXIT) + Math.acos(CUT_ENTER)) / 2) * 180) / Math.PI
    expect(Math.cos((deg * Math.PI) / 180)).toBeGreaterThan(CUT_EXIT)
    expect(Math.cos((deg * Math.PI) / 180)).toBeLessThan(CUT_ENTER)

    // Arriving from outside the band: x+ is not taken.
    expect(at(deg)).toEqual(['z+'])
    // Already holding it: x+ stays. Same camera, two answers, which is
    // what hysteresis is for.
    expect(at(deg, new Set<WallId>(['x+', 'z+']))).toEqual(['x+', 'z+'])
  })

  it('is a real band, not a coincidence of two equal numbers', () => {
    expect(CUT_ENTER).toBeGreaterThan(CUT_EXIT)
    expect(WALLS).toHaveLength(4)
  })
})

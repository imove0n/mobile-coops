import { describe, expect, it } from 'vitest'
import { BASE_PARTS, cutaway, effectiveOptions, isIncluded, resolveParts } from './resolve'
import { DEFAULT_CONFIG, type Config } from './types'

const LIFT = 0.17
const cfg = (over: Partial<Config> = {}): Config => ({ ...DEFAULT_CONFIG, ...over })

describe('resolveParts', () => {
  it('shows the base coop on skids with the drawbar stowed', () => {
    const { parts, lift } = resolveParts(cfg({ pack: 'starter', running: 'skids' }), LIFT)
    for (const p of BASE_PARTS) expect(parts).toContain(p)
    expect(parts).toContain('drawbar_stowed')
    expect(parts).not.toContain('wheels')
    expect(lift).toBe(0)
  })

  it('lifts the coop onto its wheels and folds the drawbar out', () => {
    const { parts, lift } = resolveParts(cfg({ pack: 'starter', running: 'wheels' }), LIFT)
    expect(parts).toContain('wheels')
    expect(parts).toContain('drawbar')
    expect(parts).not.toContain('drawbar_stowed')
    // The runners stay on: the wheels lower to lift them clear, they are
    // not removed.
    expect(parts).toContain('skids')
    expect(lift).toBe(LIFT)
  })

  it('swaps the door rather than adding a second one', () => {
    const { parts } = resolveParts(cfg({ options: ['largeDoor'] }), LIFT)
    expect(parts).toContain('door_large')
    expect(parts).not.toContain('door')
  })

  it('adds the automatic pop hole BESIDE the manual flap, not instead of it', () => {
    // These two are not variants of one fitting. The flap is on the back
    // wall of every coop; the driven door is an extra on the drawbar wall,
    // in its own hole. All the option takes away is the panel blanking
    // that hole.
    const { parts } = resolveParts(cfg({ options: ['autoPopHole'] }), LIFT)
    expect(parts).toContain('pop_hole_auto')
    expect(parts).toContain('pop_hole')
    expect(parts).not.toContain('auto_blank')
  })

  it('gives the Pro pack its light and power inlet', () => {
    const starter = resolveParts(cfg({ pack: 'starter' }), LIFT).parts
    const pro = resolveParts(cfg({ pack: 'pro' }), LIFT).parts
    expect(starter).not.toContain('power')
    expect(starter).not.toContain('light')
    expect(pro).toContain('power')
    expect(pro).toContain('light')
  })

  it('fits the Elite pack with solar and the automatic pop hole, unticked', () => {
    const { parts } = resolveParts(cfg({ pack: 'elite', options: [] }), LIFT)
    expect(parts).toContain('solar')
    expect(parts).toContain('pop_hole_auto')
    expect(parts).toContain('pop_hole')
    expect(parts).not.toContain('auto_blank')
  })

  it('never lists a part twice, however it was asked for', () => {
    // Elite already includes solar; ticking it as well must not duplicate.
    const { parts } = resolveParts(cfg({ pack: 'elite', options: ['solar'] }), LIFT)
    expect(new Set(parts).size).toBe(parts.length)
  })

  /**
   * The nest slider used to add nothing, because nothing inside the coop
   * was modelled. It swaps the manual side lever for a drive now, so the
   * thing to pin is that it is a SWAP: leaving the lever behind would put
   * a hand lever and a motor on the same linkage.
   */
  it('swaps the hand lever for the drive rather than adding to it', () => {
    const { parts } = resolveParts(cfg({ options: ['nestSlider'] }), LIFT)
    expect(parts).toContain('nest_slider')
    expect(parts).not.toContain('nest_lever')
    // and the nest it drives is still there
    expect(parts).toContain('nest')
  })
})

describe('effectiveOptions', () => {
  it('folds in what the pack already includes', () => {
    expect(effectiveOptions(cfg({ pack: 'elite', options: [] })).sort()).toEqual(
      ['autoPopHole', 'solar'].sort(),
    )
  })

  it('does not double-count a ticked option the pack also includes', () => {
    const got = effectiveOptions(cfg({ pack: 'elite', options: ['solar'] }))
    expect(got.filter((o) => o === 'solar')).toHaveLength(1)
  })
})

describe('isIncluded', () => {
  it('knows solar is free on Elite and chargeable below it', () => {
    expect(isIncluded('solar', 'elite')).toBe(true)
    expect(isIncluded('solar', 'pro')).toBe(false)
  })
})

describe('cutaway', () => {
  const base = (over: Partial<Config> = {}) =>
    resolveParts({ ...DEFAULT_CONFIG, ...over }, 0.17).parts

  it('changes nothing when it is off', () => {
    const parts = base()
    expect(cutaway(parts, false)).toEqual({ parts, ghost: [] })
  })

  it('takes the roof off, the way the product drawing does', () => {
    expect(cutaway(base(), true).parts).not.toContain('roof')
  })

  /**
   * The panel is bolted to the roof. Leaving it behind would float it above
   * an open box, which is the one thing a cutaway must not do.
   */
  it('takes the solar panel with the roof it sits on', () => {
    const withSolar = base({ pack: 'elite' })
    expect(withSolar).toContain('solar')
    expect(cutaway(withSolar, true).parts).not.toContain('solar')
  })

  it('keeps the fittings: they are the reason to look inside', () => {
    const { parts } = cutaway(base(), true)
    for (const p of ['nest', 'kotrost', 'perches', 'water_tank']) {
      expect(parts).toContain(p)
    }
  })

  /**
   * Coop renders `parts` and ghosts `ghost`. A name in ghost but not in
   * parts would be set see-through and never drawn - silent, and it would
   * leave the real part opaque the next time it WAS drawn.
   */
  it('never ghosts a part it is not also showing', () => {
    for (const pack of ['starter', 'pro', 'elite'] as const) {
      for (const running of ['skids', 'wheels'] as const) {
        const { parts, ghost } = cutaway(base({ pack, running }), true)
        for (const g of ghost) expect(parts).toContain(g)
      }
    }
  })

  it('ghosts the walls and the openings in them, not the running gear', () => {
    const { ghost } = cutaway(base({ running: 'wheels' }), true)
    expect(ghost).toContain('shell')
    expect(ghost).toContain('door')
    expect(ghost).not.toContain('wheels')
    expect(ghost).not.toContain('chassis')
  })
})

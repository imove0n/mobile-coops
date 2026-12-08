import { describe, expect, it } from 'vitest'
import { hinges, leafFor, openable, slides, NO_HINGES, type Opening } from './openings'
import { resolveParts } from './resolve'
import type { Manifest } from '../scene/useKit'
import type { Config } from './types'

const OPENING = (part: string, host: string, label = 'door'): Opening => ({
  part,
  host,
  label,
  pivot: [0, 1, 0],
  axis: [0, 1, 0],
  angle: 1.5,
})

const SLIDING = (part: string, host: string, label = 'popHole'): Opening => ({
  part,
  host,
  label,
  travel: [0, 0.545, 0],
})

const MANIFEST = (openings: Opening[]): Manifest =>
  ({ openings }) as unknown as Manifest

const CONFIG = (over: Partial<Config> = {}): Config => ({
  pack: 'pro',
  running: 'wheels',
  options: [],
  ...over,
})

describe('hinges', () => {
  it('reads nothing at all from a kit that has no openings', () => {
    // The manifest is fetched, so for one frame there is none. Everything
    // downstream has to cope with that rather than throw.
    expect(hinges(null)).toBe(NO_HINGES)
    expect(hinges(MANIFEST([]))).toBe(NO_HINGES)
  })

  it('indexes each opening by its leaf and by its surround', () => {
    const h = hinges(MANIFEST([OPENING('door_leaf', 'door')]))
    expect(h.byLeaf.get('door_leaf')?.host).toBe('door')
    expect(h.byHost.get('door')?.part).toBe('door_leaf')
  })

  it('maps a click on either half to the leaf that moves', () => {
    const h = hinges(MANIFEST([OPENING('door_leaf', 'door')]))
    expect(leafFor('door', h)).toBe('door_leaf')
    expect(leafFor('door_leaf', h)).toBe('door_leaf')
    expect(leafFor('roof', h)).toBeNull()
  })
})

describe('openable', () => {
  const h = hinges(
    MANIFEST([
      OPENING('door_leaf', 'door'),
      OPENING('door_large_leaf', 'door_large'),
      OPENING('pop_hole_leaf', 'pop_hole', 'popHole'),
    ]),
  )

  it('is the leaves on the coop, not every leaf in the kit', () => {
    expect(openable(['shell', 'door', 'door_leaf'], h)).toEqual(['door_leaf'])
  })

  it('follows an option that swaps one leaf for another', () => {
    // Ticking the large door must take door_leaf off the coop as well as
    // door, or "open all" would swing a leaf that is not there.
    const standard = resolveParts(CONFIG(), 0.17).parts
    const large = resolveParts(CONFIG({ options: ['largeDoor'] }), 0.17).parts

    expect(openable(standard, h)).toContain('door_leaf')
    expect(openable(standard, h)).not.toContain('door_large_leaf')
    expect(openable(large, h)).toContain('door_large_leaf')
    expect(openable(large, h)).not.toContain('door_leaf')
  })
})

describe('the parts a configuration resolves to', () => {
  it('never shows a surround without its leaf', () => {
    // A door with no leaf is a hole. Every pairing in the kit has to come
    // and go together, whichever option moved it.
    const pairs = [
      ['door', 'door_leaf'],
      ['door_large', 'door_large_leaf'],
      ['egg_hatch', 'egg_hatch_leaf'],
      ['pop_hole', 'pop_hole_leaf'],
      ['pop_hole_auto', 'pop_hole_auto_leaf'],
    ]
    const configs = [
      CONFIG(),
      CONFIG({ pack: 'elite' }),
      CONFIG({ options: ['largeDoor', 'autoPopHole'] }),
      CONFIG({ pack: 'starter', running: 'skids', options: ['largeDoor'] }),
    ]
    for (const config of configs) {
      const parts = resolveParts(config, 0.17).parts
      for (const [host, leaf] of pairs) {
        expect(parts.includes(host), `${host} with ${leaf}`).toBe(parts.includes(leaf))
      }
    }
  })

  it('adds the driven pop hole WITHOUT taking the manual flap away', () => {
    // They are not alternatives. The flap is on the back wall of every
    // coop; the driven door is an extra on the drawbar wall. All the
    // option removes is the panel blanking the hole it goes in.
    const plain = resolveParts(CONFIG(), 0.17).parts
    const elite = resolveParts(CONFIG({ pack: 'elite' }), 0.17).parts

    expect(plain).toContain('auto_blank')
    expect(plain).not.toContain('pop_hole_auto')

    expect(elite).toContain('pop_hole_auto')
    expect(elite).toContain('pop_hole_auto_leaf')
    expect(elite).toContain('pop_hole')
    expect(elite).toContain('pop_hole_leaf')
    expect(elite).not.toContain('auto_blank')
  })

  it('never leaves the driven door’s hole open', () => {
    // Exactly one of the two must be there in every configuration: the
    // door, or the panel blanking its hole. Neither means a hole in the
    // wall; both means a blank behind a door.
    for (const options of [[], ['autoPopHole'], ['autoPopHole', 'largeDoor'], ['skirt']])
      for (const pack of ['starter', 'pro', 'elite'] as const) {
        const parts = resolveParts(CONFIG({ pack, options: options as never }), 0.17).parts
        const filled = Number(parts.includes('pop_hole_auto')) + Number(parts.includes('auto_blank'))
        expect(filled, `${pack} ${options.join('-')}`).toBe(1)
      }
  })
})

describe('slides', () => {
  it('tells a lifted leaf from a swung one', () => {
    // The driven pop hole is a door on guides, so the manifest gives it a
    // travel and no pivot. Everything else gets a hinge. Reading the wrong
    // one would rotate a door about the world origin, which is the loudest
    // possible failure and also the easiest to prevent.
    expect(slides(SLIDING('pop_hole_auto_leaf', 'pop_hole_auto'))).toBe(true)
    expect(slides(OPENING('door_leaf', 'door'))).toBe(false)
  })

  it('indexes a slide the same way as a hinge', () => {
    // Clicking the surround has to open it whichever kind it is.
    const h = hinges(MANIFEST([SLIDING('pop_hole_auto_leaf', 'pop_hole_auto')]))
    expect(leafFor('pop_hole_auto', h)).toBe('pop_hole_auto_leaf')
    expect(openable(['shell', 'pop_hole_auto', 'pop_hole_auto_leaf'], h)).toEqual([
      'pop_hole_auto_leaf',
    ])
  })
})

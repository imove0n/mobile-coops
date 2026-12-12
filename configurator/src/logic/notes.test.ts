import { describe, expect, it } from 'vitest'
import { notesFor, type Facts } from './notes'
import type { Config } from './types'

const FACTS: Facts = {
  hens: { freeRange: 40, organic: 26 },
  hensAlt: { freeRange: 45, organic: 33 },
  hensConflict: true,
  packs: [
    { id: 'starter', price: 7499 },
    { id: 'pro', price: 7999 },
    { id: 'elite', price: null },
  ],
}

const config = (over: Partial<Config> = {}): Config => ({
  pack: 'pro',
  running: 'wheels',
  options: [],
  ...over,
})

const ids = (c: Config, f: Facts = FACTS) => notesFor(c, f).map((n) => n.id)

describe('notesFor', () => {
  it('reports the capacity conflict the manufacturer publishes', () => {
    const note = notesFor(config(), FACTS).find((n) => n.id === 'capacity')
    expect(note).toBeDefined()
    // BOTH figures, so neither is silently chosen.
    expect(note?.vars).toEqual({ a: '40 / 26', b: '45 / 33' })
  })

  it('says nothing about capacity when the sources agree', () => {
    expect(ids(config(), { ...FACTS, hensConflict: false })).not.toContain('capacity')
  })

  it('reports the two published prices', () => {
    expect(ids(config())).toContain('price')
  })

  it('does not report a price conflict when only one pack is priced', () => {
    const single: Facts = { ...FACTS, packs: [{ id: 'pro', price: 7999 }] }
    expect(ids(config(), single)).not.toContain('price')
  })

  it('flags solar on a pack with no power, rather than blocking it', () => {
    expect(ids(config({ pack: 'starter', options: ['solar'] }))).toContain('requires:solar')
  })

  it('stays quiet when the pack supplies what the option needs', () => {
    // Pro includes power; Elite includes solar already.
    expect(ids(config({ pack: 'pro', options: ['solar'] }))).not.toContain('requires:solar')
    expect(ids(config({ pack: 'elite' }))).not.toContain('requires:solar')
  })

  it('always records the unconfirmed window count', () => {
    expect(ids(config())).toContain('windows')
  })
})

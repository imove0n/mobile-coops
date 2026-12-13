import { describe, expect, it } from 'vitest'
import { rankOf, resolveOverlap, separationFor, type Marker } from './markers'

const m = (id: string, x: number, y: number, extra: Partial<Marker> = {}): Marker => ({
  id,
  x,
  y,
  depth: 5,
  rank: 3,
  order: 0,
  ...extra,
})

describe('rankOf', () => {
  it('puts the selected component first, whatever else is true of it', () => {
    expect(rankOf({ selected: true, inMode: false, changed: false })).toBe(0)
    expect(rankOf({ selected: true, inMode: true, changed: true })).toBe(0)
  })

  it('ranks the view before the configuration change', () => {
    const inMode = rankOf({ selected: false, inMode: true, changed: false })
    const changed = rankOf({ selected: false, inMode: false, changed: true })
    expect(inMode).toBeLessThan(changed)
  })

  it('gives everything else the same rank, so depth decides', () => {
    expect(rankOf({ selected: false, inMode: false, changed: false })).toBe(3)
  })
})

describe('resolveOverlap', () => {
  it('keeps markers that are far enough apart', () => {
    const keep = resolveOverlap([m('a', 0, 0), m('b', 100, 0)], 36)
    expect([...keep].sort()).toEqual(['a', 'b'])
  })

  it('drops the lower-priority marker of an overlapping pair', () => {
    const keep = resolveOverlap([m('low', 0, 0, { rank: 3 }), m('high', 10, 0, { rank: 1 })], 36)
    expect([...keep]).toEqual(['high'])
  })

  it('measures centre to centre, not along one axis', () => {
    // 30 across and 30 down is 42 px apart, which clears 36.
    expect(resolveOverlap([m('a', 0, 0), m('b', 30, 30)], 36).size).toBe(2)
    // 20 and 20 is 28, which does not.
    expect(resolveOverlap([m('a', 0, 0), m('b', 20, 20)], 36).size).toBe(1)
  })

  it('breaks a rank tie by depth, keeping the nearer marker', () => {
    const keep = resolveOverlap([m('far', 0, 0, { depth: 9 }), m('near', 5, 0, { depth: 2 })], 36)
    expect([...keep]).toEqual(['near'])
  })

  it('breaks a depth tie by catalogue order, never by arrival order', () => {
    const a = m('second', 0, 0, { order: 7 })
    const b = m('first', 5, 0, { order: 2 })
    expect([...resolveOverlap([a, b], 36)]).toEqual(['first'])
    expect([...resolveOverlap([b, a], 36)]).toEqual(['first'])
  })

  it('is stable when the same markers arrive shuffled', () => {
    const set = [
      m('a', 0, 0, { rank: 2, order: 1 }),
      m('b', 12, 4, { rank: 2, order: 2 }),
      m('c', 20, 8, { rank: 3, order: 3 }),
      m('d', 200, 0, { rank: 3, order: 4 }),
    ]
    const once = [...resolveOverlap(set, 36)].sort()
    const again = [...resolveOverlap([...set].reverse(), 36)].sort()
    expect(again).toEqual(once)
  })

  it('suppresses a cluster down to one marker', () => {
    const cluster = [0, 8, 16, 24].map((x, i) => m(`p${i}`, x, 0, { order: i }))
    expect(resolveOverlap(cluster, 36).size).toBe(1)
  })

  it('keeps everything when nothing overlaps', () => {
    const spread = [0, 50, 100, 150].map((x, i) => m(`p${i}`, x, 0, { order: i }))
    expect(resolveOverlap(spread, 36).size).toBe(4)
  })
})

describe('separationFor', () => {
  it('gives a phone more room than a desktop, because a touch target is bigger', () => {
    expect(separationFor(390)).toBeGreaterThan(separationFor(1440))
  })

  it('stays inside the range the brief asked to start from', () => {
    for (const w of [320, 390, 640, 1024, 1920]) {
      expect(separationFor(w)).toBeGreaterThanOrEqual(32)
      expect(separationFor(w)).toBeLessThanOrEqual(48)
    }
  })
})

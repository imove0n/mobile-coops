import { describe, expect, it } from 'vitest'
import { packById } from './catalogue'
import { headline, quote } from './pricing'
import { DEFAULT_CONFIG, type Config } from './types'

const cfg = (over: Partial<Config> = {}): Config => ({ ...DEFAULT_CONFIG, ...over })

describe('quote', () => {
  it('charges the pack and nothing else for a plain coop on skids', () => {
    const q = quote(cfg({ pack: 'pro', running: 'skids', options: [] }))
    expect(q.subtotal).toBe(packById('pro').price)
    expect(q.incomplete).toBe(false)
    expect(q.lines.map((l) => l.kind)).toEqual(['pack'])
  })

  it('leaves skids off the list: standard and free is noise', () => {
    const q = quote(cfg({ running: 'skids' }))
    expect(q.lines.some((l) => l.kind === 'running')).toBe(false)
  })

  /**
   * The one that actually matters. Every bolt-on is "auf Anfrage" at the
   * source, and treating an unpriced line as zero would quietly understate
   * the basket - the single failure mode here that costs somebody money.
   */
  it('does not count an unpriced option as free', () => {
    const plain = quote(cfg({ pack: 'pro', running: 'skids', options: [] }))
    const withSkirt = quote(cfg({ pack: 'pro', running: 'skids', options: ['skirt'] }))

    expect(withSkirt.subtotal).toBe(plain.subtotal)
    expect(withSkirt.incomplete).toBe(true)
    expect(withSkirt.onRequest.map((l) => l.id)).toContain('skirt')
  })

  it('flags wheels as on request, because the source does', () => {
    const q = quote(cfg({ running: 'wheels' }))
    expect(q.incomplete).toBe(true)
    expect(q.onRequest.map((l) => l.id)).toContain('wheels')
  })

  it('charges nothing extra for an option the pack includes', () => {
    const q = quote(cfg({ pack: 'elite', running: 'skids' }))
    const solar = q.lines.find((l) => l.id === 'solar')
    expect(solar?.included).toBe(true)
    expect(solar?.price).toBe(0)
    expect(q.onRequest.map((l) => l.id)).not.toContain('solar')
  })

  it('reports the Elite pack itself as unpriced rather than inventing one', () => {
    const q = quote(cfg({ pack: 'elite', running: 'skids' }))
    expect(q.onRequest.map((l) => l.id)).toContain('elite')
  })

  it('marks every line whose price BioGreen has not confirmed', () => {
    const q = quote(cfg({ pack: 'pro' }))
    expect(q.lines.every((l) => typeof l.confirmed === 'boolean')).toBe(true)
    expect(q.lines.find((l) => l.id === 'pro')?.confirmed).toBe(false)
  })
})

describe('headline', () => {
  /**
   * Elite has no published price and every bolt-on is on request, so the
   * subtotal is genuinely 0. Showing "ab 0 EUR" would tell a customer the
   * most expensive configuration is free.
   */
  it('says "on request" rather than zero when nothing is priced', () => {
    const q = quote(cfg({ pack: 'elite', running: 'wheels', options: ['skirt'] }))
    expect(q.subtotal).toBe(0)
    expect(headline(q)).toEqual({ kind: 'request', value: 0 })
  })

  it('qualifies a part-priced basket as a floor', () => {
    const q = quote(cfg({ pack: 'pro', running: 'skids', options: ['skirt'] }))
    expect(headline(q).kind).toBe('from')
    expect(headline(q).value).toBe(7999)
  })

  it('gives a plain figure when everything is priced', () => {
    const q = quote(cfg({ pack: 'starter', running: 'skids', options: [] }))
    expect(headline(q)).toEqual({ kind: 'exact', value: 7499 })
  })
})

import { describe, expect, it } from 'vitest'
import { decodeConfig, encodeConfig } from './share'
import { DEFAULT_CONFIG, type Config } from './types'

const cfg = (over: Partial<Config> = {}): Config => ({ ...DEFAULT_CONFIG, ...over })

describe('encodeConfig / decodeConfig', () => {
  it('round-trips a configuration', () => {
    const c = cfg({ pack: 'elite', running: 'wheels', options: ['skirt', 'largeDoor'] })
    expect(decodeConfig(encodeConfig(c))).toEqual({
      pack: 'elite',
      running: 'wheels',
      options: ['largeDoor', 'skirt'],
    })
  })

  it('stays readable, so a link can be checked by eye before sending', () => {
    expect(encodeConfig(cfg({ pack: 'pro', running: 'wheels', options: ['skirt'] }))).toBe(
      'pro.wheels.skirt',
    )
  })

  it('orders options, so the same choice is always the same link', () => {
    const a = encodeConfig(cfg({ options: ['solar', 'skirt'] }))
    const b = encodeConfig(cfg({ options: ['skirt', 'solar'] }))
    expect(a).toBe(b)
  })

  /* A link is pasted, edited and truncated in the wild. None of that may throw. */
  const bad: [string | null, string][] = [
    ['', 'empty'],
    [null, 'absent'],
    ['nonsense', 'not a configuration'],
    ['deluxe.wheels', 'unknown pack'],
    ['pro.hovercraft', 'unknown running gear'],
  ]
  it.each(bad)('refuses %s (%s) rather than throwing', (input) => {
    expect(decodeConfig(input)).toBeNull()
  })

  it('drops an option it does not recognise but keeps the rest', () => {
    expect(decodeConfig('pro.wheels.skirt-teleporter-solar')).toEqual({
      pack: 'pro',
      running: 'wheels',
      options: ['skirt', 'solar'],
    })
  })

  it('accepts a configuration with no options at all', () => {
    expect(decodeConfig('starter.skids')).toEqual({
      pack: 'starter',
      running: 'skids',
      options: [],
    })
  })

  it('never returns the same option twice', () => {
    const got = decodeConfig('pro.wheels.skirt-skirt')
    expect(got?.options).toEqual(['skirt'])
  })
})

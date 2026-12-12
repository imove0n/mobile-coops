import { describe, expect, it } from 'vitest'
import { OPTIONS, PACKS, RUNNING, optionsIncludedIn } from './catalogue'
import { PRESETS } from './presets'
import { resolveParts } from './resolve'
import { decodeConfig, encodeConfig } from './share'

describe('presentation presets', () => {
  it.each(PRESETS)('$id uses real catalogue ids', (preset) => {
    expect(PACKS.map((p) => p.id)).toContain(preset.config.pack)
    expect(RUNNING.map((r) => r.id)).toContain(preset.config.running)
    for (const o of preset.config.options) {
      expect(OPTIONS.map((x) => x.id)).toContain(o)
    }
  })

  it.each(PRESETS)('$id never ticks what its pack already includes', (preset) => {
    const free = optionsIncludedIn(preset.config.pack)
    for (const o of preset.config.options) expect(free).not.toContain(o)
  })

  it.each(PRESETS)('$id survives the share encoding unchanged', (preset) => {
    const back = decodeConfig(encodeConfig(preset.config))
    // Compared with the options sorted, because `encodeConfig` sorts them and
    // their order carries no meaning: ticking the skirt before the large door
    // is the same coop as ticking it after.
    const normalise = (c: typeof preset.config | null) =>
      c && { ...c, options: [...c.options].sort() }
    expect(normalise(back)).toEqual(normalise(preset.config))
  })

  it.each(PRESETS)('$id resolves to a legal part set', (preset) => {
    const { parts } = resolveParts(preset.config, 0.17)
    // Exactly one of the driven door and the panel that blanks its hole.
    const auto = parts.includes('pop_hole_auto')
    const blank = parts.includes('auto_blank')
    expect(auto).not.toBe(blank)
    // The manual flap is on every coop.
    expect(parts).toContain('pop_hole')
    // Every opening is a surround plus its leaf.
    for (const [host, leaf] of [
      ['door', 'door_leaf'],
      ['door_large', 'door_large_leaf'],
      ['egg_hatch', 'egg_hatch_leaf'],
      ['pop_hole', 'pop_hole_leaf'],
      ['pop_hole_auto', 'pop_hole_auto_leaf'],
    ]) {
      expect(parts.includes(host)).toBe(parts.includes(leaf))
    }
  })
})

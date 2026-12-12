import { describe, expect, it } from 'vitest'
import { requestText } from './request'
import type { Config } from './types'

const S = {
  title: 'Request',
  pack: 'Pack',
  running: 'Running gear',
  options: 'Options',
  included: 'included',
  onRequest: 'On request',
  none: 'none',
  link: 'Link',
}
const URL = 'http://localhost/?c=pro.wheels.skirt'
const config = (over: Partial<Config> = {}): Config => ({
  pack: 'pro',
  running: 'wheels',
  options: [],
  ...over,
})

describe('requestText', () => {
  it('names the pack, the running gear and the link', () => {
    const text = requestText(config(), 'en', S, URL)
    expect(text).toContain('Pack: Pro Pack')
    expect(text).toContain('Running gear: Wheels + drawbar')
    expect(text).toContain(URL)
  })

  it('says so when nothing was added', () => {
    expect(requestText(config(), 'en', S, URL)).toContain('Options: none')
  })

  it('marks what the pack already includes rather than charging for it', () => {
    const text = requestText(config({ pack: 'elite' }), 'en', S, URL)
    expect(text).toMatch(/Automatic pop hole \(included\)/)
  })

  it('names the unpriced lines, as the summary does', () => {
    const text = requestText(config({ options: ['skirt'] }), 'en', S, URL)
    expect(text).toContain('On request')
    expect(text).toContain('Predator skirt')
  })

  it('writes German when asked', () => {
    const text = requestText(config(), 'de', S, URL)
    expect(text).toContain('Räder + Deichsel')
  })
})

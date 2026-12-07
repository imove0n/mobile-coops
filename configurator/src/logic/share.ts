/**
 * Putting a configuration in the URL, and getting it back.
 *
 * The whole configuration is three fields, so it is encoded readably rather
 * than compressed: `?c=pro.wheels.skirt-largeDoor`. A salesperson pasting a
 * link into an email can see what it says, and a malformed one degrades to
 * the default instead of throwing.
 */
import { OPTIONS, PACKS, RUNNING } from './catalogue'
import { DEFAULT_CONFIG, type Config, type OptionId, type PackId, type RunningId } from './types'

const KEY = 'huehnermobil.config'

export function encodeConfig(config: Config): string {
  const opts = [...config.options].sort().join('-')
  return [config.pack, config.running, opts].filter(Boolean).join('.')
}

export function decodeConfig(text: string | null | undefined): Config | null {
  if (!text) return null
  const [pack, running, opts = ''] = text.split('.')
  if (!PACKS.some((p) => p.id === pack)) return null
  if (!RUNNING.some((r) => r.id === running)) return null

  const known = new Set(OPTIONS.map((o) => o.id))
  const options = opts
    .split('-')
    .filter(Boolean)
    .filter((o): o is OptionId => known.has(o as OptionId))

  return {
    pack: pack as PackId,
    running: running as RunningId,
    options: [...new Set(options)],
  }
}

export function configFromLocation(): Config | null {
  if (typeof window === 'undefined') return null
  return decodeConfig(new URLSearchParams(window.location.search).get('c'))
}

export function shareUrl(config: Config): string {
  const url = new URL(window.location.href)
  url.searchParams.set('c', encodeConfig(config))
  return url.toString()
}

export function saveLocal(config: Config): void {
  try {
    localStorage.setItem(KEY, encodeConfig(config))
  } catch {
    /* private browsing, or storage full - the config still lives in memory */
  }
}

export function loadLocal(): Config | null {
  try {
    return decodeConfig(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export { DEFAULT_CONFIG }

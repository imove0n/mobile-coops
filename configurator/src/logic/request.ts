/**
 * The text a customer would send, if this were a shop.
 *
 * It is NOT sent. Nothing here reaches a server, a mailbox or a CRM: the
 * function returns a string, the interface shows it, and the customer copies
 * it or opens their own mail client with it already written. The point is to
 * illustrate the journey, not to transact.
 *
 * Everything in it is derived from the configuration and the catalogue, so
 * the request says exactly what the viewer is showing - including, in the
 * same words the summary uses, which lines have no published price.
 */
import { optionById, packById, runningById } from './catalogue'
import { quote } from './pricing'
import { effectiveOptions, isIncluded } from './resolve'
import type { Config, Locale } from './types'

export interface RequestStrings {
  /** "Anfrage" / "Request" */
  title: string
  pack: string
  running: string
  options: string
  included: string
  onRequest: string
  none: string
  link: string
}

export function requestText(
  config: Config,
  locale: Locale,
  strings: RequestStrings,
  url: string,
): string {
  const q = quote(config)
  const lines: string[] = [strings.title, '']

  lines.push(`${strings.pack}: ${packById(config.pack).name[locale]}`)
  lines.push(`${strings.running}: ${runningById(config.running).name[locale]}`)

  const chosen = effectiveOptions(config)
  if (chosen.length === 0) {
    lines.push(`${strings.options}: ${strings.none}`)
  } else {
    lines.push(`${strings.options}:`)
    for (const id of chosen) {
      const opt = optionById(id)
      const mark = isIncluded(id, config.pack) ? ` (${strings.included})` : ''
      lines.push(`  - ${opt.name[locale]}${mark}`)
    }
  }

  if (q.onRequest.length) {
    lines.push('')
    lines.push(`${strings.onRequest}: ${q.onRequest.map((l) => l.name[locale]).join(', ')}`)
  }

  lines.push('')
  lines.push(`${strings.link}: ${url}`)
  return lines.join('\n')
}

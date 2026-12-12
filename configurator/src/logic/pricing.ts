/**
 * What a configuration costs.
 *
 * The honest answer today is "not fully known". Hühnerbaron publishes a pack
 * price and nothing else: every bolt-on, and the wheels, are "auf Anfrage".
 * So a quote carries two things rather than one number - the sum of what IS
 * priced, and the list of what is not - and the UI must show both. Treating
 * an unpriced option as zero would quietly understate the basket, which is
 * the one failure mode that actually costs somebody money.
 */
import { optionById, packById, runningById } from './catalogue'
import { effectiveOptions, isIncluded } from './resolve'
import type { Config, Quote, QuoteLine } from './types'

export function quote(config: Config): Quote {
  const lines: QuoteLine[] = []

  const pack = packById(config.pack)
  lines.push({
    kind: 'pack',
    id: pack.id,
    name: pack.name,
    price: pack.price,
    rrp: pack.rrp,
    included: false,
    confirmed: pack.confirmed,
  })

  const running = runningById(config.running)
  // Skids are standard and free; listing them at 0 is noise, so only the
  // chargeable choice appears.
  if (running.price !== 0) {
    lines.push({
      kind: 'running',
      id: running.id,
      name: running.name,
      price: running.price,
      rrp: null,
      included: false,
      confirmed: running.confirmed,
    })
  }

  for (const id of effectiveOptions(config)) {
    const opt = optionById(id)
    const included = isIncluded(id, config.pack)
    lines.push({
      kind: 'option',
      id,
      name: opt.name,
      price: included ? 0 : opt.price,
      rrp: null,
      included,
      confirmed: opt.confirmed,
    })
  }

  const subtotal = lines.reduce((sum, l) => sum + (l.price ?? 0), 0)
  const onRequest = lines.filter((l) => l.price === null)

  return { lines, subtotal, onRequest, incomplete: onRequest.length > 0 }
}

/**
 * The one number to put on a button, and how to qualify it.
 *
 * A configuration where NOTHING is priced sums to zero, and "ab 0 EUR" reads
 * as free - the worst possible way to show "we have not published a price".
 * So an all-on-request basket says so in words instead of showing a figure.
 */
export function headline(q: Quote): { kind: 'exact' | 'from' | 'request'; value: number } {
  if (q.incomplete && q.subtotal === 0) return { kind: 'request', value: 0 }
  return { kind: q.incomplete ? 'from' : 'exact', value: q.subtotal }
}

/**
 * A plain number in the customer's own notation.
 *
 * German writes 2,4 where English writes 2.4, and the specification table was
 * printing raw template literals - so the DEFAULT language was the one
 * showing foreign decimal points. Caught in the Phase 01 audit as UX-03 and
 * still there at the Phase 10 audit; fixed here.
 */
export function formatNumber(value: number, locale: 'de' | 'en' = 'de'): string {
  return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatEuro(value: number, locale: 'de' | 'en' = 'de'): string {
  return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

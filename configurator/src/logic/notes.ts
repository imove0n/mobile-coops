/**
 * What the customer should be told about this configuration, beyond its price.
 *
 * Three kinds of thing end up here, and all three come from the research
 * rather than from an opinion:
 *
 * 1. Where Hühnerbaron's own pages CONTRADICT each other - the hen capacity
 *    and the headline price. product.json has carried both figures since
 *    Phase 00 with `hensConflict: true`, and until now nothing read them.
 *    The project's rule is to show both and settle neither.
 *
 * 2. Where the manufacturer's data states a dependency the configurator
 *    deliberately does not enforce. `solar` carries `requires: "power"`.
 *    Blocking the combination would change the reachable configuration count,
 *    which is a protected number, so the configurator says so instead.
 *
 * 3. Where our own model is knowingly unconfirmed - the window count and
 *    position per elevation, which the research lists as still unknown.
 *
 * Pure, so it can be tested: state in, notes out.
 */
import { optionById, packById } from './catalogue'
import { effectiveOptions } from './resolve'
import type { Config } from './types'

export type NoteKind = 'conflict' | 'dependency' | 'unconfirmed'

export interface Note {
  id: string
  kind: NoteKind
  /** i18n key. */
  text: string
  /** Placeholders for that key. */
  vars?: Record<string, string | number>
}

export interface Facts {
  hens: { freeRange: number; organic: number }
  hensAlt?: { freeRange: number; organic: number }
  hensConflict?: boolean
  packs: { id: string; price: number | null }[]
}

export function notesFor(config: Config, facts: Facts): Note[] {
  const out: Note[] = []

  // 1. The capacity the manufacturer publishes twice, differently.
  if (facts.hensConflict && facts.hensAlt) {
    out.push({
      id: 'capacity',
      kind: 'conflict',
      text: 'noteCapacity',
      vars: {
        a: `${facts.hens.freeRange} / ${facts.hens.organic}`,
        b: `${facts.hensAlt.freeRange} / ${facts.hensAlt.organic}`,
      },
    })
  }

  // 2. The two published prices for the same coop. Only worth saying when
  //    the pack in question actually has a price to be in conflict with.
  const priced = facts.packs
    .map((p) => p.price)
    .filter((p): p is number => p !== null)
  if (priced.length > 1) {
    // Raw figures: money is formatted where the locale is known.
    out.push({
      id: 'price',
      kind: 'conflict',
      text: 'notePrice',
      vars: { lo: Math.min(...priced), hi: Math.max(...priced) },
    })
  }

  // 3. A dependency the data states and the configurator does not enforce.
  for (const id of effectiveOptions(config)) {
    const opt = optionById(id)
    if (!opt.requires) continue
    if (!packById(config.pack).includes.includes(opt.requires)) {
      out.push({
        id: `requires:${id}`,
        kind: 'dependency',
        text: 'noteRequiresPower',
        vars: { name: id },
      })
    }
  }

  // 4. Our own open question about the model.
  out.push({ id: 'windows', kind: 'unconfirmed', text: 'noteWindows' })

  return out
}

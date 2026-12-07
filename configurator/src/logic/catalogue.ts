/**
 * The product data, typed.
 *
 * product.json is hand-maintained from the captured Huehnerbaron pages and
 * is the one file BioGreen has to correct before this goes live, so it is
 * kept as data rather than spread through the code.
 */
import raw from '../data/product.json'
import type { OptionDef, OptionId, Pack, PackId, Running, RunningId } from './types'

export const PACKS = raw.packs as unknown as Pack[]
export const RUNNING = raw.running as unknown as Running[]
export const OPTIONS = raw.options as unknown as OptionDef[]
export const MODEL = raw.model
export const BASE_FITTINGS = raw.baseFittings
export const PRICES_CAPTURED_ON = raw.pricesCapturedOn

export const packById = (id: PackId): Pack => {
  const p = PACKS.find((x) => x.id === id)
  if (!p) throw new Error(`unknown pack: ${id}`)
  return p
}

export const runningById = (id: RunningId): Running => {
  const r = RUNNING.find((x) => x.id === id)
  if (!r) throw new Error(`unknown running gear: ${id}`)
  return r
}

export const optionById = (id: OptionId): OptionDef => {
  const o = OPTIONS.find((x) => x.id === id)
  if (!o) throw new Error(`unknown option: ${id}`)
  return o
}

/** Options a pack brings with it, so they are shown ticked and not charged. */
export const optionsIncludedIn = (pack: PackId): OptionId[] =>
  OPTIONS.filter((o) => o.includedIn?.includes(pack)).map((o) => o.id)

/**
 * The shapes the configurator is built on.
 *
 * Unlike the ErnteMAXX planner there is no grid and no layout: this is one
 * product with a handful of choices, so a configuration is a small record
 * rather than a list of placed modules. Everything else - which glTF parts
 * are visible, what it costs - is derived from it.
 */

export type PackId = 'starter' | 'pro' | 'elite'
export type RunningId = 'skids' | 'wheels'
export type OptionId = 'skirt' | 'autoPopHole' | 'largeDoor' | 'solar' | 'nestSlider'

export interface Config {
  pack: PackId
  running: RunningId
  /** Only what the customer ticked. What a pack includes is derived. */
  options: readonly OptionId[]
}

export const DEFAULT_CONFIG: Config = {
  pack: 'pro',
  // The brief asked for wheels, and it is what "mobile" means to a buyer -
  // even though skids are what ships as standard.
  running: 'wheels',
  options: [],
}

export interface Localised {
  de: string
  en: string
}

/** Mirrors the i18n store's locale, without importing React state into logic. */
export type Locale = 'de' | 'en'

export interface Pack {
  id: PackId
  name: Localised
  price: number | null
  rrp: number | null
  confirmed: boolean
  includes: string[]
}

export interface Running {
  id: RunningId
  name: Localised
  price: number | null
  confirmed: boolean
  parts: string[]
  lifts?: boolean
}

export interface OptionDef {
  id: OptionId
  name: Localised
  blurb: Localised
  price: number | null
  confirmed: boolean
  parts: string[]
  replaces?: string[]
  /** Whether choosing it changes anything you can see. */
  visible: boolean
  includedIn?: PackId[]
  requires?: string
}

/* ----------------------------------------------------------- pricing -- */

export type LineKind = 'pack' | 'running' | 'option'

export interface QuoteLine {
  kind: LineKind
  id: string
  name: Localised
  /** null means "auf Anfrage" - genuinely unpriced, not zero. */
  price: number | null
  rrp: number | null
  /** Included by the chosen pack, so it is listed but costs nothing extra. */
  included: boolean
  confirmed: boolean
}

export interface Quote {
  lines: QuoteLine[]
  /** The sum of everything that HAS a price. */
  subtotal: number
  /** Lines that are on request, so the total is a floor, not a figure. */
  onRequest: QuoteLine[]
  /** True when something chargeable has no price yet. */
  incomplete: boolean
}

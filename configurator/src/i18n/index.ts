/**
 * German first, English second.
 *
 * Hühnerbaron sells in Germany, so German is the default and English is the
 * fallback for everyone else. Product names (pack names, option names) are
 * NOT here - they live in product.json beside their prices, because a name
 * and the price it is quoted at have to stay together.
 */
import { create } from 'zustand'

export type Locale = 'de' | 'en'

const STRINGS = {
  title: { de: 'Hühnermobil Konfigurator', en: 'Mobile coop configurator' },
  subtitle: { de: 'für bis zu {n} Hühner', en: 'for up to {n} hens' },

  pack: { de: 'Ausstattungspaket', en: 'Equipment pack' },
  running: { de: 'Fahrwerk', en: 'Running gear' },
  options: { de: 'Zubehör', en: 'Options' },
  included: { de: 'im Paket enthalten', en: 'included in the pack' },
  interior: { de: 'Innenausstattung', en: 'interior' },

  summary: { de: 'Zusammenfassung', en: 'Summary' },
  specs: { de: 'Technische Daten', en: 'Specifications' },
  fittings: { de: 'In jedem Paket enthalten', en: 'In every pack' },

  onRequest: { de: 'auf Anfrage', en: 'on request' },
  from: { de: 'ab', en: 'from' },
  subtotal: { de: 'Zwischensumme', en: 'Subtotal' },
  plusOnRequest: {
    de: 'zzgl. {n} Position(en) auf Anfrage',
    en: 'plus {n} item(s) on request',
  },
  priceCaveat: {
    de: 'Preise vom {date}, Angaben ohne Gewähr. Positionen „auf Anfrage“ sind beim Hersteller nicht öffentlich ausgewiesen.',
    en: 'Prices captured {date}, without warranty. Items marked “on request” are not published by the manufacturer.',
  },
  notConfirmed: { de: 'noch zu bestätigen', en: 'to be confirmed' },

  share: { de: 'Link kopieren', en: 'Copy link' },
  copied: { de: 'Kopiert', en: 'Copied' },
  reset: { de: 'Zurücksetzen', en: 'Reset' },
  close: { de: 'Schließen', en: 'Close' },

  viewIso: { de: '3D', en: '3D' },
  viewFront: { de: 'Vorne', en: 'Front' },
  viewSide: { de: 'Seite', en: 'Side' },
  viewTop: { de: 'Oben', en: 'Top' },
  viewInside: { de: 'Innen', en: 'Inside' },

  // What opens, and the control that opens all of it at once. The label
  // keys match parts.openings() in Blender, which is what keeps a hinge
  // added there from arriving here nameless.
  openAll: { de: 'Alles öffnen', en: 'Open all' },
  closeAll: { de: 'Alles schließen', en: 'Close all' },
  openHint: {
    de: 'Tür, Klappen und Nestdeckel lassen sich anklicken',
    en: 'The door, the hatches and the nest lid can be clicked',
  },
  door: { de: 'Tür', en: 'Door' },
  eggHatch: { de: 'Eierklappe', en: 'Egg hatch' },
  popHole: { de: 'Ausstiegsklappe', en: 'Pop hole' },
  nestLid: { de: 'Nestdeckel', en: 'Nest lid' },

  // The fittings, named in the interior view the way the product's own CAD
  // cutaway names them. A coop is a closed box: without the interior view
  // nobody sees these at all, and without labels nobody knows what they are.
  fittingNest: { de: 'Abroll-Familienlegenest', en: 'Roll-away family nest' },
  fittingKotrost: { de: 'Kotrost', en: 'Droppings grid' },
  fittingPerches: { de: 'Sitzstangenleiter', en: 'Perch ladder' },
  fittingFeeder: { de: 'CLUCK-O-MATIC 6', en: 'CLUCK-O-MATIC 6 feeder' },
  fittingWaterTank: { de: '100-l-Tank mit Glockentränke', en: '100 l tank with bell drinker' },
  fittingNestLever: { de: 'Nestaustrieb (Handhebel)', en: 'Nest ejector (hand lever)' },
  fittingNestSlider: { de: 'Nestschieber', en: 'Nest slider' },

  // What just changed, said out loud. Three of the five options change
  // something a customer cannot see from where they are standing.
  optionAdded: { de: '{name} hinzugefügt', en: '{name} added' },
  optionRemoved: { de: '{name} entfernt', en: '{name} removed' },
  packChanged: { de: 'Paket: {name}', en: 'Pack: {name}' },
  runningChanged: { de: 'Fahrwerk: {name}', en: 'Running gear: {name}' },

  // What a pack brings, read off product.json's `includes` tokens rather
  // than written out again here - the names and the prices they are quoted
  // at have to stay together, and they live beside each other in that file.
  packBase: { de: 'Grundausstattung', en: 'Base equipment' },
  packAdds: { de: 'Zusätzlich: {list}', en: 'Adds: {list}' },
  featPower: { de: '230-V-Anschluss + 24-V-Wandler', en: '230 V inlet + 24 V converter' },
  featLight: { de: 'Innenlicht + Außenlicht mit Melder', en: 'Interior + exterior PIR light' },
  standard: { de: 'Standard', en: 'Standard' },
  runSkidsNote: {
    de: 'Versetzbar per Stapler oder Frontlader',
    en: 'Moved by forklift or front loader',
  },
  runWheelsNote: { de: 'Hebt den Stall 17 cm an', en: 'Raises the coop by 17 cm' },
  configuration: { de: 'Konfiguration', en: 'Configuration' },
  showOptions: { de: 'Konfiguration öffnen', en: 'Open configuration' },
  hideOptions: { de: 'Konfiguration schließen', en: 'Close configuration' },

  viewReset: { de: 'Ansicht zurücksetzen', en: 'Reset view' },
  fullscreen: { de: 'Vollbild', en: 'Fullscreen' },
  fullscreenExit: { de: 'Vollbild beenden', en: 'Leave fullscreen' },
  presentation: { de: 'Präsentation', en: 'Presentation' },
  presentationExit: { de: 'Präsentation beenden', en: 'Exit presentation' },
  hotspotOpen: { de: '{name} öffnen', en: 'Open {name}' },
  hotspotClose: { de: '{name} schließen', en: 'Close {name}' },

  hens: { de: 'Hühner (Freiland / Bio)', en: 'Hens (free range / organic)' },
  area: { de: 'Innenfläche', en: 'Inside area' },
  footprint: { de: 'Stellfläche', en: 'Footprint' },
  bodySize: { de: 'Außenmaß Korpus', en: 'Body, outside' },
  clearHeight: { de: 'Lichte Höhe vorne / hinten', en: 'Clear height front / back' },
  weight: { de: 'Gewicht', en: 'Weight' },
  panel: { de: 'Sandwichpaneele', en: 'Sandwich panels' },
  floorSpec: { de: 'Boden', en: 'Floor' },
  loading: { de: 'Modell wird geladen …', en: 'Loading model …' },
} as const

export type StringKey = keyof typeof STRINGS

interface LocaleState {
  locale: Locale
  setLocale: (locale: Locale) => void
}

const initial = (): Locale => {
  if (typeof navigator === 'undefined') return 'de'
  return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'
}

export const useLocaleStore = create<LocaleState>((set) => ({
  locale: initial(),
  setLocale: (locale) => set({ locale }),
}))

export const useLocale = (): Locale => useLocaleStore((s) => s.locale)

/** `t('subtitle', { n: 40 })` - placeholders are `{name}`. */
export function translate(
  locale: Locale,
  key: StringKey,
  vars?: Record<string, string | number>,
): string {
  let text: string = STRINGS[key][locale]
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v))
    }
  }
  return text
}

export function useT() {
  const locale = useLocale()
  return (key: StringKey, vars?: Record<string, string | number>) =>
    translate(locale, key, vars)
}

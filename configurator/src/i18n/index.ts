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
  // The brief's own words for the three ways of looking. "Innen" became
  // "Schnittansicht" because there are now two insides, and this is the one
  // you look into rather than the one you stand in.
  viewInside: { de: 'Schnitt', en: 'Cutaway' },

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

  // ------------------------------------------------- the components --
  // Names and descriptions for scene/components.ts. Every line is sourced:
  // product.json's own blurbs where there is one, otherwise
  // reference/spec-huehnerbaron-40.md. Nothing here is invented, and where
  // the research and the model disagree the text says less - the spec calls
  // the perch ladder three steps and the model has five rungs, so no number.
  compDoor: { de: 'Tür', en: 'Door' },
  compDoorD: {
    de: 'Abschließbare Personaltür mit grünen Hebelgriffen und Fenster.',
    en: 'Lockable personnel door with green lever handles and a window.',
  },
  compDoorLarge: { de: 'Große Tür', en: 'Large door' },
  compDoorLargeD: {
    de: 'Breiteres Türblatt für besseren Zugang beim Ausmisten. Gleiche Angeln wie die Standardtür.',
    en: 'A wider leaf for mucking out. Same hinges as the standard door.',
  },
  compEggHatch: { de: 'Eierklappe', en: 'Egg hatch' },
  compEggHatchD: {
    de: 'Eier von außen entnehmen. Die Klappe ist unten angeschlagen und fällt waagerecht: offen ist sie die Ablage.',
    en: 'Collect eggs from outside. Bottom-hinged and falls to the horizontal: open, it is the tray.',
  },
  compPopHole: { de: 'Ausstiegsklappe', en: 'Pop hole' },
  compPopHoleD: {
    de: 'Handbetrieben, an der Rückwand, oben angeschlagen. Auf jedem Stall vorhanden.',
    en: 'Manual, on the back wall, hinged at the head. Fitted to every coop.',
  },
  compPopHoleAuto: { de: 'Automatische Ausstiegsklappe', en: 'Automatic pop hole' },
  compPopHoleAutoD: {
    de: '24-V-Antrieb an der Deichselwand, zusätzlich zur Handklappe. Die Tür läuft senkrecht in Führungen.',
    en: '24 V drive on the drawbar wall, as well as the manual flap. The door runs vertically in guides.',
  },
  compWindows: { de: 'Schiebefenster', en: 'Sliding windows' },
  compWindowsD: {
    de: 'Schiebefenster mit verschweißtem Schutzgitter. Lüftung erfolgt passiv.',
    en: 'Sliding windows with welded predator mesh. Ventilation is passive.',
  },
  compWheels: { de: 'Räder', en: 'Wheels' },
  compWheelsD: {
    de: 'Zwei Räder außerhalb des Rahmens. Sie heben den Stall 17 cm an, die Kufen bleiben am Rahmen.',
    en: 'Two wheels outboard of the frame. They raise the coop by 17 cm; the skids stay on it.',
  },
  compDrawbar: { de: 'Deichsel', en: 'Drawbar' },
  compDrawbarD: {
    de: 'Klappbare verzinkte Deichsel mit Zugöse. Ausgeklappt reicht sie 1,42 m über den Rahmen hinaus.',
    en: 'Folding galvanised drawbar with a towing eye. Deployed it reaches 1.42 m past the frame.',
  },
  compSkids: { de: 'Kufen', en: 'Skids' },
  compSkidsD: {
    de: 'Verzinkte Kufen mit hochgezogenen Enden, 2,74 m lang. Versetzbar per Stapler oder Frontlader.',
    en: 'Galvanised runners with upturned ends, 2.74 m long. Moved by forklift or front loader.',
  },
  compSkirt: { de: 'Raubtierschutz-Boden', en: 'Predator skirt' },
  compSkirtD: {
    de: 'Verzinkte Bleche entlang des Rahmens, mit schwarzen Flügelmuttern befestigt. Sie schließen den Spalt unter dem Boden.',
    en: 'Galvanised panels along the frame, held by black wing nuts. They close the gap under the floor.',
  },
  compSolar: { de: 'Photovoltaik 24 V', en: '24 V photovoltaics' },
  compSolarD: {
    de: 'PV-Modul auf dem Dach mit Verteilerkasten.',
    en: 'Roof panel with distribution box.',
  },
  compLight: { de: 'Außenleuchte', en: 'Exterior light' },
  compLightD: {
    de: 'Ovalleuchte mit Bewegungsmelder über der Tür. Dazu gehört eine Innenleuchte.',
    en: 'Oval bulkhead lamp with a motion sensor over the door, with an interior light indoors.',
  },
  compPower: { de: '230-V-Einspeisung', en: '230 V inlet' },
  compPowerD: {
    de: 'Blaue CEE-Einspeisung im IP65-Gehäuse mit FI-Schalter und Sicherung, dazu ein 24-V-Wandler.',
    en: 'Blue CEE inlet in an IP65 enclosure with an RCD and a breaker, plus a 24 V converter.',
  },
  compNest: { de: 'Abroll-Familienlegenest', en: 'Roll-away family nest' },
  compNestD: {
    de: 'Die Eier rollen nach hinten zur Eierklappe. Ein grüner PVC-Vorhang verdunkelt das Nest; der Deckel lässt sich zum Reinigen öffnen.',
    en: 'Eggs roll back to the egg hatch. A green PVC curtain darkens the nest, and the lid opens for cleaning.',
  },
  compKotrost: { de: 'Kotrost', en: 'Droppings grid' },
  compKotrostD: {
    de: 'Erhöhter Rost unter den Sitzstangen, 0,30 m über dem Boden. Er steht auf dem Siebdruckboden, ersetzt ihn nicht.',
    en: 'Raised grid under the perches, 0.30 m above the floor. It stands on the ply floor rather than replacing it.',
  },
  compPerches: { de: 'Sitzstangenleiter', en: 'Perch ladder' },
  compPerchesD: {
    de: 'Sitzstangen als Leiter über dem Kotrost, zur niedrigen Rückwand hin ansteigend.',
    en: 'Perches in a ladder over the droppings grid, rising towards the low back wall.',
  },
  compFeeder: { de: 'CLUCK-O-MATIC 6', en: 'CLUCK-O-MATIC 6' },
  compFeederD: {
    de: 'Verzinkter Futterautomat mit sechs Fressöffnungen und Füllstandsanzeige.',
    en: 'Galvanised feeder with six feed openings and a level indicator.',
  },
  compTank: { de: '100-l-Wassertank', en: '100 l water tank' },
  compTankD: {
    de: 'Tank auf Gestell, mit Glockentränke, Schläuchen und Halterungen. Die rote Glocke steht auf dem Boden.',
    en: 'Tank on a stand with the bell drinker, hoses and mounts. The red bell stands on the floor.',
  },
  compNestLever: { de: 'Nestaustrieb', en: 'Nest ejector' },
  compNestLeverD: {
    de: 'Handhebel, der den Nestboden kippt, damit die Hühner nachts nicht im Nest schlafen.',
    en: 'A hand lever that tilts the nest floor so hens cannot roost in it overnight.',
  },
  compNestSlider: { de: 'Nestschieber', en: 'Nest slider' },
  compNestSliderD: {
    de: 'Automatischer Nestaustrieb anstelle des Handhebels.',
    en: 'Automatic nest ejector instead of the hand lever.',
  },

  // What a component costs, or where it comes from.
  availStandard: { de: 'Serienausstattung', en: 'Standard equipment' },
  availIncluded: { de: 'Im {pack} enthalten', en: 'Included in the {pack}' },
  availOption: { de: 'Zubehör', en: 'Accessory' },
  availRunning: { de: 'Fahrwerk', en: 'Running gear' },
  componentClose: { de: 'Schließen', en: 'Dismiss' },
  // The action on ONE component, as against "Alles öffnen" for every leaf.
  componentOpenOne: { de: 'Öffnen', en: 'Open' },
  componentCloseOne: { de: 'Zuklappen', en: 'Close' },
  componentHint: {
    de: 'Punkte am Stall antippen, um Bauteile zu erkunden',
    en: 'Tap a marker on the coop to explore a component',
  },

  // Where the manufacturer contradicts itself, or states a dependency this
  // configurator deliberately does not enforce. See logic/notes.ts.
  notesTitle: { de: 'Hinweise', en: 'Notes' },

  // The review, and the simulated request. Nothing here sends anything.
  continueEditing: { de: 'Weiter konfigurieren', en: 'Continue configuring' },
  reviewLink: { de: 'Konfigurationslink', en: 'Configuration link' },
  quoteTitle: { de: 'Angebot anfragen', en: 'Request a quotation' },
  quoteDemoTag: { de: 'Demonstration', en: 'Demonstration' },
  quoteNothingSent: {
    de: 'Dies ist eine Demonstration des künftigen Ablaufs. Es wird nichts gesendet, nichts gespeichert und keine Bestellung ausgelöst.',
    en: 'This demonstrates the future journey. Nothing is sent, nothing is stored, and no order is placed.',
  },
  quoteCopy: { de: 'Anfragetext kopieren', en: 'Copy request text' },
  quoteMail: { de: 'In E-Mail-Programm öffnen', en: 'Open in mail program' },
  quoteSubject: { de: 'Anfrage Hühnermobil Q0040', en: 'Enquiry: Hühnermobil Q0040' },
  reqTitle: { de: 'Anfrage Hühnermobil Q0040', en: 'Enquiry: Hühnermobil Q0040' },
  reqPack: { de: 'Ausstattungspaket', en: 'Equipment pack' },
  reqRunning: { de: 'Fahrwerk', en: 'Running gear' },
  reqOptions: { de: 'Zubehör', en: 'Options' },
  reqIncluded: { de: 'im Paket enthalten', en: 'included in the pack' },
  reqOnRequest: { de: 'Auf Anfrage', en: 'On request' },
  reqNone: { de: 'keines', en: 'none' },
  reqLink: { de: 'Konfiguration', en: 'Configuration' },

  // The presenter's panel.
  presenter: { de: 'Präsentationssteuerung', en: 'Presenter controls' },
  presenterOpen: { de: 'Präsentationssteuerung öffnen', en: 'Open presenter controls' },
  presets: { de: 'Voreinstellungen', en: 'Presets' },
  presetBaseline: { de: 'Serienstand (Kufen)', en: 'Baseline (skids)' },
  presetWheels: { de: 'Mit Rädern', en: 'On wheels' },
  presetEquipped: { de: 'Vollausstattung', en: 'Fully equipped' },
  presetInterior: { de: 'Innenansicht', en: 'Interior' },
  demoReset: { de: 'Demo zurücksetzen', en: 'Reset demo' },
  demoExterior: { de: 'Außen', en: 'Exterior' },
  demoInterior: { de: 'Innen', en: 'Interior' },
  demoAnimate: { de: 'Mechanik zeigen', en: 'Show mechanics' },
  demoReview: { de: 'Übersicht', en: 'Review' },
  noteCapacity: {
    de: 'Der Hersteller nennt zwei Angaben zur Besatzdichte: {a} und {b} (Freiland / Bio). Beide stehen auf seinen eigenen Seiten; wir wählen keine aus.',
    en: 'The manufacturer publishes two stocking figures: {a} and {b} (free range / organic). Both appear on their own pages; we do not pick one.',
  },
  notePrice: {
    de: 'Zum Preis nennt der Hersteller {lo} auf der Kollektionsseite und {hi} auf der Produktseite.',
    en: 'On price the manufacturer states {lo} on the collection page and {hi} on the product page.',
  },
  noteRequiresPower: {
    de: '{name} setzt den 230-V-Anschluss voraus, den dieses Paket nicht enthält. Die Auswahl bleibt möglich — bitte beim Hersteller bestätigen.',
    en: '{name} needs the 230 V inlet, which this pack does not include. The choice stays available — please confirm with the manufacturer.',
  },
  noteWindows: {
    de: 'Fensteranzahl und -position je Seite sind nicht bestätigt und im Modell angenommen.',
    en: 'Window count and position per elevation are unconfirmed and assumed in the model.',
  },
  hensAlsoAlt: { de: 'auch {b}', en: 'also {b}' },
  resetDone: { de: 'Konfiguration zurückgesetzt', en: 'Configuration reset' },
  shareContains: { de: 'Dieser Link enthält: {code}', en: 'This link contains: {code}' },

  interiorExit: { de: 'Außenansicht', en: 'Exterior view' },
  interiorTitle: { de: 'Innenausstattung', en: 'Interior equipment' },
  explode: { de: 'Explosionsansicht', en: 'Exploded view' },
  explodeNote: {
    de: 'Nur zur Veranschaulichung — der Stall wird so nicht geliefert.',
    en: 'Illustrative only — the coop is not supplied like this.',
  },

  viewReset: { de: 'Ansicht zurücksetzen', en: 'Reset view' },
  fullscreen: { de: 'Vollbild', en: 'Fullscreen' },
  fullscreenExit: { de: 'Vollbild beenden', en: 'Leave fullscreen' },
  presentation: { de: 'Präsentation', en: 'Presentation' },
  // The words are the brief's own. "Bauteile" is the trade word a German
  // customer meets on a parts list, and it is what the markers point at.
  // The three ways of looking, in the brief's own words.
  modeExterior: { de: 'Außenansicht', en: 'Exterior' },
  modeCutaway: { de: 'Schnittansicht', en: 'Cutaway' },
  modeWalk: { de: 'Innenrundgang', en: 'Step inside' },
  walkResetView: { de: 'Blick zurücksetzen', en: 'Reset view' },
  walkEnter: { de: 'Innenrundgang', en: 'Step inside' },
  walkExit: { de: 'Innenrundgang verlassen', en: 'Exit interior' },
  walkTitle: { de: 'Innenrundgang', en: 'Interior tour' },
  walkHint: {
    de: 'Ziehen, um sich umzusehen.',
    en: 'Drag to look around.',
  },
  walkWhere: {
    de: 'Augenhöhe {eye} m über dem Boden · {head} m lichte Höhe',
    en: 'Eye {eye} m above the floor · {head} m of headroom',
  },
  walkLook: { de: 'Hinsehen', en: 'Look at' },
  lookNest: { de: 'Nest', en: 'Nest' },
  lookPerches: { de: 'Sitzstangen', en: 'Perches' },
  lookFeed: { de: 'Futter', en: 'Feeder' },
  lookWater: { de: 'Wasser', en: 'Water' },
  walkNoLamp: {
    de: 'Ohne Innenleuchte — im Pro-Paket enthalten.',
    en: 'No interior lamp — included from the Pro Pack.',
  },
  hotspotsShow: { de: 'Bauteile anzeigen', en: 'Show components' },
  hotspotsHide: { de: 'Bauteile ausblenden', en: 'Hide components' },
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

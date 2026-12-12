# PHASE 09 — configuration review and presentation mode

**2026-12-13.** A review that sits beside the coop instead of over it, a
clearly-labelled simulated quotation, four validated presets, a presenter's
panel, and a three-minute script. No sales integration of any kind.

Added: `logic/presets.ts` + tests, `logic/request.ts` + tests, `ui/Presenter.tsx`,
`DEMO_SCRIPT.md`, `qa/shot_presentation.mjs`. Changed: `ui/Summary.tsx`,
`ui/ViewButtons.tsx`, `App.tsx`, `store/useConfigStore.ts`, `i18n`.

---

## 1. The review

On a desktop it is now a panel **beside** the coop rather than a modal over
it — the point of a review is to look at what you configured while you read
what it costs. On a phone it stays a sheet.

It carries the product name, the pack, the running gear, the accessories,
what the pack includes, the honest subtotal, the named on-request lines, the
specification with **both** published hen figures, the standard fittings, the
notes from Phase 08, the capture date, and now the **configuration link** in
full with its own copy button. "Weiter konfigurieren" closes it and nothing is
lost, because closing a dialog was never going to lose anything — the
configuration lives in the store and in the URL.

## 2. The simulated quotation

Labelled **Demonstration**, and the first line says it plainly in both
languages: *"This demonstrates the future journey. Nothing is sent, nothing is
stored, and no order is placed."*

`logic/request.ts` builds the text a request would carry — pack, running gear,
options with the pack-included ones marked, the unpriced lines named, and the
link — derived entirely from the configuration. The customer can copy it, or
open it in their own mail program.

**The mail draft has no recipient.** `mailto:?subject=…&body=…` opens an empty
To field, because this project does not know where such a request would go and
must not invent an address. No field asks for a name, an address or anything
else: nothing is collected because nothing is sent.

## 3. Presets, validated rather than asserted

Four, in `logic/presets.ts`: baseline (Starter on skids), on wheels (Pro),
fully equipped (Elite + skirt + large door + nest slider), and an interior
starting state.

**16 tests** check each one uses real catalogue ids, never ticks an option its
pack already includes, survives the share encoding, and resolves to a legal
part set — exactly one of the driven door and its blanking panel, the manual
flap present, every surround with its leaf. A preset is a real configuration or
it does not ship.

The "fully equipped" preset names only the three options Elite does **not**
cover. Listing the driven pop hole and the photovoltaics there would have been
wrong: a pack-included option is not the customer's to tick.

## 4. The presenter's panel

Discreet — a small monitor icon in the view bar, and a panel only when asked
for. Presets, exterior, interior, show mechanics, review, reset demo. Every
button calls the same store actions a customer's clicks would, so a preset
lands on a configuration reachable the ordinary way, carrying the ordinary
share link.

## 5. A bug this phase created and fixed

**Reset demo closed the presenter's own panel.** An earlier patch had inserted
`presenterOpen: false` into the store's `reset()` rather than into its initial
state, so resetting mid-demonstration put the controls away. Caught by the
validation run, fixed, and the reset now deliberately leaves the panel open
while still putting the coop back together.

## 6. The showroom environment — deliberately not built

The brief offers an optional outdoor environment "if approved and essential
functionality is complete". The blueprint approved it as **BH-R02, blocked
until BE-R01**, and BE-R01 — the predator skirt reaching 60 mm below ground on
skids, found in Phase 00 — is **still open**. A believable outdoor ground is
precisely what would expose it, in 48 configurations.

So it is not built, and that is the recorded reason. The neutral studio view
remains, as the brief requires either way.

## 7. Validation — `qa/presentation/`

`qa/shot_presentation.mjs`: **21 checks, 0 failures, 0 console errors.**

Each preset asserted against the resulting **share URL**; the interior preset
proved to open inside; demo reset returning the default; the review's link
matching the address bar; the review total agreeing with the price rail; the
review leaving the coop visible (`x > 700` on a 1440 canvas); the quotation
present, disclaimed in both languages, naming the pack, carrying the link, and
its mail draft having no recipient; editing resuming with the configuration
intact.

**76 tests** (48 baseline + 7 notes + 16 presets + 5 request). 192
configurations. All seven harnesses clean.

## 8. Known, and left

- The presenter panel sits above the viewer controls and can crowd a short
  window; it is meant for a laptop or a stand.
- `DEMO_SCRIPT.md` assumes the dev server. A Vercel preview (BG-R08) would
  make it one link instead, and still needs its own approval because the URL
  is public.

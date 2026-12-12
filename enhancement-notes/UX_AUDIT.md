# UX AUDIT — the existing customer experience

**Phase 01 · 2026-12-13.** Everything below was seen in the running application,
driven through Chrome at three viewports. Evidence is a screenshot path in
`qa/baseline/`; the shot set is reproducible with
`node qa/shot_experience.mjs baseline` against the dev server.

Two classes, kept separate on purpose:
**DEFECT** — something is wrong or misleading today.
**OPPORTUNITY** — nothing is broken; it could be much better.

---

## 1. What already works, and should survive the enhancement

- **It opens straight onto the product.** No splash, no start screen, no cookie
  wall. The coop is on screen and configurable in one frame.
- **The configuration round-trips.** `?c=pro.wheels.skirt` was opened cold on a
  phone and a tablet and resolved correctly, with the option ticked.
  (`28-phone-default-de.png`, `31-tablet-default-de.png`)
- **Language switching is complete.** Every string moves, including option
  blurbs and the price caveat. German is the default for a German market.
- **The honest-pricing machinery is excellent and must not be softened.** The
  all-priced basket shows an exact figure (`23-…-all-priced.png`); the
  all-unpriced one says "auf Anfrage" rather than "ab 0 €"
  (`24-summary-elite-all-on-request.png`); every unconfirmed line is marked
  "(noch zu bestätigen)"; the on-request lines are named, not just counted.
- **Four things open and shut again**, and the pair integrity holds through
  every swap (`09-open.png` → `12-closed-again.png`).
- **The interior view is the single most valuable feature in the app.** It is
  the only way anybody sees the nest, the grid, the perches, the feeder and the
  tank — which is most of what is being bought.
- **No console errors and no 404s** in any state exercised, at any viewport.

---

## 2. DEFECTS

### UX-01 — On a slow connection the app looks finished and empty
**Evidence:** `20-loading-throttled.png` (glTF + wasm held back 3 s).
The loading message is tied to the **manifest JSON**, which arrives in
milliseconds. The **kit** is 123 KB plus a 192 KB Draco decoder and arrives much
later on a real connection. In between, the customer gets the full interface —
price button, options, "Alles öffnen", view presets — over an **empty green
field**. Nothing says a model is coming. It reads as a broken page, and it is the
first thing a first-time visitor sees.
*Fix is small: tie the indicator to the kit, not the manifest, and give the
canvas something to hold.*

### UX-02 — The phone experience does not show the product
**Evidence:** `28-phone-default-de.png` (390 × 844).
The camera framing is identical at every viewport, so on a portrait phone the
coop is **cropped on all four sides** — you see a close-up of the door wall and
cannot tell what the product is. Add the two-row top bar (~110 px), the bottom
sheet (45 dvh) and the floating open/view controls at `bottom-[47dvh]`, and the
product occupies roughly a third of the screen, badly framed. Everything *works*;
nothing *reads*. For a product sold in the field, this is the most serious
finding in the audit.

### UX-03 — German number formatting is wrong in the specification table
**Evidence:** `22-summary-de.png`.
"Außenmaß Korpus **2.4 × 2.3 × 2.4 m**", "Stellfläche **2.74 × 2.73 m**",
"Lichte Höhe **2.1 / 1.72 m**" — English decimal points in the German view.
Only `formatEuro` and the one `toLocaleString` call are localised; the rest are
raw template literals in `ui/Summary.tsx`. Small, cheap, and visible to exactly
the audience the product is sold to.

### UX-04 — The "Oben" preset frames the coop as a diamond
**Evidence:** `26-top-view.png`.
`EYE.top = [0.01, 9.0, 0.01]` looks straight down, and with the default up-vector
the roll is arbitrary: the coop lands at roughly 45° to the frame, the drawbar
runs off one corner, and most of the canvas is empty grass. The preset reads as a
bug rather than a view.

### UX-05 — Hover highlighting is nearly invisible on the parts that need it
**Evidence:** `25-hover-skirt-highlight.png`.
The emissive amber at 0.22 reads on dark green but washes the galvanised skirt to
a pale beige that looks like a different, *wrong* material rather than a
highlight. Two of the five options (`skirt`, `solar`) are galvanised-or-dark
parts where the cue is weakest. The nest slider has `visible: false` and
highlights nothing at all unless the interior view is already open.

### UX-06 — Nothing connects an option to the part it changes
Ticking an option changes the model silently, with no camera move, no transition
and no confirmation. On the three options that change something small
(`autoPopHole`, `nestSlider`, and `skirt` from most angles) a customer can tick
the box and see **no difference at all** — the driven pop hole is on the far
wall, the slider is inside a closed box. The configurator's central promise,
"see what you are ordering", silently fails for 3 of 5 options.

### UX-07 — The recorded capacity conflict never reaches the customer
**Evidence:** `22-summary-de.png` row "Hühner (Freiland / Bio) **40 / 26**".
`product.json` carries `hensAlt` 45/33 and `hensConflict: true`, and
**nothing in the application reads either field** (verified by grep). The data
preserves the conflict honestly; the interface quietly picks one side. Given how
carefully the pricing is hedged, this is an inconsistency in the product's own
standard of honesty.
*Also: `Summary.tsx` computes `hens` with a `locale === 'de' ? … : …` whose two
branches are identical — dead code, same symptom.*

### UX-08 — The summary dialog on a phone starts under the top bar
**Evidence:** `30-phone-summary.png`.
The sheet opens to 92 dvh from the bottom and overlaps the header, which stays
visible above it; the price caveat at the foot is below the fold with no
affordance saying so.

---

## 3. OPPORTUNITIES

| ID | Area | What is thin today |
| --- | --- | --- |
| UX-09 | **Visual realism** | Flat PBR everywhere, no texture, no wear, no variation. See `MATERIAL_REFERENCE.md` |
| UX-10 | **Lighting** | One sun, one fill, one hemisphere, 0.35 env. Honest and legible, but lit like a CAD viewport, not a product shot |
| UX-11 | **Ground and context** | A 60 m flat olive plane and fog. The coop floats in an abstraction; the photographs always put it on pasture or farmyard paving |
| UX-12 | **Camera framing** | Presets cut instantly; no easing, no framing per viewport, no reaction to what was just changed |
| UX-13 | **Interface hierarchy** | Three equally-weighted sections in one white rail. The pack choice (the 7 500 € decision) looks exactly like the nest slider |
| UX-14 | **Interaction clarity** | One caption chip carries the whole "this is interactive" message. Nothing marks a clickable part in 3D |
| UX-15 | **Interior understanding** | The ghosting works, but the fittings are unlabelled; the CAD cutaway the product sells itself with names them |
| UX-16 | **Commercial presentation** | A plain green button and a plain dialog. No comparison between the packs, no "what you get", no route to an enquiry — which, with everything auf Anfrage, is the only real call to action available |
| UX-17 | **Share** | The link copies silently to clipboard with a 1.6 s "Kopiert"; nothing can be previewed, and the URL carries no title or image for a paste into WhatsApp or email |
| UX-18 | **Accessibility** | `aria-pressed` and `aria-modal` are used, but there is no focus trap in the dialog, no keyboard route to open a hatch, no reduced-motion handling, and the amber-on-white "auf Anfrage" is borderline for contrast |

---

## 4. Not a defect — recorded so it is not "fixed" by mistake

- **Prices mostly absent.** Correct behaviour, not a gap. See `AGENTS.md`.
- **Skids shown as "0 €" nowhere.** `pricing.ts` deliberately omits a free line.
- **`nestSlider` marked `visible: false`.** It genuinely only shows inside.
- **The flap is on every coop; the driven door is extra.** Two pop holes is
  correct and is tested.

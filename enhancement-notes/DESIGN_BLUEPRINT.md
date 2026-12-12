# DESIGN BLUEPRINT — the premium Q0040 experience

**Phase 02 · 2026-12-13.** Blueprint only. Nothing here is implemented, and
nothing may be until this document is approved. Phase 01 is approved; its
research (`PRODUCT_UNDERSTANDING.md`, `UX_AUDIT.md`, `MATERIAL_REFERENCE.md`,
`ENHANCEMENT_OPPORTUNITIES.md`) is the input.

---

## 1. What we are making

> An interactive virtual showroom for one serious piece of farm equipment —
> accurate enough for a farmer, composed enough for a brochure, and honest
> about what it costs.

Three registers, held together:

| Register | What we take from it | What we refuse |
| --- | --- | --- |
| **Premium automotive configurator** | The interaction quality: the product is always on screen, always lit, and reacts the instant a choice is made. Camera moves instead of cutting. One decision at a time, with weight | Showroom turntables that spin for their own sake; fake "finance from €x/month"; configurators that hide the price |
| **Industrial equipment product page** | Accuracy: real dimensions, real fittings, named components, nothing implied that is not built | CAD-viewer chrome — axis gizmos, wireframe toggles, part trees |
| **Clean agricultural brand** | Calm. White ground, generous space, photographic daylight, plain German | Lifestyle stock photography, hero video, sunset grass |

The failure modes to steer between, stated so they can be judged: **a CAD
utility** (what it leans toward today) and **a generic SaaS dashboard** (what a
careless "premium" redesign would produce).

---

## 2. Brand references — observed, not invented

Every value below was read out of the **captured** Hühnerbaron page
(`reference/product-page.html`) or sampled from the reference photographs. No
brand guideline was invented, and no new palette was designed.

### 2.1 From the shop's own theme

| Token | Value | Where it came from |
| --- | --- | --- |
| Primary accent | **`#ED1B24`** | `"primaryAccent":"#ED1B24"` in the theme config; also the chat-launcher and sale-tag colour |
| Primary text / solid button | **`#282A2C`** | `"text_color":"#282A2C"`, `--button-layout-solid-button-background-color:#282a2c` |
| Secondary text | **`#363D43`** | `"primaryText":"#363D43"` |
| Surface | **`#FFFFFF`** | `"background_color":"#FFFFFF"` |
| Error | **`#BE1414`** | `--candyrack-ppp-error-message-color` |
| Typeface | **Montserrat** | `font-family: Montserrat, sans-serif` |

Ignored on purpose: `#001A72`, `#003399`, `#EB001B`, `#FFE234`, `#8E35FF` — these
are payment-card and third-party widget colours in the captured markup, not
brand.

### 2.2 Sampled from the product photographs

Photographic samples under the photograph's own light — **reference points, not
material albedos**. They tell us what the product looks like; they are not values
to paste into a shader.

| | Sample | Note |
| --- | --- | --- |
| Body panel, lit, real photo | `#444942` | `35-…-versetzbar.jpg`. Dark, desaturated olive |
| Body panel, shaded | `#2B2D2A` | Same photo, lower wall |
| Body panel, hero render | `#64816B` | `26-…-hauptbild.jpg` — **colour-boosted**, not the real thing |
| Galvanised sheet | `#B4BFC3` | `12-Q-Raubtierschutz-Boden.jpg` |
| Roof fascia, sky-lit | `#CCD5DE` | Reflecting overcast sky |
| White lining, in shade | `#9B9D9C` | `17-Q40-grosse-Tuer.jpg` |
| Sky | `#CDC5C8` mean | Flat German overcast |

**Conclusion for the renderer:** the model's albedos are right and stay as they
are. The gap between render and photograph is **lighting**, not colour. See
`3D_ENHANCEMENT_PLAN.md` §3.

### 2.3 The one brand decision to make

The configurator currently uses Tailwind **emerald-700** as its accent. The brand
is **red `#ED1B24` on charcoal `#282A2C`**. Proposal, for approval:

- **Charcoal `#282A2C`** becomes the interface's structural colour — selected
  cards, the primary action, headings.
- **Red `#ED1B24`** is used **sparingly**, as the brand does: the logo lockup,
  the active-selection marker, the review action. Never for warnings.
- **Amber stays** for "auf Anfrage" — it is a state, not a brand colour, and it
  must not be confused with the brand red or with an error.
- Emerald is retired from the interface, but **the product stays green**: the
  coop is the only green thing on screen, which is exactly how a showroom works.

*If BioGreen has a brand sheet that says otherwise, it supersedes this section.*

---

## 3. The customer journey

Ten steps, each mapped to what already exists. **No configuration rule changes.**

| # | Step | What the customer does | What the system does | Carried by |
| --- | --- | --- | --- | --- |
| 1 | **Discover** | Arrives, sees the coop in daylight, already configured to the sensible default | Kit loads behind a composed holding state; camera settles into the hero three-quarter | `DEFAULT_CONFIG` (Pro + wheels), E-06 loading, E-02 lighting |
| 2 | **Explore the exterior** | Drags to orbit; uses the view presets | Camera eases; framing fits the canvas at any viewport | E-03, E-10 |
| 3 | **Choose a pack** | Compares Starter / Pro / Elite | Cards show what each pack *adds*, not just its price; the coop updates | `setPack` (unchanged, including the carry-over rule) |
| 4 | **Choose running gear** | Skids or wheels + drawbar | The coop rises 0.17 m onto its wheels, the drawbar folds out, the camera re-frames for the longer object | `resolveParts` + `manifest.lift` (unchanged) |
| 5 | **Add equipment** | Ticks options | **The camera shows the part that just changed**, and a line says what changed | E-05 — the single biggest fix to the product's promise |
| 6 | **See it update** | — | Immediate, animated, never a reload | unchanged |
| 7 | **Explore what opens** | Clicks the door, hatch, flap, nest lid | Hotspots mark what is interactive before it is clicked; leaves swing on the *same* hinge data | E-19 hotspots; `manifest.openings` untouched |
| 8 | **Inspect the interior** | Switches to "Innen" | Roof off, walls to glass, **fittings named** as the product's own CAD cutaway names them | E-07, `cutaway()` unchanged |
| 9 | **Review** | Opens the summary | Everything chosen, honestly priced, with the specification and the recorded conflicts | `quote()` / `headline()` unchanged; E-04, E-12 |
| 10 | **Share or request** | Copies a link, or prepares an enquiry | The link is the existing `?c=` format. The enquiry is a **simulated** quotation request — a readable summary and a `mailto:` draft. Nothing is submitted anywhere | E-11, `share.ts` format frozen |

---

## 4. Principles that settle arguments later

1. **The product is the interface.** The 3D viewer is never smaller than the
   panel, never behind a modal on desktop, and never replaced by a photograph.
2. **Every choice must be visible.** If ticking an option changes nothing the
   customer can see, the configurator has lied. Where a change is hidden (the
   driven pop hole on the far wall, the nest slider inside the box), the camera
   goes and shows it.
3. **Honesty is a feature, presented as one.** "auf Anfrage" is not an apology.
   The summary says what is published, what is not, what is unconfirmed, and
   when it was captured. That is the most trustworthy thing on the page.
4. **Nothing invented.** No price, no dimension, no RAL number, no capacity.
   Where the manufacturer contradicts itself, we show both.
5. **Offline-capable.** No CDN HDRI, no webfont that blocks first paint, no
   external request to render the product. It has to work in a barn on a laptop.
6. **German first.** Every string in both languages; German is the default and
   gets the formatting right, including decimal commas.
7. **Demo, not shop.** No cart, no checkout, no backend, no Shopify, no real
   submission. The review action prepares a request; the customer sends it.

---

## 5. Scope

### Essential — the blueprint covers all of these
Premium materials (E-01) · premium lighting (E-02) · improved customer-facing
interface (E-04) · camera transitions (E-03, E-10) · component hotspots (E-19) ·
interior exploration (E-07) · configuration review (E-04) · share experience
(E-11, E-17) · presentation mode (E-20) · regression validation (Phase 08) ·
Vercel preview (E-21).

Carried with them, because they are cheap and already found: E-06 loading,
E-13 German formatting, E-14 top preset, E-15 phone sheet, E-05 option feedback,
E-12 capacity conflict, E-18 research annotation.

### Optional — only after the essential set is complete and approved
Exploded view (E-22) · outdoor showroom environment (E-23) · further
presentation effects. Each is presentation-only and must not touch geometry.

### Excluded — not designed, not built
Additional coop models · Q0120 and Q0200 geometry · CluckMobil · Shopify · real
quotation submission · real checkout · production backend.

---

## 6. How this will be judged

| | Measure | Where |
| --- | --- | --- |
| Visual | `qa/baseline/` against `qa/enhanced/`, same states, same viewports | Phase 08 |
| Correctness | 48 tests still green, plus new ones | `npm test` |
| Geometry | 192 configurations, 0 unexpected intersections | `audit_configs.mjs` + `blender/audit.py` |
| Compatibility | Pre-existing `?c=` links resolve identically | `share.test.ts` + a manual check |
| Honesty | Pricing rules provably unchanged | `pricing.test.ts` |
| Performance | Cold load on a throttled connection; frame rate on a mid-range laptop | measured, both before and after |
| Reach | Phone, tablet, desktop all show the product legibly | `qa/enhanced/28-31` |

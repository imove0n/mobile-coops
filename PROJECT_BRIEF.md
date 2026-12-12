# PROJECT BRIEF — Premium 3D experience for the Hühnermobil Q0040

## The product

Hühnerbaron Hühnermobil Q0040: a mobile chicken coop for up to 40 hens — an
insulated sandwich-panel box on a hot-dip galvanised steel frame, sold by
Hühnerbaron and configured here for BioGreen.

Repository: `https://github.com/imove0n/mobile-coops`

## Where the project stands

A working configurator already exists and was verified in full on 2026-12-13
(see `BASELINE_REPORT.md`): 31 Blender-modelled parts exported as a 123 KB glTF
kit, 192 reachable configurations, four mechanical animations, an interior
cutaway view, German and English, shareable configuration URLs, 48 passing
tests, a Playwright screenshot harness and a BVH geometry collision audit that
currently reports zero unexpected intersections.

The engineering is sound. What it does not yet have is **presence**: it looks
like a correct technical model rather than a premium product experience.

## The objective

Transform the existing configurator into a visually premium, immersive and
intuitive **customer-facing** product experience, while preserving every piece
of the engineering foundation that makes it trustworthy.

Specifically, the enhancement should make a prospective buyer:

1. **want** to look at the coop — materials, light and composition that read as
   a photographed product rather than a CAD viewport;
2. **understand** it without being told — what opens, what is inside, what each
   option changes, discovered by looking rather than by reading;
3. **trust** it — the honest pricing, the researched dimensions and the recorded
   source conflicts stay visible and intact, presented well rather than hidden.

## What success looks like

- Side-by-side baseline and enhanced screenshots of the same configurations,
  where the enhanced one reads as a product shot.
- Every one of the 192 configurations still resolves, still passes the geometry
  audit, and still prices honestly.
- 48 existing tests still pass, plus whatever new ones the enhancement earns.
- No regression in load time or frame rate on a mid-range laptop; measured, not
  assumed.

## Explicitly out of scope

Shopify integration, a production backend, real checkout or payments, changes to
the live Hühnerbaron or BioGreen websites, invented prices, and any change to
researched dimensions made for aesthetic reasons. This is a **standalone premium
enhancement demonstration**.

## Open commercial questions (owner: BioGreen, not engineering)

1. Hen capacity: product page says 40 free range / 26 organic; collection page
   says 45 / 33. Both are recorded in `product.json`; neither is chosen.
2. Price: product page 7.999 €, collection page ab 7.499 €.
3. Almost every option and the wheels are "auf Anfrage" and carry
   `confirmed: false`. They stay unpriced until BioGreen supplies figures.

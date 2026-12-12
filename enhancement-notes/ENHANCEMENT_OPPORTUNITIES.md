# ENHANCEMENT OPPORTUNITIES — ranked

**Phase 01 · 2026-12-13.** Every item traces to a finding in `UX_AUDIT.md` or
`../BASELINE_REPORT.md`. Nothing here is implemented; this is the menu to choose
from.

**Scales.** Customer value: how much a prospective buyer gains.
Visual impact: how much the thing *looks* different.
Effort: XS ≤ 1 h · S ≤ half a day · M ≈ a day · L ≈ several days.
Regression risk: against the protected contracts in `../AGENTS.md`.

---

## 1. The ranked table

| ID | Enhancement | From | Customer value | Visual impact | Effort | Regression risk |
| --- | --- | --- | --- | --- | --- | --- |
| **E-01** | **Material realism, app-side**: per-part roughness/metalness/env-intensity, procedural normal detail on panel and galvanising, real glass and translucency on windows, tank and the inlet's clear lid | UX-09 | **High** | **High** | M | **Low** — materials are already cloned per part in `useKit.ts`; no Blender rebuild, no kit bytes, no manifest change, no audit re-run |
| **E-02** | **Lighting and grade**: key/fill/rim built for a dark olive body, explicit tone mapping and colour space, a richer code-generated environment, softer contact shadow | UX-10 | **High** | **High** | M | **Low** — `Scene.tsx` only. Must stay offline-capable |
| **E-03** | **Responsive camera framing**: fit the coop to the actual canvas, per viewport and per view, instead of one fixed eye position | UX-02, UX-12 | **High** | **High** | M | Low — `Scene.tsx`/`CameraRig`. No geometry, no state |
| **E-04** | **Interface hierarchy and commercial presentation**: give the pack decision the weight of a 7 500 € choice, make the options read as upgrades, and give the honest price a presentation worthy of it | UX-13, UX-16 | **High** | **High** | M–L | **Medium** — touches every UI file. The pricing *logic* and its tests must not move; the `data-testid` hooks the harness drives must survive |
| **E-05** | **Show the customer what they just changed**: a short camera move to the part an option adds, a clearer highlight, and a one-line confirmation of what changed | UX-05, UX-06 | **High** | Medium | M | Low — reads `OPTIONS[].parts`, which already exists |
| **E-06** | **Loading experience**: tie the indicator to the kit rather than the manifest; hold the canvas with something while it lands | UX-01 | **High** | Medium | **S** | **Low** |
| **E-07** | **Name the interior**: labels on nest, grid, perches, feeder, tank, drinker in the "Innen" view, as the product's own CAD cutaway does | UX-15 | **High** | Medium | M | Low — additive; labels come from i18n, parts from the manifest |
| **E-08** | **Ground and context**: a believable surface for the coop to stand on, with horizon and depth | UX-11 | Medium | **High** | M | **Medium** — *blocked by E-09*: a reflective or soft ground exposes B-01 |
| **E-09** | **Fix B-01**: the predator skirt hangs 60 mm below ground on skids, in 48 configurations | B-01 | Low today | Low today | M | **Medium** — the only item that changes geometry: `parts.py` → re-export the kit → re-run the audit → new manifest. Must be a deliberate, evidenced change |
| **E-10** | **Camera motion**: ease between presets instead of cutting; honour `prefers-reduced-motion` | UX-12 | Medium | Medium | S | Low |
| **E-11** | **Enquiry route**: with everything *auf Anfrage*, the only honest call to action is "send this configuration". A copyable, readable summary plus a `mailto:` draft — **no backend, no cart, no checkout** | UX-16, UX-17 | **High** | Low | M | Low — must not look like a purchase |
| **E-12** | **Surface the capacity conflict**: show 40/26 *and* 45/33 with a note that the manufacturer publishes both | UX-07 | Medium (trust) | Low | S | Low — needs a wording decision; `hensAlt`/`hensConflict` already exist and are unread |
| **E-13** | **German number formatting** in the specification table | UX-03 | Medium | Low | **XS** | **Very low** |
| **E-14** | **Fix the "Oben" preset roll** so the coop sits square in frame | UX-04 | Low | Medium | **XS** | Very low |
| **E-15** | **Phone summary sheet**: proper sheet behaviour, scroll affordance, no overlap with the header | UX-08 | Medium | Low | S | Low |
| **E-16** | **Payload**: code-split the 1,229 kB bundle; stop publishing the 954 kB Draco **encoder**, which is never loaded | B-02, B-03 | Medium | None | S–M | Low — `vite.config.ts` and `public/`; verify the decoder still resolves |
| **E-17** | **Accessibility**: focus trap in the dialog, keyboard route to the openings, reduced motion, contrast on "auf Anfrage" | UX-18 | Medium | Low | M | Low |
| **E-18** | **Annotate the research drift**: note in `spec-huehnerbaron-40.md` that the large door and egg-hatch figures were superseded in `parts.py`, with the reason | §4 of `PRODUCT_UNDERSTANDING.md` | Low | None | XS | None — documentation only |

---

## 2. Recommended order

Grouped so that each block is independently approvable, demonstrable, and
regression-checked before the next begins.

**Block A — one afternoon, visible immediately, almost no risk**
E-13, E-14, E-06, E-15, E-18.
*Four real defects and a documentation fix. Nothing architectural.*

**Block B — the premium look**
E-01, then E-02, then E-03.
*This is where "CAD viewport" becomes "product shot". All three are confined to
`Scene.tsx`, `Coop.tsx` and `useKit.ts`; none touches geometry, pricing, share
URLs or i18n. Re-shoot `qa/enhanced/` after each.*

**Block C — the product explains itself**
E-05, E-07, E-10.
*The interior view and the option feedback are what make a configurator worth
more than a photograph.*

**Block D — the commercial surface**
E-04, E-11, E-12.
*The riskiest block for the protected contracts, so it goes after the look is
settled and with the pricing tests watched closely.*

**Block E — ground and geometry**
E-09 (the skirt), then E-08 (the ground).
*In that order. The ground change is what makes the skirt defect visible, so the
geometry has to be right first. This is the only block that rebuilds the kit and
must re-run the Blender audit.*

**Block F — housekeeping**
E-16, E-17.

---

## 3. What is deliberately NOT proposed

- Any change to a researched dimension for aesthetic reasons.
- Any new hinge, or any movement of an existing one, without photographic
  evidence — the manifest is the single source and `parts.openings()` owns it.
- Shopify, a backend, a cart, or anything that looks like checkout.
- Resolving the hen-capacity or price conflicts. E-12 *shows* the conflict; it
  does not settle it.
- Inventing an accessory price, or turning a `null` into a 0.
- Committing any of the 797 reference photographs.
- Textures big enough to undo the 123 KB kit without an explicit payload budget
  agreed first.

---

## 4. Addendum — enhancements added in Phase 02

From the owner's Essential/Optional scope. Same scales as §1.

| ID | Enhancement | From | Customer value | Visual impact | Effort | Regression risk |
| --- | --- | --- | --- | --- | --- | --- |
| **E-19** | **Component hotspots**: markers on the four things that open, built from `manifest.openings`, rendered as real buttons with i18n labels | Owner; UX-14 | **High** | Medium | M | Low — reads existing manifest data, adds no geometry |
| **E-20** | **Presentation mode**: interface fades, slow orbit, components named as the camera passes. For a stand or a screen share | Owner | Medium | **High** | M | Low — a way of looking, applied after `resolveParts` |
| **E-21** | **Vercel preview deployment** of the enhanced build | Owner | Medium | — | S | **Needs explicit approval**: a preview URL is public to anyone holding the link. Nothing about the build is secret, but it is an outward-facing publication of BioGreen's work-in-progress, so the owner decides |
| **E-22** | *(Optional)* **Exploded view**: presentation-only per-part offsets driven 0 → 1 | Owner | Medium | **High** | M | Low — a transform per part, never persisted, never in the URL |
| **E-23** | *(Optional)* **Outdoor showroom environment**: pasture and sky instead of the flat plane | Owner; UX-11 | Medium | **High** | M–L | **Medium** — *blocked by E-09*, which must land first |

E-19 absorbs part of E-05's intent (making interaction discoverable); E-05
remains separate because it is about *option feedback*, not about what opens.

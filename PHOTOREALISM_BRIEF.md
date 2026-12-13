# PHOTOREALISM BRIEF — Hühnermobil Q0040

**Objective.** Make the **interactive 3D coop** resemble Hühnerbaron's own
product photography. Not a render of it — the live model, in the browser, at
every configuration.

**Live:** https://mobile-koops.vercel.app · **Product:**
https://www.huehnerbaron.de/products/mobiler-huhnerstall-2-4-x-2-3-m-fur-bis-zu-40-huhner

---

## The standard

A customer who has seen the product page should recognise the same machine,
lit the same way. The bar is premium automotive configurators and professional
e-commerce product rendering: clean, bright, accurate, and obviously the real
object rather than a diagram of it.

## What this is not

- Not a rebuild. The configurator works: 192 configurations, six animations,
  bilingual, 76 tests, an audited geometry pipeline.
- **Not a swap to pre-rendered images.** The deliverable stays interactive.
- Not a redesign of the interface, the pricing or the configuration rules.

## The governing finding from Phase 00

Looking at the live screenshots and the manufacturer's photographs side by
side, the biggest single gap is **not the model — it is the scene**.

Hühnerbaron photograph the coop **studio-lit on white**. We light it as
overcast daylight on grass. The same dark olive panel that reads as a crisp
green product in their hero shot reads as near-black on our shaded walls, and
our roof reads as a flat black slab from every angle.

That makes the first wave of work **category A** — lighting, exposure, material
response — which touches no geometry, no manifest and no protected contract.

After that, in order of value: **spangle and surface texture** (category B,
needs UV layers), then **the placeholder fittings** — door lever and lock,
mesh wire, tyre tread, wing nuts, feeder openings (category C).

## Permanent restrictions

Carried from `AGENTS.md`, and extended for this work:

- No rebuild; no stack change; no interface redesign.
- No change to pricing or configuration rules; no Shopify.
- **No invented dimensions or manufacturing details.** Every change cites a
  photograph or the spec.
- **No change to verified hinge positions**, travel limits or component
  identifiers.
- The geometry manifest contract, the share URLs and DE/EN all stay intact.
- No third-party reference image is ever committed.
- No merge to `main` without approval.
- **Static renders never replace the interactive model.** Rendered images are
  evidence and card art only.

## Two source conflicts that are NOT ours to settle

1. **The water tank.** The official CAD cutaway shows a blue box on the raised
   platform; the product photograph shows a white translucent tank strapped to
   a wall bracket near the ceiling. The model follows the CAD. **BioGreen must
   say which is current** — see `COMPONENT_REFERENCE_MATRIX.md` PR-024.
2. The hen capacity and the headline price, already surfaced in the
   configurator and unchanged by this work.

## Working method

Every requirement is judged by **looking at a render**, never by reading the
code that produced it. A requirement is complete when a baseline shot and an
enhanced shot of the same state sit side by side and the difference is the one
that was intended.

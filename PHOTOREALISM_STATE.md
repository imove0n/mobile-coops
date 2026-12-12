# PHOTOREALISM STATE

**Updated:** 2026-12-13 (end of photorealism Phase 00)

| | |
| --- | --- |
| Baseline commit | `097c8f6` (end of the Phase 10 audit) |
| Working branch | `photorealism/product-accuracy` |
| `main` | untouched at `47c374b` |
| Live build audited | https://mobile-koops.vercel.app — serving `index-CsC10BAd.js`, the current code |
| Current phase | **Photorealism Phase 00 — audit and reference analysis** |
| Phase status | Complete; **no model changed** |
| Approval status | **Nothing approved.** Waves 1–3 are proposals |

## Done in this phase

- Branch created from a clean tree; baseline recorded.
- **Blender MCP is still not available to this session** — only Meshy is
  connected. Headless Blender 5.3 remains the pipeline, which is reproducible
  and has run every build, export, audit and render so far.
- 20 states captured from the **live deployment** at 1600×1000 @ dpr 2, with
  0 console errors: all six elevations, roof, running gear, every opening,
  interior, and the mechanics open and closed.
- Pixels inspected, not source: the three-quarter, wheels, egg-hatch and
  interior shots were read in detail against the manufacturer's photographs.
- `COMPONENT_REFERENCE_MATRIX.md`: **32 requirements**, each with a reference,
  the model's current state, the missing detail, a proposal, a category and a
  confidence.

## The headline finding

The model is more accurate than it looks. **The scene is what makes it read as
CG**: Hühnerbaron photograph the coop studio-lit on white, and we light it as
overcast daylight on grass, so the same verified green reads near-black on
shaded walls and the roof reads as a flat slab.

Ten of the thirty-two requirements are therefore lighting and material
response — no geometry, no manifest, no protected contract.

## Two things the model gets wrong on the evidence

1. **The interior lamp exists.** `21-q40--wasser.jpg` plainly shows an IP65
   fluorescent batten on the ceiling. Phase 07 recorded it as unmodelled and
   declined to invent one; now there is a photograph, so it can be modelled
   (PR-022).
2. **The water tank is contested.** The official CAD cutaway shows a blue box
   on the raised platform — which is what the model follows. The product
   photograph shows a white translucent tank strapped to a wall bracket near
   the ceiling. **Two manufacturer sources disagree**, so nothing changes until
   BioGreen says which is current (PR-024).

## Blockers

1. **UV layers** for any texture work — mesh data, so approval, and it collides
   with the payload budget (kit 274,620 B of a 400 KB allowance).
2. **PR-024**, above.
3. **Blender MCP**, if you want me working in your open session rather than
   headless.

## Next action

Owner reviews `qa/photorealism/baseline/` beside the product page, then
approves or redirects **Wave 1** — the lighting and material work, which is
where the resemblance is won and which risks nothing.

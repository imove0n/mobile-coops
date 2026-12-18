# Reference evidence — what is CONFIRMED and what is ASSUMED

Phase 00. The manufacturer photograph is the primary source of visual truth.
Third-party reference photography is **cited, never committed** (AGENTS.md).

## The three screenshots in the brief

**They did not arrive.** The message carrying the brief had no image
attachments. What this phase had:

| | in the brief | available here |
|---|---|---|
| IMAGE 01 | current nest open, Step Inside | **not attached** — captured fresh instead, `qa/mechanical/06-lids-open.png` |
| IMAGE 02 | manufacturer photo, nest open | **yes**, shown earlier in the session |
| IMAGE 03 | current cutaway artifacts | **not attached** — captured fresh, `qa/mechanical/02-cutaway.png`, `dpr-2.png`, `angle-top.png` |

**This matters more than a missing file usually would.** `main` is at
`a245874`. Neither `c4d3127` (the nest cheeks) nor `463cb2b` (the lid
rework) is on it. A screenshot of https://mobile-koops.vercel.app/ is
therefore a picture of the state **before both**. Several of the brief's
seven issues describe things that were changed earlier today.

Everything below was measured against `463cb2b`, not against the brief's
images.

## CONFIRMED by photograph

| Observation | Source |
|---|---|
| The lid is ONE galvanised slab, not two leaves | open-nest photograph |
| It is hinged along its **wall** edge and swings up and over | open-nest photograph; the closed shot shows a fixed strip and a hinge line along the back |
| The red shutters are fixed to the lid's **free edge** and hang down the far side when it is up | open-nest photograph |
| The lid is grey sheet, the cheeks brown board | both photographs |
| The nest floor is a **green mesh grid** in a metal frame | open-nest photograph |
| A side lever operates the *Nestaustrieb* | both photographs; spec names it |

## ASSUMED — not established, do not build on these

- **Whether the lever and the lid are mechanically coupled.** The spec says
  the *Nestaustrieb* lever "tilts the nest floor". The lid is a separate
  thing. One photograph shows a hand on the lever while the lid is open; it
  does not show that one drives the other. **Not modelled as coupled.**
- **How far the lid actually opens.** The photograph shows roughly 120°.
  This model allows 36.1° before `lid_grip` reaches the ceiling, measured.
  Whether the real coop has more headroom, or the nest sits lower, is
  **G-011** and unresolved.
- **How the green grid is mounted** in the carcass.
- **Whether `nestSlider` changes the mechanism.** Not shown in any
  photograph held here.

## Known contradiction, already recorded

`reference/spec-huehnerbaron-40.md:72` — "Nest roof half-opens inside for
cleaning" — is the only entry in that Fittings list with **no German
original recorded beside it**. It was read as "splits in half" and carried
four decisions. Superseded by photograph; see D-118 and G-022.

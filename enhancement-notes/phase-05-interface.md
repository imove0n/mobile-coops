# PHASE 05 — premium customer-facing interface

**2026-12-13.** The interface rebuilt around cards, with the configuration
engine untouched. React, Vite, Zustand, Tailwind and R3F all stay; no
dependency was added.

Files added: `ui/Card.tsx`, `ui/Header.tsx`, `ui/PriceRail.tsx`,
`blender/render_cards.py`, `qa/shot_interface.mjs`, `public/cards/*.webp`.
Rewritten: `ui/OptionsPanel.tsx`, `index.css`, the layout in `App.tsx`.
Removed: `ui/TopBar.tsx`. Restyled: `OpenControls`, `ViewButtons`.

---

## 1. Card imagery is ours

Every card carries a picture, and every picture is an **original render** from
`blender/render_cards.py` — the three packs, both running gears, all five
accessories. Hühnerbaron's photographs are their copyright and are not shipped;
rendering our own also means a card always shows the geometry the viewer is
about to draw, including the new bevels.

Ten WebP files, **118 KB for the set**, lazy-loaded, so none of it is on the
critical path.

## 2. The layout

**Header** — product name, capacity and area, language, share, reset. A machine
that costs €7,500 should say what it is at the top of the page; before this it
was a 14 px line in a floating translucent bar (UX-13).

**Panel** — three numbered decisions in the order they are made, the pack
first at full weight. One component, rendered **once**, positioned by
breakpoint: the right rail from `md`, a bottom sheet below it. A second copy
behind a media query would put every control, and every test hook, in the DOM
twice.

**Price rail** — the floor, the count of unpriced lines, and the way into the
summary, always visible. `quote()` and `headline()` are untouched: this is
presentation of the honest-pricing machinery that was already the best thing in
the app and was hiding in a corner button.

**Phone** — the sheet is **collapsed on arrival**, so the product owns the
screen, with the price and the review action still showing. Its handle is a
real `<button>` with `aria-expanded`, not a bare drag target. Opening it
re-frames the camera, because the sheet's state is in the store where the
camera can read it.

## 3. Design language

Charcoal `#282A2C` on white carries the interface; brand red `#ED1B24` appears
in exactly one place, the selected marker; amber is reserved for "auf Anfrage"
and never confused with either. All three values are quoted from Hühnerbaron's
own captured theme (`DESIGN_BLUEPRINT.md` §2.1).

Gone, per the blueprint: **glassmorphism** — `bg-white/95 backdrop-blur` is
removed everywhere, including the floating viewer controls, which had kept it
until this phase. No gradients in the interface, no decorative elements, square
corners or a 2 px radius rather than pills.

`prefers-reduced-motion` now cuts every transition in the app, not just the
camera's.

## 4. Three bugs worth recording

**The phone sheet hid the harnesses' readiness hook.** `options-panel` has been
"the app is ready" since Phase 00, and wrapping the scroller in `hidden md:block`
made it invisible whenever the sheet was collapsed — so every harness that waits
for it hung. The hook moved to the outer panel, which is on screen at every
viewport; the scroller is `options-list`.

**A card-shaped button over a checkbox makes the checkbox unclickable.**
`shoot_configurator.mjs` has driven `[data-value="skirt"] input` since Phase 00.
The first implementation put a `<button>` card on top and a visually-hidden
checkbox behind it: Playwright reported the input as visible and enabled, and
every click was intercepted. The accessory control is now a real checkbox lying
**over** the card and filling it, with the card as its visual label — one
control, native semantics, and the old hook still works.

**The app was right and my test was wrong.** The validation run reported
`autoPopHole` and `solar` as broken. They were not: the pack loop ends on Pro
*having passed through Elite*, and `setPack` deliberately carries the options a
pack was giving away across as explicit extras, so a customer stepping down
does not silently lose kit they can see ticked. The test had assumed a clean
slate. It now starts the accessory loop from a known configuration — and the
first instinct, "the app is broken", is recorded because it was wrong.

## 5. Validation — `qa/interface/`

`qa/shot_interface.mjs`, **17 checks, 0 failures**. Every selection is asserted
twice: the card must read as selected, **and the share URL must carry it** —
the second half is what proves the cards drive the one configuration engine
rather than a second one of their own.

- `i01` default · `i02-*` all three packs · `i03-*` both running gears
- `i04-*` every accessory on **and off again**
- `i05` Elite: the included accessories read as included and are not togglable
- `i06`–`i08` summary, German, German summary · `i09` interior
- `m1`–`m5` phone: collapsed, open, option, summary, interior

**0 console errors, 0 404s.** The three older harnesses — `shoot_configurator`,
`shot_experience`, `shot_viewer` — all still pass unchanged.

## 6. Performance

| | Phase 04 | Phase 05 |
| --- | --- | --- |
| iso @ 6× throttle, desktop | 184.4 | 179.5 |
| interior @ 6× throttle, desktop | 86.5 | 83.4 |
| interior @ 6× throttle, phone | 88.0 | 90.5 |
| Draw calls / frame | 247 / 216 | **247 / 216** |
| JS bundle | 1,231 kB | 1,246 kB (+1.2%) |
| Card images | — | 118 KB, lazy |

Within noise. The interface is DOM; it adds no draw calls.

## 7. Protected systems

Configuration state, compatibility rules, share-URL semantics and pricing logic:
**untouched**. No second configuration engine — every card calls the same
`setPack` / `setRunning` / `toggleOption`. 48 tests pass; 192 configurations
enumerate; German and English both complete, with every new string added in
both in the same commit.

## 8. Known, and left

- **German truncation is fixed** (names wrap to two lines) but long compounds
  still make the cards taller than the English ones. Acceptable; German is the
  default and must not be the language that loses words.
- The **review action** opens the existing summary. The *enquiry* route —
  a prepared request, no backend — is BD-R02 and not in this phase.
- The **capacity conflict** (40/26 vs 45/33) is still not surfaced: BD-R03.

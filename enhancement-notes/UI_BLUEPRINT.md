# UI BLUEPRINT — layout, components, states

**Phase 02 · 2026-12-13.** Design only. Wireframes are deliberately plain: they
fix *structure, hierarchy and behaviour*, not pixels.

Tokens come from `DESIGN_BLUEPRINT.md` §2 — charcoal `#282A2C`, brand red
`#ED1B24` used sparingly, white surface, amber reserved for "auf Anfrage",
Montserrat (self-hosted, with a system fallback stack so first paint never waits
on a font).

---

## 1. Desktop — 1440 × 900 and up

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  HÜHNERMOBIL Q0040                                      [DE|EN]  [Teilen ⧉]  │ 64px
│  Mobilstall für bis zu 40 Hühner · 4,79 m²                 [ Konfiguration ▸]│ header
├───────────────────────────────────────────────┬──────────────────────────────┤
│                                               │  AUSSTATTUNGSPAKET      1/3  │
│                                               │ ┌──────────────────────────┐ │
│                 ╭─────────────╮               │ │ STARTER       7.499 €    │ │
│              ╭──┤   the coop  ├──╮            │ │ Grundausstattung         │ │
│              │  ╰─────────────╯  │            │ ├──────────────────────────┤ │
│              ╰───────────────────╯            │ │▌PRO      8.999€ 7.999 €  │ │ selected:
│                      ◉ ◉                      │ │ + Strom · Licht · PIR    │ │ charcoal
│                 hotspots on                   │ ├──────────────────────────┤ │ rule +
│                 what opens                    │ │ ELITE     auf Anfrage    │ │ tint
│                                               │ │ + Klappe 24V · PV        │ │
│                                               │ └──────────────────────────┘ │
│                                               │  FAHRWERK               2/3  │
│                                               │ ┌───────────┬────────────┐   │
│                                               │ │  Kufen    │▌Räder +    │   │
│   ╭─────────────────────────────────────╮     │ │  Standard │ Deichsel   │   │
│   │ 3D   Vorne  Seite  Oben  ▣ Innen    │     │ └───────────┴────────────┘   │
│   ╰─────────────────────────────────────╯     │  ZUBEHÖR                3/3  │
│   ╭─────────────────────────────────────╮     │ ┌──────────────────────────┐ │
│   │  ⟳ Alles öffnen   ·   ⤢ Präsentation│     │ │☑ Raubtierschutz-Boden    │ │
│   ╰─────────────────────────────────────╯     │ │  auf Anfrage         [i] │ │
│                                               │ └──────────────────────────┘ │
│  « Eierklappe — Eier von außen entnehmen »    │  …                           │
├───────────────────────────────────────────────┴──────────────────────────────┤
│  Zwischensumme  ab 7.999 €   zzgl. 2 Positionen auf Anfrage   [ Übersicht ▸ ]│ 72px
└──────────────────────────────────────────────────────────────────────────────┘
      ^ viewer: ~68% width, full height            ^ panel: 380px, scrolls
```

**Changes from today**

1. **A real header.** Product name, what it is, capacity — the things a page
   about a 7 500 € machine states up front. Today the title is a 14 px line in a
   floating bar.
2. **A price rail at the foot**, always visible, always honest: the floor, the
   count of unpriced lines, and the way into the review. Today the only price is
   a small green button in the corner.
3. **The panel becomes three numbered decisions** rather than three equal lists.
   The pack decision is the big one and looks like it.
4. **Pack cards say what the pack adds**, read from `pack.includes` — no new
   data, no invented copy.
5. **Hotspots in the viewer** mark what opens, before anything is clicked.
6. **A presentation toggle** sits with the view controls (see §6).

## 2. Tablet — 834 × 1112

Same structure; the panel drops to 320 px and the viewer keeps the rest. Below
1024 px the panel becomes a **sheet** (§3) so the product is never squeezed
below half the screen.

## 3. Phone — 390 × 844

Fixes **UX-02**, the worst finding of Phase 01.

```
┌───────────────────────────┐   ┌───────────────────────────┐
│ ☰ HÜHNERMOBIL Q0040  DE/EN│   │ ☰ HÜHNERMOBIL Q0040  DE/EN│  44px, one row
├───────────────────────────┤   ├───────────────────────────┤
│                           │   │                           │
│                           │   │        (coop, framed      │
│      the coop, FRAMED     │   │         to the gap)       │
│      to the free area     │   │                           │
│                           │   ├───────────────────────────┤
│         ◉      ◉          │   │ ▁▁▁▁▁  (drag handle)      │
│                           │   │ AUSSTATTUNGSPAKET         │
│                           │   │ ┌───────────────────────┐ │
│   ╭─────────────────╮     │   │ │▌PRO    8.999€ 7.999 € │ │
│   │ 3D  ▣Innen  ⋯   │     │   │ └───────────────────────┘ │
│   ╰─────────────────╯     │   │ │ STARTER      7.499 €  │ │
├───────────────────────────┤   │ │ ELITE     auf Anfrage │ │
│ ▁▁▁▁▁  Pro · Räder        │   │ FAHRWERK                  │
│ ab 7.999 €    [Übersicht] │   │ …                         │
└───────────────────────────┘   └───────────────────────────┘
   collapsed (default)              expanded by drag or tap
```

- The sheet has **two heights**: collapsed (~96 px, showing the current
  configuration and the price) and expanded (~72 dvh). It is **collapsed by
  default**, so the product owns the screen on arrival.
- **The camera frames the coop to whatever area is free**, recomputed when the
  sheet moves — this is the fix, not a smaller model.
- View presets reduce to `3D` / `Innen` plus an overflow; the open/presentation
  controls move into the overflow.
- The summary is a full-height sheet with its own header and a close affordance,
  not a dialog that starts under the top bar (**UX-08**).

## 4. Components

| Component | Behaviour | Notes |
| --- | --- | --- |
| **Header** | Product name, subtitle, capacity, language, share | Capacity shows the conflict marker (§5) |
| **Viewer** | Orbit, zoom (clamped as today), presets, hotspots, caption | Never smaller than 60% of the width on desktop |
| **Pack card** | Name · price or "auf Anfrage" · what it adds · selected state | Selected = charcoal left rule + tint, **not** colour alone (contrast) |
| **Running-gear card** | Two cards, with the consequence stated: "Kufen — versetzbar per Stapler", "Räder + Deichsel — hebt den Stall 17 cm an" | Both facts are from the research |
| **Accessory card** | Checkbox · name · price state · one-line blurb · `[i]` · "im Paket enthalten" when the pack covers it | Disabled-because-included keeps today's guard |
| **Contextual description** | `[i]` opens a panel: the blurb, which part it adds, where it is on the coop, and whether it is visible from outside | Content from `product.json` + `parts`; nothing invented |
| **Camera controls** | 5 presets, eased; the active one is marked | `data-value` names unchanged |
| **Interior mode** | A **mode**, not a preset — it changes what is shown, so it gets its own marked control | Still applied after `resolveParts`; never touches the order |
| **Hotspots** | Small markers on the four things that open; hover names them, click opens | Built from `manifest.openings` — see `3D_ENHANCEMENT_PLAN.md` §7 |
| **Price rail** | Floor price, count of unpriced lines, review action | Reads `quote()`/`headline()` unchanged |
| **Summary** | Lines, honest total, specification, standard fittings, caveat, the two conflicts, share, enquiry | Keeps every element of today's dialog |
| **Share** | Copy link, plus a readable "what this link contains" preview | `?c=` format frozen |
| **Review / enquiry** | A prepared request: the configuration in words, the link, and a `mailto:` draft. Labelled plainly as a demonstration | No submission, no backend |

## 5. Honest pricing — exact display rules

These are the existing rules made visible, not new behaviour.

| Case | Shown |
| --- | --- |
| Everything priced | `7.499 €` — no qualifier |
| Some lines unpriced | `ab 7.999 €` + `zzgl. 2 Positionen auf Anfrage: Elite Pack, Räder + Deichsel` |
| Nothing priced | `auf Anfrage` — **never** a figure, never `0 €` |
| Line included by the pack | `im Paket enthalten`, `—` in the price column |
| Line unconfirmed | `(noch zu bestätigen)` beside the name |
| Capacity | `40 / 26` **and** `45 / 33`, with: *"Der Hersteller nennt beide Angaben."* |
| Price conflict | Both `7.999 €` and `ab 7.499 €` recorded in the summary's note |
| Footer | Capture date and the "ohne Gewähr" caveat, as today |

## 6. Presentation mode (E-20)

One control, beside the view presets. It hides the interface and leaves the
product: panel and header fade out, the coop keeps a slow orbit, and the caption
names each component as the camera passes it. Escape or a click returns.
For a tablet at a trade stand, or a screen share.

**It is a way of looking.** Like the interior view, it is applied after
`resolveParts` and changes nothing that was ordered.

## 7. Motion

| | Duration | Easing |
| --- | --- | --- |
| Camera preset change | 600 ms | `easeInOutCubic` |
| Camera move to a changed part | 700 ms, then a 300 ms hold | same |
| Leaf open/close | unchanged — the existing per-frame approach | unchanged |
| Panel/sheet | 240 ms | standard |
| Hotspot fade | 160 ms | linear |

`prefers-reduced-motion: reduce` turns every camera move into a cut and stops the
presentation orbit. Leaves still open, because that is information, not decoration.

## 8. Accessibility

Focus trap and restore in the summary · visible focus rings on charcoal and on
white · every control reachable by keyboard, including a keyboard route to open
each leaf · `aria-pressed` kept on presets and cards · the amber "auf Anfrage"
re-checked against WCAG AA on white, and darkened if it fails · hotspots are
real buttons with names, not canvas-only hit areas.

## 9. Frozen interface hooks

The screenshot harness drives these. **Any redesign keeps every one of them, on
an element that does the same thing.** Breaking one breaks the regression set.

```
scene · options-panel · pack-choice[data-value=starter|pro|elite]
running-choice[data-value=skids|wheels] · option-list[data-value=<optionId>] input
view-presets[data-value=iso|front|side|top|inside] · open-all · open-caption
open-summary · summary · summary-close · subtotal · on-request-note
locale[data-value=de|en] · share · reset
```

New hooks may be added (`hotspot`, `presentation`, `enquiry`, `pack-includes`).
None may be removed or renamed.

## 10. Internationalisation

German is the default and the design language. Every new string is added to
`i18n/index.ts` in both languages in the same commit; no key is ever removed.
German formatting goes through `Intl` — decimal commas in dimensions
(**UX-03**), `m²`, and `€` after the number with a non-breaking space.

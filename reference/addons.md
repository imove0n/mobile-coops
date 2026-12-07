# Add-ons for the mobile coop — what the shop actually sells

Captured 2026-12-07 from 21 Hühnerbaron pages (`urls.txt` → `grab_pages.mjs`).
Product slugs are in `catalogue.json`; images under `reference/<slug>/images/`.

Sorted by the only question that matters for a 3D configurator: **does it
change what the coop looks like?**

---

## A. Bolt-ons to the coop itself — these change the model

Each of these is photographed on its own on the Q40 page, so each is a real
orderable option, not marketing copy.

| Option | Image | What it does to the geometry |
| --- | --- | --- |
| **Deichsel** (drawbar) | `13-Q40-Deichsel.jpg` | Folding galvanised A-frame with a towing eye. Stows flat against a side wall; folded out it adds **1.42 m**. Built — `build(drawbar=True)` |
| **Raubtierschutz-Boden** (predator skirt) | `12-Q-Raubtierschutz-Boden.jpg` | Galvanised sheet bolted along the base with black wing nuts, hanging to ground. Closes the gap under the floor. Built — `build(predator_skirt=True)` |
| **Automatische Ausstiegsklappe** | `10/11-Q40-automatische-tuer` | 24 V motor replaces the manual pop hole. Adds a drive box above the hatch. Elite pack includes it |
| **Nestschieber** | `23-Q40-Nestschieber2.jpg` | Automatic version of the manual nest ejector. Interior only |
| **Große Tür** | `17-Q40-grosse-Tuer.jpg` | A wider door leaf — changes the front elevation |
| **Eierklappe** | `07-Q40-Eierklappe.jpg` | Egg hatch, outside access to the roll-away nest. Modelled as standard |
| **Fenster** variants | `15/16-Q-Fenster` | Sliding window + welded mesh guard. Count and position per side not confirmed |
| **Wheels** | — | **On request.** Standard is skids, lifted by forklift or front loader. The 120 and 200 get hydraulic wheels from the Pro pack up |
| **PV / 24 V solar** | Elite pack | Panel on the roof + distribution box. Changes the roof silhouette |

Pack ladder (Starter → Pro → Elite) adds: 230 V inlet + 24 V converter,
interior light, exterior motion light, then the automatic pop hole and PV.
The exterior light and the blue CEE inlet are modelled.

---

## B. Interior fittings — inside the box, from the accessory collections

Standard in every pack: roll-away family nest, manual nest ejector,
CLUCK-O-MATIC 6 feeder, 100 l tank + bell drinker, 3-step perch ladder.

Sold separately, so they are upgrade/replacement SKUs:

- **Legenester / Nestmatten** — `nestmatte-fuer-legenester`,
  `ruckseite-fur-4er-legenest-zum-aufhangen`, `nesteier-aus-kunststoff`
- **Sitzstangen** — `pyramidenformige-klappbare-sitzstangen` (folding, 2 sizes)
- **Futterautomaten** — `futterautomat-mit-fusspedal` (30 kg),
  `futterautomat-zum-aufhangen` (37 kg), `huehner-futterautomat-fia` (3 sizes),
  `huehnerfutterautomat-caruso`
- **Tränken** — `automatische-gefluegeltraenke-fridolin`, `huehnertraenke-fia`,
  `huhnertranke-mia`, `top-fill-tranke` (11 / 18 / 26 l)
- **Kunststoff-Rost HYGIESTEP** — plastic slatted floor on feet. Note: the Q40
  has a solid 18 mm floor; slats are standard only on the 120 and 200

**Ventilation:** the `ventilatoren` collection (TKZ / TKZM / MF50, the TKZA 140
louvre) is **barn kit, not coop kit** — 2 000 to 49 000 m³/h, far beyond a
4.79 m² mobile. The Q40 is passive: gravity through vent grilles and the
sliding windows. Don't put a fan on this model.

---

## C. Stands beside the coop — a site scene, not the coop

- `huhnerauslauf-abdeckung-90g-m-abdeckplane` — run cover, transparent
- `winter-planen` — winter tarps (Chickentraktor line)
- `glasfaser-silo-auf-radern` — feed silo on wheels
- `mobile-handwaschstation-aquaport` — hand wash station
- Hygieneschleuse, Sandbad, `gefahrstofflager` outbuilding
- `stallheizung-solar-solairsave` — solar stall heater

---

## D. Consumables — no geometry

Supplements and treatments: `hennengold-traenkezusatz`, `krauter-trinkwasserzusatz`,
`milbosana` (mite), `oregano-thymian-mischung`, `vitamin-adec`,
`finecto-protect` spray.

---

## Caveat on the collection pages

Shopify renders those grids with JavaScript, so the captured HTML holds only
the products that were in the DOM when the page settled — typically 1–4 per
collection. `catalogue.json` is therefore a **floor, not a census**. The Q40
product page itself was captured complete (65 images), so section A is solid;
sections B–D are indicative.

# PHASE 08 — configuration experience and commercial accuracy

**2026-12-13.** Three things the data has known since Phase 00 and the
interface never said, plus clearer feedback. The configuration engine, the
pricing logic and the share format are untouched.

Added: `logic/notes.ts`, `logic/notes.test.ts`, `qa/shot_configuration.mjs`.
Changed: `ui/Summary.tsx`, `ui/Header.tsx`, `App.tsx`, `i18n`.

---

## 1. What the data knew and the interface did not say

**The capacity conflict.** `product.json` has carried `hens` 40/26,
`hensAlt` 45/33 and `hensConflict: true` since Phase 00, and **nothing in the
application read them** — so the interface quietly picked a side on a figure
the manufacturer publishes two ways. The specification row now shows *both*,
and a note says the manufacturer states both and that we do not choose.

**The price conflict.** 7.499 € on the collection page, 7.999 € on the product
page. Recorded in `_source` notes, never shown. Now a note, with both figures
formatted in the customer's locale.

**A dependency nobody enforced.** `solar` carries `requires: "power"` in
`product.json` and in the `OptionDef` type — and **no code read it**. A
customer could put photovoltaics on a Starter pack that has no 230 V inlet.

Blocking it would have changed the reachable configuration count, which is a
protected number, so the configurator **says so instead**: *"24 V photovoltaics
needs the 230 V inlet, which this pack does not include. The choice stays
available — please confirm with the manufacturer."* The combination is still
reachable; it is simply no longer silent.

**Our own open question.** The window count and position per elevation are
listed as unconfirmed in the research and assumed in the model. That is now a
note too, rather than a thing only the repository knows.

`logic/notes.ts` derives all four from state and catalogue — pure, with
**7 new tests** (55 total, up from 48).

## 2. Feedback

**Reset** used to announce itself as "Pack: Pro Pack", which is true and
unhelpful. It is now recognised as a reset and says so, in both languages.

**Share** copies as before — the format is frozen — and now shows what it
copied: *"This link contains: pro.wheels.skirt"*. The encoding was chosen to
be readable so a salesperson could see what they were pasting; the interface
had never actually shown it.

## 3. Pricing: unchanged, and proved unchanged

Not a line of `pricing.ts` was touched. The harness asserts the **text the
customer reads**, because a total that is honest in the store and misleading
on screen is still misleading:

| Case | Shown |
| --- | --- |
| Everything priced (Starter + skids) | `€7,499`, no qualifier, no on-request line |
| Some priced (Pro + wheels + skirt) | `from €7,999`, with "Predator skirt" named |
| Nothing priced (Elite) | `on request` — and asserted to contain **no digit `0`** |

## 4. A correction to our own documentation

`share.ts` says a malformed code "degrades to the default". The application is
kinder than that: `configFromLocation() ?? loadLocal()` means a broken link
leaves the customer's **own saved configuration** alone, and only lands on the
default when there is nothing saved. The first version of the harness asserted
the comment and failed; the application was right. Both paths are now asserted
explicitly — saved config preserved in a used browser, default in a fresh one.

## 5. Validation — `qa/configuration/`

`qa/shot_configuration.mjs`: **22 checks, 0 failures, 0 console errors.**
Pricing edge cases, the four notes, the dependency flag with the configuration
still reachable, three share round-trips, both malformed-link paths, the share
feedback, the reset announcement, and German.

Engine: `audit_configs.mjs` reports **192 configurations, 128 distinct part
sets** — unchanged from the Phase 00 baseline. 55 tests pass. All six harnesses
clean.

## 6. Known, and left

- The notes live in the summary. A customer who never opens it never sees the
  capacity conflict; a line in the header would be louder, and louder may be
  wrong for a qualification. Worth a decision.
- `requires` is enforced nowhere, by design. If BioGreen says photovoltaics
  genuinely cannot be ordered without the inlet, that is a **correction to the
  configuration coverage** and needs explicit approval, because it would take
  192 configurations down.
- No enquiry route yet (BD-R02): the review action still opens the summary.

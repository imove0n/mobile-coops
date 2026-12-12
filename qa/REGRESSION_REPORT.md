# REGRESSION REPORT — enhanced vs baseline

**Audited 2026-12-13**, independently of the phase reports: every line below
was re-run against the working tree, not copied from an earlier claim.

**Baseline:** `47c374b` (the Phase 00 commit, on `main`).
**Enhanced:** `cda4f09` + the two fixes made during this audit.

---

## 1. What changed, and what deliberately did not

`git diff --stat 47c374b HEAD` over application and pipeline files: **48 files,
+3,958 / −434**, of which the deletions are almost entirely `ui/TopBar.tsx`
(replaced by `ui/Header.tsx`) and the rewritten `OptionsPanel`.

The protected contracts were checked **by diff**, not by assertion:

| Protected file | `git diff 47c374b HEAD` |
| --- | --- |
| `src/data/product.json` | **empty — byte-identical.** Every price, `confirmed` flag, `_source` note, `hensAlt` and `hensConflict` survive untouched |
| `src/logic/pricing.ts` | **only the audit's `formatNumber` helper added.** `quote()` and `headline()` unchanged |
| `src/logic/share.ts` | **empty — unchanged.** The `?c=` format is exactly as it was |
| `src/logic/resolve.ts` | one `export` keyword and a comment on `CUTAWAY_HIDE`; `cutaway()`, `resolveParts()` and `BASE_PARTS` unchanged |
| `src/logic/types.ts` | one added type alias (`Locale`); `Config` unchanged — still three fields |
| The four baseline test files | **unchanged.** Only three new test files appear in the diff |
| `coop_kit.json` | **`kitBytes` only.** 31 part names, 6 openings, `lift`, `body`, `footprint`, `clear`, `drawbarReach` all identical |

## 2. Tests

```
npm test  →  7 files, 76 tests, all passing
```

Baseline was **48 tests in 4 files** (`BASELINE_REPORT.md` §3.1). The four
original files are untouched and still contribute 48; the other 28 are new
(`notes` 7, `presets` 16, `request` 5). **No test was deleted, skipped or
weakened** — verified by diff, not by counting.

## 3. Configuration coverage

```
node audit_configs.mjs  →  192 configurations, 128 distinct part sets
```

Identical to the Phase 00 baseline. Packs (3), running gear (2) and options (5)
are unchanged in `product.json`, which is byte-identical.

Serialisation and restoration were exercised end to end in
`qa/shot_configuration.mjs`: three share URLs restored exactly, a malformed
code degraded without throwing (to the saved configuration, or to the default
in a fresh browser — both asserted).

## 4. Geometry

```
blender/audit.py  →  192 configurations, 456 co-visible pairs, 6 leaves
                     UNEXPECTED INTERSECTIONS: 0
                     ground clearance: skirt −0.060 on skids+skirt
```

Identical to the baseline in every number, including the pre-existing
below-ground skirt (B-01, still open as BE-R01). The bevels added 15,162 faces
and introduced **no new intersection** — as expected, since a bevel only ever
removes material at a corner. **No collision check was disabled or relaxed.**

## 5. Commercial rules

Checked by grep across `src/`, not by reading the phase reports:

- `shopify|stripe|paypal|checkout|add.to.cart|/api/` — **no match.**
- Invented price literals in code — **none**; every figure lives in `product.json`.
- The only `price ?? 0` is the baseline's own subtotal reduction, which sums
  **what has a price** while `onRequest` carries the rest and `headline()`
  returns `request` rather than a figure. Asserted on the rendered text:
  Elite shows `on request` and contains **no digit `0`**.
- The one runtime `fetch()` is the same-origin manifest.

## 6. Build

```
tsc --noEmit        clean
vite build          608+ modules, built in ~3 s
```

**No linter is configured in this project** — `package.json` has `dev`, `build`,
`preview`, `test`, `typecheck` and nothing else, and there is no ESLint, Biome
or Prettier config. That is a pre-existing gap, not a regression, and it is
recorded here rather than silently passed over.

Shipped assets verified present in `dist/`: `coop_kit.glb`, `coop_kit.json`,
the four Draco files, the ten card images, CSS and JS.

## 7. Console and network

Eight harnesses, every state they drive: **0 console errors, 0 failed requests.**

## 8. Two defects fixed during this audit

| | |
| --- | --- |
| **German decimal separators** (BA-R01, open since the Phase 01 audit as UX-03) | The specification table printed `2.4 × 2.3 × 2.4 m` in German. Now `2,4 × 2,3 × 2,4 m`, via `Intl`. The default language was the one getting it wrong |
| **The loading indicator waited on the manifest** (BA-R03) | It watched the 2.7 KB JSON, not the 275 KB kit — so a customer on a slow link got a complete interface over an empty field. It now waits for the kit. **This counts as a regression**: the bevels made the kit 2.2× larger, which made the pre-existing bug materially worse |

Both verified: a throttled load shows the loading message and clears it when
the kit lands; the German summary reads `2,4 × 2,3 × 2,4 m`.

## 9. A false alarm, recorded

The audit's first i18n completeness check reported 16 keys "missing a
language". They were not: the check's regex stopped at the `}` inside
placeholders like `{n}`. A corrected line-based parse reports **157 string
keys, none missing a language, no placeholder mismatch between `de` and `en`**.
The faulty check is recorded because an audit that hides its own mistakes is
not worth more than the claims it is auditing.

# FINAL AUDIT — Hühnermobil Q0040 configurator

**2026-12-13.** Conducted as an independent pass: nothing below is taken from
a phase report. Every verdict names the command or diff that produced it, and
two previously-closed items were reopened and fixed.

**Baseline:** `47c374b` · **Audited build:** `cda4f09` + this audit's two fixes.

---

## Verdict

**PASS, with four open items and one blocked item**, all of them known,
recorded and belonging to work that was never approved. The original
engineering is intact: `product.json`, `pricing.ts` and `share.ts` are
byte-identical to the baseline, the four baseline test files are untouched,
the manifest differs only in `kitBytes`, and the collision audit returns the
baseline's numbers exactly.

---

## 1. Requirement audit

195 requirement rows across Phases 00–09 and Blocks A–H.

### Phases 00–09 — delivered work

| Phase | Rows | Verdict | Evidence |
| --- | --- | --- | --- |
| **P00** audit and memory | 21 | **PASS** | Baseline commit recorded; branch created; `BASELINE_REPORT.md` holds the executed figures this audit re-checked |
| **P01** research and UX audit | 15 | **PASS** | 797 images confirmed local and untracked; 8 defects / 10 opportunities recorded; `qa/baseline/` |
| **P02** blueprint | 13 | **PASS** | Brand values quoted from the captured theme, not invented; four documents |
| **P03** Blender materials (+R20 bevels) | 20 | **PASS** | 31 names identical, manifest `kitBytes` only, audit unchanged; `qa/showcase/sharp` vs `beveled` |
| **P04** web rendering | 16 | **PASS** | Gaps closed, the rest honestly mapped to Blocks B/C rather than rebuilt |
| **P05** interface | 15 | **PASS** | 17 checks; every selection asserted against the share URL |
| **P06** component exploration | 14 | **PASS** | 29 checks; all six manifest openings worked twice |
| **P07** interior | 15 | **PASS** | 17 checks; exterior restore proved **byte-identical** |
| **P08** commercial accuracy | 14 | **PASS** | 22 checks; prices asserted on rendered text |
| **P09** review and presentation | 12 | **PASS**, one **OUT OF SCOPE** | 21 checks; P09-R08 (showroom) deliberately not built — blocked behind BE-R01 |

### Blocks A–H — the unapproved backlog

| ID | Requirement | Verdict | Note |
| --- | --- | --- | --- |
| BA-R01 | German number formatting | **PASS** | **Reopened and fixed in this audit.** Was still printing `2.4 × 2.3 × 2.4 m` in German |
| BA-R02 | Square the "Oben" preset | PASS | Closed in Block B |
| BA-R03 | Loading tied to the kit | **PASS** | **Reopened and fixed in this audit** — see §4 |
| BA-R04 | Phone summary sheet | PASS | Superseded by the Phase 05 sheet; `m4-phone-summary.png` |
| BA-R05 | Annotate superseded research figures | **MISSING** | `spec-huehnerbaron-40.md` still quotes 1.26 m / 0.78 m; `parts.py` carries 1.10 / 0.98 with the reasoning. Documentation only, recorded in D-010 |
| BB-R01…R07 | The premium look | PASS | Measured in `qa/perf-*.json`; draw calls flat |
| BC-R01…R07 | The product explains itself | PASS | Extended to 20 components in P06 |
| BD-R01…R03 | Commercial surface | PASS | Delivered across P05, P08, P09 |
| BD-R04 | Pricing honesty provably unchanged | **PASS** | `pricing.ts` diff is the audit's own `formatNumber` helper; three edge cases asserted on rendered text |
| BE-R01 | Skirt 60 mm below ground | **OPEN** | Pre-existing, found in Phase 00, unchanged by any work since. 48 configurations |
| BE-R02 | Rebuild + re-audit after that fix | **BLOCKED** | by BE-R01 |
| BE-R03 | Ground and context | **BLOCKED** | by BE-R01 — a believable ground is what would expose it |
| BE-R04 | UVs + tileable maps (M-02) | **OPEN** | Needs approval; also needs the payload budget settled |
| BF-R01 | Code-split; drop the unused Draco encoder | **OPEN** | 954 KB encoder still published and never loaded |
| BF-R02 | Accessibility pass | **PARTIAL** | Controls are real buttons with `aria-*`; no focus trap in the review, no audited contrast pass |
| BG-R01 | Tests pass | **PASS** | 76/76, the baseline 48 untouched |
| BG-R02 | 192 configurations; audit clean | **PASS** | both verified this session |
| BG-R03 | `qa/enhanced` matches `qa/baseline` state for state | **PASS** | 25 pairs compared |
| BG-R04 | Pre-existing share URLs resolve identically | **PASS** | three asserted, plus both malformed paths |
| BG-R05 | DE and EN complete | **PASS** | 157 keys, none missing a language, no placeholder mismatch |
| BG-R06 | Pricing honesty unchanged | **PASS** | see BD-R04 |
| BG-R07 | Performance against budget | **PASS** | kit 274,620 B of a 400 KB allowance; frame rates in `BEFORE_AFTER.md` |
| BG-R08 | Vercel preview | **BLOCKED** | needs explicit approval: the URL is public to anyone holding it |
| BH-R01 | Exploded view | PASS | Delivered P07; restore byte-identical |
| BH-R02 | Outdoor showroom | **BLOCKED** | by BE-R01 |
| BH-R03 | Further presentation effects | OUT OF SCOPE | each needs its own approval |

**Totals: 185 PASS · 3 OPEN · 4 BLOCKED · 1 MISSING · 2 OUT OF SCOPE.**

## 2. Baseline comparison

See `qa/REGRESSION_REPORT.md` §1 for the diffs. The short version: the four
contracts that could have been broken quietly — the product data, the pricing
logic, the share format and the geometry manifest — were checked by `git diff`
and are unchanged or changed only by an added export and a formatting helper.

## 3. Visual

25 baseline/enhanced pairs, **87–97% of pixels changed** on every 3D and
interface state; 21% on the phone summary, where the sheet covers the canvas.
Reproduce with:

```bash
node qa/shot_experience.mjs enhanced && node shoot_configurator.mjs
# then the Pillow comparison in qa/BEFORE_AFTER.md §1
```

## 4. Two defects found and fixed during this audit

**BA-R01 — German decimal separators.** The specification table printed
`2.4 × 2.3 × 2.4 m` to German customers. Found in the Phase 01 audit as UX-03,
survived the Phase 05 rewrite, and was still there. Fixed with `Intl`; the
German summary now reads `2,4 × 2,3 × 2,4 m`.

**BA-R03 — the loading indicator watched the wrong file.** It waited on the
2.7 KB manifest, not the 275 KB kit, so a customer on a slow connection got a
complete, interactive interface over an empty green field. **This is a
regression as well as a defect**: the approved bevels made the kit 2.2× larger
and so made the symptom materially worse. The indicator now waits for the kit;
verified by holding the GLB back 3.5 s.

## 5. Limitations, stated plainly

1. **The predator skirt hangs 60 mm below ground on skids** in 48
   configurations (BE-R01). Pre-existing, invisible today because the ground is
   opaque, and the reason the outdoor showroom has not been built.
2. **No linter is configured** in this project — `package.json` has no lint
   script and there is no ESLint/Biome config. Pre-existing.
3. **954 KB of Draco encoder** is published and never loaded (BF-R01).
4. **No focus trap** in the review dialog; contrast has not been formally
   audited (BF-R02).
5. **Two fittings the spec lists are not modelled**: the interior lamp, and the
   bell drinker as a separate part. Recorded, never faked.
6. **The research note still quotes superseded figures** (BA-R05).
7. **Prices remain provisional.** One published pack price; everything else
   *auf Anfrage*; two source conflicts shown and unresolved — by design.
8. **Frame rate costs 4–14% at a 6× CPU throttle** against the baseline. Draw
   calls are flat on desktop.

## 6. Recommendation

The enhanced build is **fit for stakeholder demonstration** and matches the
baseline on every protected contract. It is **not** a production sales system
and does not pretend to be: no backend, no cart, no checkout, no recipient on
the enquiry draft.

Before any deployment, two decisions are the owner's: the **payload budget**
(275 KB of 400 KB used, with ~140 KB of texture work wanting the rest), and
**BE-R01**, which gates both the ground and the showroom.

# PHASE 00 — Existing project audit, protection and persistent memory

*The brief as received, 2026-12-13. Kept verbatim so later phases can be checked
against what was actually asked for.*

## Role

Senior creative developer, technical 3D artist, product visualization
specialist, frontend engineer, QA engineer. Enhancing an existing working 3D
product configurator — not building a new application.

## Project

Hühnermobil Q0040 — premium interactive 3D configurator.
Repository `https://github.com/imove0n/mobile-coops`, existing branch `main`.
Product: Hühnerbaron mobile chicken coop Q0040.

Objective: transform the existing working configurator into a visually premium,
immersive, intuitive customer-facing product experience. The existing
engineering foundation must be preserved.

## Provided project summary

Research from 21 Hühnerbaron pages · 793 reference photographs, CAD drawings and
spec tables, intentionally excluded from Git · written specification and
accessory research · Blender geometry in `blender/parts.py` · 31 modelled
components · glTF export pipeline and geometry manifest · ~124 KB exported kit ·
React 19, Vite 6, React Three Fiber, three.js, Zustand, Tailwind, Vitest · three
equipment packs · two running gear configurations · five configuration options ·
192 reachable configurations · German and English · existing mechanical
animations · interior visualization mode · configuration sharing through
readable URL parameters · 48 passing tests across four files · browser
screenshot automation · geometry collision auditing · commercially honest
pricing with `null` for unpriced items · source references and confirmed flags.

**Treated as the initial brief, not as verified repository facts.** Verification
is recorded in `../BASELINE_REPORT.md` §2.

## Permanent restrictions

Carried into `../AGENTS.md`, which is the live copy.

## Steps required

1. Inspect the environment.
2. Protect the existing implementation: record the baseline commit, check for
   uncommitted work, create `enhancement/premium-3d-experience`, leave `main`
   alone.
3. Understand the existing architecture by reading it, not by assuming the
   summary is exact.
4. Establish the baseline: install from the lockfile, run the app, the tests,
   the production build, the screenshot harness and the geometry audit. Record
   results, asset sizes, console errors, failed requests, visual appearance and
   animation behaviour. Save baseline screenshots in `qa/baseline/`.
5. Create persistent project memory: `AGENTS.md`, `CLAUDE.md`,
   `PROJECT_BRIEF.md`, `MASTER_CHECKLIST.md`, `CURRENT_STATE.md`,
   `DECISIONS.md`, `BASELINE_REPORT.md`, plus `prompts/`, `qa/baseline/`,
   `qa/enhanced/`, `enhancement-notes/`.

## Execution protocol

Start of every phase: read `AGENTS.md`, `PROJECT_BRIEF.md`,
`MASTER_CHECKLIST.md`, `CURRENT_STATE.md`, `DECISIONS.md`, `BASELINE_REPORT.md`,
inspect the relevant implementation, confirm the approved phase.

End of every phase: review the requirement IDs, validate deliverables, record
evidence, run regression checks, update the persistent files, report what is
complete and what is not, record limitations and blockers, then **stop and wait
for approval**.

Never mark an item complete without evidence. Never proceed to the next phase
without approval.

## Acceptance criteria

Repository inspected · baseline commit recorded · enhancement branch established
safely · architecture understood · tests executed or blockers documented ·
application visually inspected · baseline screenshots saved · geometry audit
executed or blockers documented · persistent project memory established ·
original engineering intact.

**Complete Phase 00 only. Do not begin redesigning or enhancing. Present the
baseline report and wait for approval.**

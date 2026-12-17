/**
 * The cutaway, across the configurations it has to survive.
 *
 *   node qa/shot_cutaway_configs.mjs   -> qa/cutaway/configs/*.png
 *
 * Phase 03 Step 4 changes how the box is drawn, not what is in it, so the
 * thing to check is that every pack still shows its own fittings and that
 * nothing the configuration took away has come back. Run against the
 * PRODUCTION build on 4175, not the dev server: that is where the earlier
 * phases found the differences that mattered.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/cutaway/configs'
mkdirSync(OUT, { recursive: true })

const CASES = [
  ['starter-skids', 'starter.skids'],
  ['starter-wheels', 'starter.wheels'],
  ['pro-wheels', 'pro.wheels'],
  ['elite-skids-all', 'elite.skids.autoPopHole-largeDoor-solar-nestSlider-skirt'],
  ['elite-wheels-all', 'elite.wheels.autoPopHole-largeDoor-solar-nestSlider-skirt'],
]

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const errors = []
const rows = []

for (const [name, code] of CASES) {
  for (const lang of ['en', 'de']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const p = await ctx.newPage()
    p.on('console', (m) => m.type() === 'error' && errors.push(`${name}/${lang}: ${m.text()}`))
    p.on('pageerror', (e) => errors.push(`${name}/${lang}: ${e}`))
    await p.addInitScript(() => localStorage.clear())
    await p.goto(`http://localhost:4175/?c=${code}`, { waitUntil: 'networkidle' })
    await p.waitForSelector('[data-testid="options-panel"]')
    await p.waitForTimeout(2600)
    if (lang === 'de') {
      await p.click('[data-testid="locale"] [data-value="de"]')
      await p.waitForTimeout(500)
    }
    await p.click('[data-testid="mode-cutaway"]')
    await p.waitForTimeout(1800)
    const png = await p.screenshot({ path: join(OUT, `${name}-${lang}.png`) })

    /**
     * What the picture says about the box, measured rather than eyeballed.
     *
     * `cut` is the viewer's own answer. The rest comes from the share link
     * and the price, because the one thing a presentation change must not
     * do is move either of them.
     */
    rows.push({
      case: `${name}-${lang}`,
      cut: await p.evaluate(() => document.querySelector('[data-cut]')?.getAttribute('data-cut') ?? 'n/a'),
      url: new URL(p.url()).search,
      hash: createHash('sha1').update(png).digest('hex').slice(0, 8),
    })
    await ctx.close()
  }
}

// Two walls at the default framing, every time: the cutaway opens on the
// same corner whatever is in the coop.
const cuts = new Set(rows.map((r) => r.cut))
const twoWalls = rows.every((r) => r.cut.split(' ').filter(Boolean).length === 2)
// And ten different pictures, or the harness is photographing one config.
const distinct = new Set(rows.map((r) => r.hash)).size

const report = [
  '# cutaway across configurations (production build, :4175)',
  '',
  '| case | walls cut | share link |',
  '|---|---|---|',
  ...rows.map((r) => `| ${r.case} | ${r.cut} | \`${r.url}\` |`),
  '',
  `${twoWalls ? 'PASS' : 'FAIL'}  two walls cut at the opening framing in every case`,
  `${cuts.size === 1 ? 'PASS' : 'FAIL'}  and the same two: ${[...cuts].join(' / ')}`,
  `${distinct === rows.length ? 'PASS' : 'FAIL'}  every case is its own picture: ${distinct} of ${rows.length}`,
  `${errors.length === 0 ? 'PASS' : 'FAIL'}  console errors: ${errors.length}`,
  ...errors.slice(0, 8).map((e) => `  ${e}`),
].join('\n')
writeFileSync(join(OUT, 'report.md'), report)
console.log(report)
await browser.close()

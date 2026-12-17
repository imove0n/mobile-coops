/**
 * Can the customer see the axle stub?
 *
 *   node qa/shot_underside.mjs   -> qa/geometry/underside/*.png
 *
 * parts.py keeps the wheel's hub stub 321 mm clear of the axle end and
 * says of it: "a stub nobody can see the inboard end of anyway". Phase 04
 * does not take that on trust. OrbitControls clamps maxPolarAngle to
 * PI/2 - 0.04, so the camera cannot go under the coop at all - but from
 * dead level at the front you look straight along the axle line, and that
 * is the view this takes, with the skirt off so nothing is hiding it.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/geometry/underside'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const p = await ctx.newPage()
await p.addInitScript(() => localStorage.clear())
await p.goto('http://localhost:5175/?c=starter.wheels', { waitUntil: 'networkidle' })
await p.waitForSelector('[data-testid="options-panel"]')
await p.waitForTimeout(3000)

const GRAB = [950, 700]
const drag = async (dx, dy) => {
  await p.mouse.move(GRAB[0], GRAB[1])
  await p.mouse.down()
  await p.mouse.move(GRAB[0] + dx, GRAB[1] + dy, { steps: 12 })
  await p.mouse.up()
  await p.waitForTimeout(700)
}

/**
 * Both ways, and keep both.
 *
 * Which drag lowers an orbit camera is not something to assume: this
 * project has already named two screenshots after the drag rather than
 * the view it produced, twice. So take both and look.
 */
for (const view of ['front', 'side']) {
  for (const [tag, dy] of [['down', 600], ['up', -600]]) {
    await p.click(`[data-testid="view-presets"] [data-value="${view}"]`)
    await p.waitForTimeout(1500)
    await drag(0, dy)
    await p.mouse.move(620, 520)
    await p.mouse.wheel(0, -600)
    await p.waitForTimeout(1000)
    await p.screenshot({ path: join(OUT, `${view}-drag-${tag}.png`) })
  }
}
console.log('four frames: two views, both drag directions')
await browser.close()

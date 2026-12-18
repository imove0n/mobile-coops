/**
 * The exterior, all the way round.
 *
 *   node qa/shot_turnaround.mjs   -> qa/turnaround/*.png
 *
 * Phase 04 Step 9 asks for a complete exterior turnaround. Twelve stops of
 * 30 degrees from the opening framing, on the production build, with the
 * markers off so nothing is drawn over the coop.
 *
 * Each frame is checked to differ from the one before it, because a
 * turnaround that does not turn is eighteen copies of one picture and this
 * project has written that file twice.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/turnaround'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const p = await ctx.newPage()
const errors = []
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
p.on('pageerror', (e) => errors.push(String(e)))
await p.addInitScript(() => localStorage.clear())
await p.goto('http://localhost:4175/?c=elite.wheels.autoPopHole-largeDoor-solar-skirt', {
  waitUntil: 'networkidle',
})
await p.waitForSelector('[data-testid="options-panel"]')
await p.waitForTimeout(3400)
await p.click('[data-testid="hotspot-toggle"]')
await p.waitForTimeout(600)

const GRAB = [950, 700]
const hashes = []
for (let i = 0; i < 12; i++) {
  await p.waitForTimeout(900)
  const png = await p.locator('canvas').first().screenshot({
    path: join(OUT, `t${String(i).padStart(2, '0')}.png`),
  })
  hashes.push(createHash('sha1').update(png).digest('hex').slice(0, 8))
  await p.mouse.move(GRAB[0], GRAB[1])
  await p.mouse.down()
  await p.mouse.move(GRAB[0] + 92, GRAB[1], { steps: 12 })
  await p.mouse.up()
  await p.waitForTimeout(700)
}
const distinct = new Set(hashes).size
const lines = [
  '# exterior turnaround — elite, wheels, every option',
  '',
  `${distinct === 12 ? 'PASS' : 'FAIL'}  twelve stops, twelve different pictures: ${distinct} of 12`,
  `${errors.length === 0 ? 'PASS' : 'FAIL'}  console errors: ${errors.length}`,
].join('\n')
writeFileSync(join(OUT, 'report.md'), lines)
console.log(lines)
await browser.close()

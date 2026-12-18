/**
 * Every mechanical animation, individually and together, over and over.
 *
 *   node qa/stress_animation.mjs   -> qa/animation/*.png
 *   python qa/animation/compare.py -> qa/animation/report.md
 *
 * Phase 04 Step 6. The acceptance items with teeth are "no animation state
 * leakage" and "correct closed-state alignment", and both are the same
 * question: does a leaf that was opened and shut give back the picture it
 * started with, and did closing it move anything else?
 *
 * So the test is a picture comparison - but NOT a hash. Five screenshots of
 * an untouched, settled scene come back as three different files: this
 * renderer is not bit-deterministic, and the first version of this harness
 * reported eight failures on that alone. compare.py measures the mean
 * absolute difference per pixel instead, and calibrates it against the
 * renderer's own noise floor, taken here as two shots of a scene nobody
 * has touched.
 *
 * Only the CANVAS is captured, and the selection is cleared before every
 * frame: the open-all button relabels itself "Close all", the caption names
 * whatever the pointer is over, and clicking a part draws an outline round
 * it. None of that is the animation.
 *
 * Leaves are opened the way a customer opens them - by clicking the part in
 * the 3D view. Their screen positions come from the hotspot markers, which
 * sit on the parts; read first, then the markers are switched off so they
 * cannot swallow the click.
 *
 * Runs against the PRODUCTION build on :4175.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/animation'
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

await p.goto('http://localhost:4175/?c=elite.wheels.autoPopHole-largeDoor-nestSlider', {
  waitUntil: 'networkidle',
})
await p.waitForSelector('[data-testid="options-panel"]')
await p.waitForTimeout(3400)

const canvas = () => p.locator('canvas').first()
const shot = async (name) => {
  await p.keyboard.press('Escape')
  await p.waitForTimeout(450)
  await canvas().screenshot({ path: join(OUT, `${name}.png`) })
}
const raw = (name) => canvas().screenshot({ path: join(OUT, `${name}.png`) })

const markers = await p.$$eval('[data-testid="hotspot"]', (els) =>
  els
    .map((el) => {
      const r = el.getBoundingClientRect()
      const host = el.closest('[style*="translate3d"]')
      return {
        id: el.getAttribute('data-value'),
        x: Math.round(r.x + r.width / 2),
        y: Math.round(r.y + r.height / 2),
        visible: !!host && getComputedStyle(host).visibility !== 'hidden',
      }
    })
    .filter((m) => m.visible && m.x > 0 && m.x < 1080 && m.y > 64 && m.y < 900),
)
await p.click('[data-testid="hotspot-toggle"]')
await p.waitForTimeout(600)

// The noise floor: two frames of a scene nobody has touched.
await shot('00-all-closed')
await p.waitForTimeout(1200)
await shot('00b-all-closed-again')

// Five open-and-shut cycles, together.
for (let i = 0; i < 5; i++) {
  await p.click('[data-testid="open-all"]')
  if (i === 0) {
    await p.waitForTimeout(400)
    await raw('01-mid-swing-open')
  }
  await p.waitForTimeout(2200)
  if (i === 0) await shot('02-all-open')
  await p.click('[data-testid="open-all"]')
  if (i === 0) {
    await p.waitForTimeout(400)
    await raw('03-mid-swing-shut')
  }
  await p.waitForTimeout(2200)
}
await shot('04-all-closed-after-five')

// Each leaf on its own: open it, then reset everything and see whether the
// view came back. The reset is open-all twice rather than a second click on
// the same spot, and that is not laziness - a hotspot anchor stays on the
// OPENING, by design, so once the leaf has swung the anchor is over a hole
// and the click goes straight through it to the shell behind. An earlier
// version of this file clicked the same point twice, left the egg hatch
// open, and then reported the cutaway failing to return because every later
// frame carried it.
//
// Coming back is also the leakage test: if a click moved something the
// reset does not reach, the frame will not return.
const moved = []
for (const m of markers) {
  await p.mouse.click(m.x, m.y)
  await p.waitForTimeout(1700)
  await shot(`10-after-click-${m.id}`)
  await p.click('[data-testid="open-all"]')
  await p.waitForTimeout(2200)
  await p.click('[data-testid="open-all"]')
  await p.waitForTimeout(2200)
  await shot(`11-after-reset-${m.id}`)
  moved.push(m.id)
}

// And the same through the cutaway.
await p.click('[data-testid="mode-cutaway"]')
await p.waitForTimeout(2200)
await shot('05-cutaway-shut')
await p.click('[data-testid="open-all"]')
await p.waitForTimeout(2600)
await shot('06-cutaway-open')
await p.click('[data-testid="open-all"]')
await p.waitForTimeout(2600)
await shot('05b-cutaway-shut-again')
await p.click('[data-testid="mode-exterior"]')
await p.waitForTimeout(2400)
await shot('07-back-outside')

writeFileSync(join(OUT, 'clicked.json'), JSON.stringify({ clicked: moved, errors }, null, 2))
console.log(`clicked ${moved.length} parts: ${moved.join(', ')}`)
console.log(`console errors: ${errors.length}`)
await browser.close()

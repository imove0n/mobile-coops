/**
 * The Phase 04 validation set: every pack, both running gears, every camera
 * view, the animations, the interior, and the viewer's own controls.
 *
 *   node qa/shot_viewer.mjs            -> qa/viewer/*.png
 *
 * Shot against the live dev server, and it reports console errors and 404s
 * the same way the older harnesses do, because "no new console errors" is
 * one of the acceptance criteria rather than a nice-to-have.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/viewer'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
const notFound = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
page.on('response', (r) => r.status() === 404 && notFound.push(r.url()))

const shot = async (name) => {
  await page.waitForTimeout(900)
  await page.screenshot({ path: join(OUT, name + '.png') })
  console.log('shot', name)
}
const view = (v) => page.click(`[data-testid="view-presets"] [data-value="${v}"]`)
const pack = (p) => page.click(`[data-testid="pack-choice"] [data-value="${p}"]`)
const gear = (g) => page.click(`[data-testid="running-choice"] [data-value="${g}"]`)
const option = async (id) => {
  const box = page.locator(`[data-testid="option-list"] [data-value="${id}"] input`)
  if (!(await box.isDisabled())) await box.check()
}

await page.goto('http://localhost:5175/', { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('[data-testid="options-panel"]', { timeout: 30000 })
await page.waitForTimeout(2600)

/* --- the three packs, on the default running gear */
await shot('v01-default-pro-wheels')
await pack('starter')
await shot('v02-pack-starter')
await pack('elite')
await shot('v03-pack-elite')
await pack('pro')

/* --- both running gears: the drawbar makes the object 1.42 m longer */
await gear('skids')
await shot('v04-running-skids')
await gear('wheels')
await shot('v05-running-wheels')

/* --- fully equipped, which is the hardest thing to frame */
await pack('elite')
for (const id of ['skirt', 'largeDoor', 'nestSlider']) await option(id)
await shot('v06-fully-equipped')

/* --- every camera view, on that same fully equipped coop */
for (const v of ['front', 'side', 'top', 'inside', 'iso']) {
  await view(v)
  await shot(`v07-view-${v}`)
}

/* --- the same, on skids, to prove framing holds across configurations */
await gear('skids')
await view('side')
await shot('v08-skids-side')
await view('iso')
await gear('wheels')

/* --- the mechanical animations, open and shut again */
await page.click('[data-testid="open-all"]')
await page.waitForTimeout(1500)
await shot('v09-all-open')
await view('inside')
await shot('v10-open-inside')
await view('iso')
await page.click('[data-testid="open-all"]')
await page.waitForTimeout(1500)
await shot('v11-closed-again')

/* --- the viewer's own controls */
await page.mouse.move(520, 450)
await page.mouse.down()
await page.mouse.move(820, 520, { steps: 12 })
await page.mouse.up()
await shot('v12-after-orbit')
await page.mouse.wheel(0, -420)
await shot('v13-after-zoom')
await page.click('[data-testid="reset-view"]')
await page.waitForTimeout(1200)
await shot('v14-after-reset-view')

await page.click('[data-testid="presentation"]')
await page.waitForTimeout(2000)
await shot('v15-presentation')
await page.keyboard.press('Escape')
await page.waitForTimeout(1000)

/* --- German, because that is the market */
await page.click('[data-testid="locale"] [data-value="de"]')
await shot('v16-german')

console.log('\nconsole errors:', errors.length ? errors : 'none')
console.log('404s:', notFound.length ? notFound : 'none')
await browser.close()

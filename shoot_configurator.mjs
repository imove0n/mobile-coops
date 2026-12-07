/**
 * Drive the configurator and shoot a few states, so a change can be checked
 * in the real app rather than only in the tests.
 *
 *   node shoot_configurator.mjs            (dev server must be on 5175)
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/shots'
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
// A bare "404" in the console says nothing; name the URL that missed.
page.on('response', (r) => r.status() === 404 && notFound.push(r.url()))

await page.goto('http://localhost:5175/', { waitUntil: 'networkidle', timeout: 60000 })
// The kit has to arrive and the canvas has to draw a frame before a shot
// means anything.
await page.waitForSelector('[data-testid="options-panel"]', { timeout: 30000 })
await page.waitForTimeout(2500)

const shot = async (name) => {
  await page.waitForTimeout(700)
  await page.screenshot({ path: join(OUT, name + '.png') })
  console.log('shot', name)
}

await shot('01-default-pro-wheels')

// Skids: the coop should drop onto its runners and the drawbar fold up.
await page.click('[data-testid="running-choice"] [data-value="skids"]')
await shot('02-skids')

await page.click('[data-testid="running-choice"] [data-value="wheels"]')
await page.click('[data-testid="pack-choice"] [data-value="elite"]')
await shot('03-elite-solar-autopophole')

// Every visible option on at once, to catch parts fighting over one hole.
for (const id of ['skirt', 'largeDoor']) {
  const box = page.locator(`[data-testid="option-list"] [data-value="${id}"] input`)
  if (!(await box.isDisabled())) await box.check()
}
await shot('04-everything')

await page.click('[data-testid="view-presets"] [data-value="front"]')
await shot('05-front')

await page.click('[data-testid="view-presets"] [data-value="side"]')
await shot('06-side')

// The fittings only exist for somebody who can see them.
await page.click('[data-testid="view-presets"] [data-value="inside"]')
await shot('07-inside')
await page.click('[data-testid="running-choice"] [data-value="skids"]')
await shot('08-inside-skids')

// Everything that opens, open - the whole point of the split in parts.py.
await page.click('[data-testid="view-presets"] [data-value="iso"]')
await page.click('[data-testid="open-all"]')
// Long enough for the slowest leaf to finish its swing.
await page.waitForTimeout(1400)
await shot('09-open')

await page.click('[data-testid="running-choice"] [data-value="wheels"]')
await page.click('[data-testid="view-presets"] [data-value="side"]')
await shot('10-open-side')

await page.click('[data-testid="view-presets"] [data-value="inside"]')
await shot('11-open-inside')

// And shut again: a leaf that cannot come back is a one-way trick.
await page.click('[data-testid="view-presets"] [data-value="iso"]')
await page.click('[data-testid="open-all"]')
await page.waitForTimeout(1400)
await shot('12-closed-again')

await page.click('[data-testid="open-summary"]')
await page.waitForSelector('[data-testid="summary"]')
await shot('13-summary')

console.log('\nURL:', page.url())
console.log('console errors:', errors.length ? errors : 'none')
console.log('404s:', notFound.length ? notFound : 'none')
await browser.close()

/**
 * The browser's own view of the places this audit is about.
 *
 *   node qa/shot_geometry.mjs   -> qa/geometry/browser/*.png
 *
 * The Blender renders show the source geometry; these show what a customer
 * is given. A defect that appears in one and not the other tells you where
 * it was introduced - which is the whole point of looking at both.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/geometry/browser'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
await page.addInitScript(() => localStorage.clear())

const load = async (code) => {
  await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(3000)
}
const shot = async (n, wait = 1200) => {
  if (wait) await page.waitForTimeout(wait)
  await page.screenshot({ path: join(OUT, n + '.png') })
}
/** Turn the coop and come in close, the way somebody inspecting it would. */
const orbit = async (dx, dy = 0, wheel = 0) => {
  await page.mouse.move(700, 500)
  await page.mouse.down()
  await page.mouse.move(700 + dx, 500 + dy, { steps: 12 })
  await page.mouse.up()
  if (wheel) {
    await page.mouse.move(700, 500)
    await page.mouse.wheel(0, wheel)
  }
  await page.waitForTimeout(1300)
}

// The hatch and the door are on the +Z wall; the default iso already faces it.
await load('pro.wheels')
await page.click('[data-testid="hotspot-toggle"]')          // markers off, geometry only
await page.waitForTimeout(700)
await shot('b01-default')
await orbit(0, 0, -600)
await shot('b02-door-wall-close')
await orbit(-260, 60, -300)
await shot('b03-hatch-close')
await page.click('[data-testid="open-all"]')
await shot('b04-hatch-open', 2200)
await page.click('[data-testid="open-all"]')
await page.waitForTimeout(2200)

// The nesting assembly, from the cutaway and from inside.
await load('pro.wheels.nestSlider')
await page.click('[data-testid="hotspot-toggle"]')
await page.waitForTimeout(700)
await page.click('[data-testid="mode-cutaway"]')
await shot('b05-cutaway', 2600)
await orbit(-420, 120, -500)
await shot('b06-cutaway-nest')
await page.click('[data-testid="open-all"]')
await shot('b07-cutaway-nest-open', 2400)
await page.click('[data-testid="open-all"]')
await page.waitForTimeout(2200)

await page.click('[data-testid="mode-walk"]')
await page.waitForTimeout(2600)
await page.click('[data-testid="walk-look"][data-value="lookNest"]')
await shot('b08-inside-nest', 1800)
await page.mouse.move(800, 500)
await page.mouse.wheel(0, -500)
await shot('b09-inside-nest-close', 1500)
await page.click('[data-testid="walk-look"][data-value="lookPerches"]')
await shot('b10-inside-perches', 1800)
await page.click('[data-testid="mode-exterior"]')
await page.waitForTimeout(2400)

// Underside and running gear, which no browser preset shows.
await load('elite.wheels.skirt-solar')
await page.click('[data-testid="hotspot-toggle"]')
await page.waitForTimeout(700)
await orbit(0, -420, -700)
await shot('b11-underside')
await orbit(300, 240, 0)
await shot('b12-running-gear')
await page.click('[data-testid="view-presets"] [data-value="top"]')
await shot('b13-roof', 2400)

console.log('console errors:', errors.length ? errors.slice(0, 5) : 'none')
await browser.close()

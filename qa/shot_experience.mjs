/**
 * The customer-experience shot set: the states a buyer actually passes
 * through, including the ones ../shoot_configurator.mjs does not cover -
 * German, the phone, the tablet, the loading moment, an all-on-request
 * basket, and an option hover.
 *
 *   node qa/shot_experience.mjs baseline      -> qa/baseline/*.png
 *   node qa/shot_experience.mjs enhanced      -> qa/enhanced/*.png
 *
 * Same names in both folders, so Phase 06 can put them side by side. The
 * existing harness stays exactly as it was; this one sits beside it.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const WHICH = process.argv[2] ?? 'baseline'
const OUT = `c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/${WHICH}`
mkdirSync(OUT, { recursive: true })

const DESKTOP = { width: 1440, height: 900 }
const TABLET = { width: 834, height: 1112 }
const PHONE = { width: 390, height: 844 }

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})

const errors = []
const notFound = []

async function open(viewport, query = '') {
  const page = await browser.newPage({ viewport })
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('response', (r) => r.status() === 404 && notFound.push(r.url()))
  return page
}

const ready = async (page) => {
  await page.waitForSelector('[data-testid="options-panel"]', { timeout: 30000 })
  await page.waitForTimeout(2500)
}
const shot = async (page, name) => {
  await page.waitForTimeout(600)
  await page.screenshot({ path: join(OUT, name + '.png') })
  console.log('shot', name)
}
const de = (page) => page.click('[data-testid="locale"] [data-value="de"]')

/* --- the loading moment.
   Locally the kit arrives in milliseconds, so an unthrottled shot catches a
   finished app and says nothing. The glTF and the Draco decoder are held back
   by three seconds, which is what a customer on a phone signal actually gets,
   and the shot is taken while they are still in flight. */
let page = await open(DESKTOP)
await page.route('**/*.{glb,wasm}', async (route) => {
  await new Promise((r) => setTimeout(r, 3000))
  // The shot is taken while these are still in flight and the route is torn
  // down straight after, so a request can outlive its handler. That is the
  // point of the delay, not a fault.
  try {
    await route.continue()
  } catch {
    /* route already handled: the page moved on, which is what we wanted */
  }
})
await page.goto('http://localhost:5175/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(900)
await shot(page, '20-loading-throttled')
await page.unroute('**/*.{glb,wasm}')
await ready(page)

/* --- German, which is the default for the actual market */
await de(page)
await shot(page, '21-default-de')

await page.click('[data-testid="open-summary"]')
await page.waitForSelector('[data-testid="summary"]')
await shot(page, '22-summary-de')
await page.click('[data-testid="summary-close"]')

/* --- the one basket where everything IS priced */
await page.click('[data-testid="pack-choice"] [data-value="starter"]')
await page.click('[data-testid="running-choice"] [data-value="skids"]')
await page.click('[data-testid="open-summary"]')
await page.waitForSelector('[data-testid="summary"]')
await shot(page, '23-summary-starter-skids-all-priced')
await page.click('[data-testid="summary-close"]')

/* --- and the one where nothing is: Elite is itself auf Anfrage */
await page.click('[data-testid="pack-choice"] [data-value="elite"]')
await page.click('[data-testid="running-choice"] [data-value="wheels"]')
await page.click('[data-testid="open-summary"]')
await page.waitForSelector('[data-testid="summary"]')
await shot(page, '24-summary-elite-all-on-request')
await page.click('[data-testid="summary-close"]')

/* --- hovering an option should pick its part out of the coop */
await page.click('[data-testid="pack-choice"] [data-value="pro"]')
await page.locator('[data-testid="option-list"] [data-value="skirt"] input').check()
await page.locator('[data-testid="option-list"] [data-value="skirt"]').hover()
await shot(page, '25-hover-skirt-highlight')

await page.click('[data-testid="view-presets"] [data-value="top"]')
await shot(page, '26-top-view')

await page.locator('[data-testid="option-list"] [data-value="nestSlider"] input').check()
await page.click('[data-testid="view-presets"] [data-value="inside"]')
await shot(page, '27-inside-nest-slider-de')
await page.close()

/* --- the phone, where the panel becomes a bottom sheet */
page = await open(PHONE)
await page.goto('http://localhost:5175/?c=pro.wheels.skirt', { waitUntil: 'networkidle', timeout: 60000 })
await ready(page)
await de(page)
await shot(page, '28-phone-default-de')
await page.locator('[data-testid="options-panel"]').evaluate((el) => (el.scrollTop = el.scrollHeight))
await shot(page, '29-phone-options-scrolled')
await page.click('[data-testid="open-summary"]')
await page.waitForSelector('[data-testid="summary"]')
await shot(page, '30-phone-summary')
await page.close()

/* --- and the tablet, which is neither shape */
page = await open(TABLET)
await page.goto('http://localhost:5175/?c=elite.wheels.skirt-largeDoor', { waitUntil: 'networkidle', timeout: 60000 })
await ready(page)
await de(page)
await shot(page, '31-tablet-default-de')
await page.close()

console.log('\nconsole errors:', errors.length ? errors : 'none')
console.log('404s:', notFound.length ? notFound : 'none')
await browser.close()

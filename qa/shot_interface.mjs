/**
 * Phase 05 validation: every selection control, desktop and phone.
 *
 *   node qa/shot_interface.mjs        -> qa/interface/*.png
 *
 * Every selection is checked twice: the card must show as selected, AND the
 * share URL must carry it. The second half is the one that matters - it is
 * what proves the cards drive the ONE configuration engine rather than a
 * second one of their own.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/interface'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const errors = []
const notFound = []
const checks = []

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
page.on('response', (r) => r.status() === 404 && notFound.push(r.url()))

const shot = async (name) => {
  await page.waitForTimeout(800)
  await page.screenshot({ path: join(OUT, name + '.png') })
}
const code = () => new URL(page.url()).searchParams.get('c')

/**
 * Wait for the configuration to reach the URL, rather than guess a timeout.
 *
 * The first version of this file asserted after a fixed 650 ms and reported
 * two options as broken. They were not: under the load of nine screenshots
 * and a camera move the round trip simply took longer than the guess, and the
 * assertion read the state from before the click. A test that fails on a slow
 * frame is a test that cannot be trusted when it passes.
 */
const settles = async (pred, ms = 4000) => {
  const until = Date.now() + ms
  for (;;) {
    if (pred(code() ?? '')) return true
    if (Date.now() > until) return false
    await page.waitForTimeout(80)
  }
}
const expect = (what, got, want) => {
  const ok = got === want
  checks.push(`${ok ? 'PASS' : 'FAIL'}  ${what}: ${got}${ok ? '' : ` (wanted ${want})`}`)
}

await page.goto('http://localhost:5175/', { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('[data-testid="options-panel"]', { timeout: 30000 })
await page.waitForTimeout(2600)
await shot('i01-desktop-default')

/* --- every pack card, and the URL that proves it reached the engine */
for (const id of ['starter', 'elite', 'pro']) {
  await page.click(`[data-testid="pack-choice"] [data-value="${id}"]`)
  await settles((c) => c.split('.')[0] === id)
  expect(`pack ${id}`, code()?.split('.')[0], id)
  await shot(`i02-pack-${id}`)
}

/* --- both running gear cards */
for (const id of ['skids', 'wheels']) {
  await page.click(`[data-testid="running-choice"] [data-value="${id}"]`)
  await settles((c) => c.split('.')[1] === id)
  expect(`running ${id}`, code()?.split('.')[1], id)
  await shot(`i03-running-${id}`)
}

/* --- every accessory card, on and off again.
 *
 * From a KNOWN state, and that detail cost an hour. Stepping Elite -> Pro
 * carries the options Elite was giving away across as explicit extras - the
 * documented rule in setPack, so a customer who steps down a pack does not
 * silently lose the kit they can see ticked. The pack loop above ends on Pro
 * having passed through Elite, so autoPopHole and solar were ALREADY on, and
 * a test that assumed a clean slate reported the app broken when it was doing
 * exactly what it says it does. */
await page.goto('http://localhost:5175/?c=pro.wheels', { waitUntil: 'networkidle' })
await page.waitForSelector('[data-testid="options-panel"]')
await page.waitForTimeout(2200)

for (const id of ['skirt', 'autoPopHole', 'largeDoor', 'solar', 'nestSlider']) {
  await page.click(`[data-testid="option-list"] [data-value="${id}"] input`)
  await settles((c) => c.includes(id))
  expect(`option ${id} on`, String((code() ?? '').includes(id)), 'true')
  await shot(`i04-option-${id}`)
  await page.click(`[data-testid="option-list"] [data-value="${id}"] input`)
  await settles((c) => !c.includes(id))
  expect(`option ${id} off`, String((code() ?? '').includes(id)), 'false')
}

/* --- a pack that INCLUDES options: those cards must read as included, and
       must not be togglable by the customer */
await page.click('[data-testid="pack-choice"] [data-value="elite"]')
await settles((c) => c.startsWith('elite'))
const solarCard = page.locator('[data-testid="option-list"] [data-value="solar"] input')
expect('elite: solar card disabled', String(await solarCard.isDisabled()), 'true')
await shot('i05-elite-included')

/* --- the summary, and German */
await page.click('[data-testid="open-summary"]')
await page.waitForSelector('[data-testid="summary"]')
await shot('i06-summary')
await page.click('[data-testid="summary-close"]')
await page.click('[data-testid="locale"] [data-value="de"]')
await page.waitForTimeout(600)
await shot('i07-german')
await page.click('[data-testid="open-summary"]')
await page.waitForSelector('[data-testid="summary"]')
await shot('i08-summary-german')
await page.click('[data-testid="summary-close"]')

/* --- interior mode still reachable from the new interface */
await page.click('[data-testid="view-presets"] [data-value="inside"]')
await page.waitForTimeout(1500)
await shot('i09-interior')
await page.close()

/* --- the phone */
const phone = await browser.newPage({ viewport: { width: 390, height: 844 } })
phone.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
phone.on('pageerror', (e) => errors.push(String(e)))
await phone.goto('http://localhost:5175/?c=pro.wheels', { waitUntil: 'networkidle' })
await phone.waitForSelector('[data-testid="options-panel"]')
await phone.waitForTimeout(2600)
await phone.screenshot({ path: join(OUT, 'm1-phone-collapsed.png') })

await phone.click('[data-testid="sheet-toggle"]')
await phone.waitForTimeout(1300)
await phone.screenshot({ path: join(OUT, 'm2-phone-open.png') })

await phone.click('[data-testid="option-list"] [data-value="skirt"] input')
await phone.waitForTimeout(700)
expect('phone: skirt reaches the engine', String(
  (new URL(phone.url()).searchParams.get('c') ?? '').includes('skirt'),
), 'true')
await phone.screenshot({ path: join(OUT, 'm3-phone-option.png') })

await phone.click('[data-testid="open-summary"]')
await phone.waitForSelector('[data-testid="summary"]')
await phone.screenshot({ path: join(OUT, 'm4-phone-summary.png') })
await phone.click('[data-testid="summary-close"]')

await phone.click('[data-testid="sheet-toggle"]')
await phone.waitForTimeout(900)
await phone.click('[data-testid="view-presets"] [data-value="inside"]')
await phone.waitForTimeout(1500)
await phone.screenshot({ path: join(OUT, 'm5-phone-interior.png') })

console.log(checks.join('\n'))
console.log('\nfailures:', checks.filter((c) => c.startsWith('FAIL')).length)
console.log('console errors:', errors.length ? errors : 'none')
console.log('404s:', notFound.length ? notFound : 'none')
await browser.close()

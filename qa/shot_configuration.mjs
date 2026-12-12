/**
 * Phase 08 validation: the configuration engine, the prices, the links.
 *
 *   node qa/shot_configuration.mjs     -> qa/configuration/*.png
 *
 * The pricing assertions read the TEXT the customer sees, not the state
 * behind it. A total that is honest in the store and misleading on the screen
 * is still misleading.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/configuration'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
const checks = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

const shot = async (n) => {
  await page.waitForTimeout(800)
  await page.screenshot({ path: join(OUT, n + '.png') })
}
const expect = (what, got, want) =>
  checks.push(`${got === want ? 'PASS' : 'FAIL'}  ${what}: ${got}${got === want ? '' : ` (wanted ${want})`}`)
const load = async (code) => {
  await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(2400)
}
const code = () => new URL(page.url()).searchParams.get('c')
const openSummary = async () => {
  await page.click('[data-testid="open-summary"]')
  await page.waitForSelector('[data-testid="summary"]')
  await page.waitForTimeout(500)
}
const closeSummary = () => page.click('[data-testid="summary-close"]')

/* ---------------------------------------------------- pricing edge cases */

// Everything priced: an exact figure, no qualifier, no on-request line.
await load('starter.skids')
await openSummary()
let total = (await page.locator('[data-testid="subtotal"]').innerText()).trim()
expect('all priced: exact figure', total, '€7,499')
expect(
  'all priced: no on-request line',
  String(await page.locator('[data-testid="on-request-note"]').count()),
  '0',
)
await shot('c1-all-priced')
await closeSummary()

// Some priced, some not: a floor, and the unpriced items named.
await load('pro.wheels.skirt')
await openSummary()
total = (await page.locator('[data-testid="subtotal"]').innerText()).trim()
expect('partly priced: shown as a floor', String(total.startsWith('from')), 'true')
expect('partly priced: figure still shown', String(total.includes('7,999')), 'true')
const named = await page.locator('[data-testid="on-request-note"]').innerText()
expect('partly priced: names the unpriced', String(named.includes('Predator skirt')), 'true')
await shot('c2-partly-priced')
await closeSummary()

// Nothing priced: words, never a zero.
await load('elite.wheels')
await openSummary()
total = (await page.locator('[data-testid="subtotal"]').innerText()).trim()
expect('nothing priced: says on request', total, 'on request')
expect('nothing priced: never shows a zero', String(/0/.test(total)), 'false')
await shot('c3-nothing-priced')

/* ------------------------------------------------- commercial conflicts */
const notes = page.locator('[data-testid="config-notes"] li')
const noteIds = async () => {
  const out = []
  for (const n of await notes.all()) out.push(await n.getAttribute('data-value'))
  return out
}
expect('capacity conflict shown', String((await noteIds()).includes('capacity')), 'true')
expect('price conflict shown', String((await noteIds()).includes('price')), 'true')
expect('window caveat shown', String((await noteIds()).includes('windows')), 'true')
const hens = await page.locator('[data-testid="summary"] dd').first().innerText()
expect('both capacity figures on the spec row', String(hens.includes('45 / 33')), 'true')
await shot('c4-notes')
await closeSummary()

// A dependency the data states and the configurator does not enforce.
await load('starter.skids.solar')
await openSummary()
expect(
  'solar without power is flagged, not blocked',
  String((await noteIds()).includes('requires:solar')),
  'true',
)
expect('and the configuration is still reachable', code(), 'starter.skids.solar')
await shot('c5-dependency')
await closeSummary()

/* ------------------------------------------------------------- sharing */
for (const want of ['pro.wheels', 'starter.skids', 'elite.wheels.largeDoor-skirt']) {
  await load(want)
  expect(`share URL restores ${want}`, code(), want)
}
/**
 * A malformed code must not throw. What it falls back TO is worth stating
 * precisely, because the comment in share.ts says "the default" and the
 * application is actually kinder than that: `configFromLocation() ?? loadLocal()`
 * means a broken link leaves the customer's own saved configuration alone, and
 * only lands on the default when there is nothing saved. Both paths are
 * asserted here rather than assuming one of them.
 */
await load('nonsense.rubbish.nope')
expect(
  'malformed link keeps the saved configuration',
  code(),
  'elite.wheels.largeDoor-skirt',
)
await shot('c6-malformed-link')

const fresh = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await fresh.goto('http://localhost:5175/?c=nonsense.rubbish.nope', {
  waitUntil: 'networkidle',
})
await fresh.waitForSelector('[data-testid="options-panel"]')
await fresh.waitForTimeout(2000)
expect(
  'malformed link in a fresh browser gives the default',
  new URL(fresh.url()).searchParams.get('c'),
  'pro.wheels',
)
await fresh.close()

// Copy, and say what was copied.
await load('pro.wheels.skirt')
await page.click('[data-testid="share"]')
await page.waitForTimeout(400)
const says = await page.locator('[data-testid="share-contains"]').innerText()
expect('share feedback names the code', String(says.includes('pro.wheels.skirt')), 'true')
await shot('c7-share-feedback')

/* ------------------------------------------------------------- feedback */
await page.click('[data-testid="reset"]')
await page.waitForTimeout(600)
const note = await page.locator('[data-testid="change-note"]').innerText()
expect('reset is announced as a reset', note, 'Configuration reset')
expect('reset returns the default', code(), 'pro.wheels')
await shot('c8-reset')

/* --------------------------------------------------------------- German */
await load('pro.wheels.skirt')
await page.click('[data-testid="locale"] [data-value="de"]')
await openSummary()
await shot('c9-german-summary')
const deNotes = await page.locator('[data-testid="config-notes"]').innerText()
expect('notes are translated', String(deNotes.includes('Der Hersteller nennt')), 'true')

console.log('\n' + checks.join('\n'))
console.log('\nfailures:', checks.filter((c) => c.startsWith('FAIL')).length)
console.log('console errors:', errors.length ? errors : 'none')
await browser.close()

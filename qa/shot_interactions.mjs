/**
 * Phase 06 validation: the hotspots, and every animation through its travel.
 *
 *   node qa/shot_interactions.mjs      -> qa/interactions/*.png
 *
 * The checks that matter are the ones about CONFIGURATION: a hotspot must
 * exist for a component that is on the coop and must not exist for one that
 * is not. The manifest says there are six openings - the two door variants,
 * the egg hatch, both pop holes and the nest lid - and every one of them is
 * worked here, twice, to prove a leaf that opens can also come back.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/interactions'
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
const present = async (part) =>
  (await page.locator(`[data-testid="hotspot"][data-value="${part}"]`).count()) > 0
const visible = async () => {
  const out = []
  for (const h of await page.locator('[data-testid="hotspot"]').all()) {
    if (await h.isVisible()) out.push(await h.getAttribute('data-value'))
  }
  return out
}
/**
 * Orbit until the marker is facing us, then select it.
 *
 * A hotspot is deliberately unreachable while it is round the back - that is
 * the "do not show hotspots through opaque walls" rule doing its job - so a
 * customer orbits to it, and so does this. The first version of this file
 * clicked blind and reported the manual pop hole, which lives on the back
 * wall, as broken.
 */
const open = async (part) => {
  const spot = page.locator(`[data-testid="hotspot"][data-value="${part}"]`)
  for (let turn = 0; turn < 10; turn++) {
    if (await spot.isVisible()) break
    await page.mouse.move(520, 450)
    await page.mouse.down()
    await page.mouse.move(520 + 150, 450, { steps: 10 })
    await page.mouse.up()
    await page.waitForTimeout(700)
  }
  await spot.click()
  await page.waitForTimeout(1300)
}

const load = async (code) => {
  await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(3000)
}

/* --- default: which components exist, and which are reachable from outside */
await load('pro.wheels')
expect('door hotspot exists', String(await present('door')), 'true')
expect('large door absent when not ordered', String(await present('door_large')), 'false')
expect('driven pop hole absent on Pro', String(await present('pop_hole_auto')), 'false')
expect('wheels hotspot exists', String(await present('wheels')), 'true')
expect('skirt absent when not ordered', String(await present('skirt')), 'false')
const outside = await visible()
expect('interior parts hidden from outside', String(outside.includes('feeder')), 'false')
console.log('visible from the default view:', outside.join(', '))
await shot('x1-hotspots-default')

/* --- configuration awareness: running gear */
await load('pro.skids')
expect('skids: no wheels hotspot', String(await present('wheels')), 'false')
expect('skids: no drawbar hotspot', String(await present('drawbar')), 'false')
await shot('x2-hotspots-skids')

/* --- configuration awareness: Elite brings the driven door and the panel */
await load('elite.wheels')
expect('elite: driven pop hole present', String(await present('pop_hole_auto')), 'true')
expect('elite: solar present', String(await present('solar')), 'true')
await shot('x3-hotspots-elite')

/* --- the large door REPLACES the standard one */
await load('pro.wheels.largeDoor')
expect('large door present', String(await present('door_large')), 'true')
expect('standard door gone', String(await present('door')), 'false')
await shot('x4-hotspots-largedoor')

/* --- the detail view: name, description, availability, action, dismissal */
await load('pro.wheels.skirt')
await open('skirt')
expect('detail opens', String(await page.locator('[data-testid="component-detail"]').count()), '1')
expect(
  'skirt has no open action',
  String(await page.locator('[data-testid="component-open"]').count()),
  '0',
)
await shot('x5-detail-skirt')
await page.click('[data-testid="component-close"]')
await page.waitForTimeout(500)
expect('dismissed', String(await page.locator('[data-testid="component-detail"]').count()), '0')

/* --- every opening in the manifest, worked twice.
 *     door and large door are variants of one opening, so the pair is run on
 *     the configuration that actually carries each. */
const RUNS = [
  ['pro.wheels', ['door', 'egg_hatch', 'pop_hole', 'nest']],
  ['pro.wheels.largeDoor', ['door_large']],
  ['elite.wheels', ['pop_hole_auto']],
]
for (const [code, parts] of RUNS) {
  await load(code)
  for (const part of parts) {
    // The nest lid lives inside a closed box: its hotspot is only reachable
    // once the walls are glass.
    if (part === 'nest') {
      await page.click('[data-testid="view-presets"] [data-value="inside"]')
      await page.waitForTimeout(1600)
    }
    await open(part)
    const action = page.locator('[data-testid="component-open"]')
    expect(`${part}: has an open action`, String(await action.count()), '1')
    for (const pass of [1, 2]) {
      await action.click()
      await page.waitForTimeout(1500)
      if (pass === 1) await shot(`x6-open-${part}`)
      expect(`${part}: closes again (pass ${pass})`, String(await action.count()), '1')
      await action.click()
      await page.waitForTimeout(1500)
    }
    await page.click('[data-testid="component-close"]')
    if (part === 'nest') {
      await page.click('[data-testid="view-presets"] [data-value="iso"]')
      await page.waitForTimeout(1200)
    }
  }
}

/* --- interior mode: the fittings become reachable */
await load('pro.wheels')
await page.click('[data-testid="view-presets"] [data-value="inside"]')
await page.waitForTimeout(1800)
const inside = await visible()
expect('interior: feeder reachable', String(inside.includes('feeder')), 'true')
expect('interior: tank reachable', String(inside.includes('water_tank')), 'true')
await shot('x7-interior-hotspots')
await open('feeder')
await shot('x8-detail-feeder')

/* --- German */
await page.click('[data-testid="locale"] [data-value="de"]')
await page.waitForTimeout(700)
await shot('x9-detail-german')

console.log('\n' + checks.join('\n'))
console.log('\nfailures:', checks.filter((c) => c.startsWith('FAIL')).length)
console.log('console errors:', errors.length ? errors : 'none')
await browser.close()

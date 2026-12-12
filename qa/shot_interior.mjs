/**
 * Phase 07 validation: the interior view.
 *
 *   node qa/shot_interior.mjs          -> qa/interior/*.png
 *
 * The check that matters most is the last one: leaving the interior view has
 * to restore the scene EXACTLY, not approximately. It is asserted by
 * screenshotting the exterior before and after and comparing the files, which
 * is the only way to catch a material that came back subtly wrong.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/interior'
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
  await page.waitForTimeout(900)
  await page.screenshot({ path: join(OUT, n + '.png') })
  return join(OUT, n + '.png')
}
const expect = (what, got, want) =>
  checks.push(`${got === want ? 'PASS' : 'FAIL'}  ${what}: ${got}${got === want ? '' : ` (wanted ${want})`}`)
const load = async (code) => {
  await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(2800)
}
const inside = () => page.click('[data-testid="view-presets"] [data-value="inside"]')
const spots = async () => {
  const out = []
  for (const h of await page.locator('[data-testid="hotspot"]').all()) {
    if (await h.isVisible()) out.push(await h.getAttribute('data-value'))
  }
  return out
}

/* --- every pack, in the interior */
for (const [code, label] of [
  ['starter.skids', 'i1-starter'],
  ['pro.wheels', 'i2-pro'],
  ['elite.wheels', 'i3-elite'],
]) {
  await load(code)
  await inside()
  await page.waitForTimeout(1800)
  const seen = await spots()
  expect(`${label}: nest reachable`, String(seen.includes('nest')), 'true')
  expect(`${label}: feeder reachable`, String(seen.includes('feeder')), 'true')
  expect(`${label}: roof taken off (no solar marker)`, String(seen.includes('solar')), 'false')
  await shot(label)
}

/* --- equipment that was not ordered must not appear */
await load('pro.wheels')
await inside()
await page.waitForTimeout(1600)
let seen = await spots()
expect('nest lever present as standard', String(seen.includes('nest_lever')), 'true')
expect('nest slider absent when not ordered', String(seen.includes('nest_slider')), 'false')

await load('pro.wheels.nestSlider')
await inside()
await page.waitForTimeout(1600)
seen = await spots()
expect('nest slider present when ordered', String(seen.includes('nest_slider')), 'true')
expect('hand lever replaced by the slider', String(seen.includes('nest_lever')), 'false')
await shot('i4-nest-slider')

/* --- a ghosted wall must not block interaction: the feeder is behind one */
await page.locator('[data-testid="hotspot"][data-value="feeder"]').click()
await page.waitForTimeout(1300)
expect(
  'click reaches a fitting behind glass',
  String(await page.locator('[data-testid="component-detail"]').count()),
  '1',
)
await shot('i5-feeder-detail')
await page.click('[data-testid="component-close"]')

/* --- the camera still works inside */
await page.mouse.move(520, 450)
await page.mouse.down()
await page.mouse.move(700, 480, { steps: 10 })
await page.mouse.up()
await page.waitForTimeout(900)
await shot('i6-after-orbit')
await page.click('[data-testid="reset-view"]')
await page.waitForTimeout(1300)

/* --- the nest lid animation, from inside */
await page.locator('[data-testid="hotspot"][data-value="nest"]').click()
await page.waitForTimeout(1300)
const action = page.locator('[data-testid="component-open"]')
expect('nest lid has an action inside', String(await action.count()), '1')
await action.click()
await page.waitForTimeout(1500)
await shot('i7-nest-lid-open')
await action.click()
await page.waitForTimeout(1500)
await page.click('[data-testid="component-close"]')

/* --- the exploded view, and that it is labelled */
await page.click('[data-testid="explode"]')
await page.waitForTimeout(2000)
expect(
  'exploded view is labelled illustrative',
  String(await page.locator('[data-testid="explode-note"]').count()),
  '1',
)
await shot('i8-exploded')
await page.click('[data-testid="explode"]')
await page.waitForTimeout(2000)

/* --- and the whole point: leaving restores the scene exactly */
await load('elite.wheels.skirt')
const before = await shot('i9-exterior-before')
await inside()
await page.waitForTimeout(1900)
await page.click('[data-testid="explode"]')
await page.waitForTimeout(1800)
await page.click('[data-testid="explode"]')
await page.waitForTimeout(1800)
await page.click('[data-testid="interior-exit"]')
await page.waitForTimeout(2600)
const after = await shot('i10-exterior-after')
const sum = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16)
expect('exterior restores exactly', sum(after), sum(before))

console.log('\n' + checks.join('\n'))
console.log('\nfailures:', checks.filter((c) => c.startsWith('FAIL')).length)
console.log('console errors:', errors.length ? errors : 'none')
await browser.close()

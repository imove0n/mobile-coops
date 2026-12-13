/**
 * Photorealism Phase 00: photograph the LIVE configurator, not the dev build.
 *
 *   node qa/photorealism/shoot_live.mjs            -> qa/photorealism/baseline/
 *   node qa/photorealism/shoot_live.mjs enhanced   -> qa/photorealism/enhanced/
 *
 * It drives the deployed app through its own controls - view presets, hotspot
 * selection, the wheel - so each close-up is framed the way a customer would
 * frame it. Component shots use the hotspots because selecting one moves the
 * camera to that part; no camera coordinates are typed in here.
 *
 * The configuration is the one in the supplied link, which carries the driven
 * pop hole, the large door and the nest slider - so every component on the
 * brief's list actually exists in the scene.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const WHICH = process.argv[2] ?? 'baseline'
const OUT = `c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/photorealism/${WHICH}`
mkdirSync(OUT, { recursive: true })

const SITE = process.env.COOP_URL ?? 'https://mobile-koops.vercel.app'
const CONFIG = 'pro.wheels.autoPopHole-largeDoor-nestSlider'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
// 1600x1000 at dpr 2: close-ups need the pixels, and the renderer caps at 2.
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

const shot = async (name) => {
  await page.waitForTimeout(900)
  await page.screenshot({ path: join(OUT, name + '.png') })
  console.log('shot', name)
}
const view = async (v) => {
  await page.click(`[data-testid="view-presets"] [data-value="${v}"]`)
  await page.waitForTimeout(1400)
}
/** OrbitControls maps a drag of clientHeight pixels to 2*PI of azimuth. */
const orbit = async (degrees) => {
  const px = Math.round((degrees / 360) * 1000)
  await page.mouse.move(700, 500)
  await page.mouse.down()
  for (let i = 0; i < 12; i++) {
    await page.mouse.move(700 + (px * (i + 1)) / 12, 500)
    await page.waitForTimeout(16)
  }
  await page.mouse.up()
  await page.waitForTimeout(900)
}
/** Select a component: the app moves the camera to it and names it. */
const pick = async (part, zoom = 0) => {
  const spot = page.locator(`[data-testid="hotspot"][data-value="${part}"]`)
  for (let turn = 0; turn < 10 && !(await spot.isVisible()); turn++) await orbit(36)
  if (!(await spot.isVisible())) return false
  await spot.click()
  await page.waitForTimeout(1500)
  if (zoom) {
    await page.mouse.move(700, 500)
    await page.mouse.wheel(0, zoom)
    await page.waitForTimeout(900)
  }
  return true
}
const deselect = async () => {
  const close = page.locator('[data-testid="component-close"]')
  if (await close.count()) await close.click()
  await page.waitForTimeout(400)
}

await page.goto(`${SITE}/?c=${CONFIG}`, { waitUntil: 'networkidle', timeout: 90000 })
await page.waitForSelector('[data-testid="options-panel"]', { timeout: 60000 })
await page.waitForTimeout(4000)

/* ---------------------------------------------------- the whole machine */
await shot('01-default-exterior')
await view('front');  await shot('02-front')
await orbit(180);     await shot('03-rear')
await view('side');   await shot('04-left-side')
await orbit(180);     await shot('05-right-side')
await view('iso');    await shot('06-three-quarter')
await view('top');    await shot('07-roof')
await view('iso')

/* ------------------------------------------------------- running gear */
if (await pick('wheels', -300)) await shot('08-wheels')
await deselect()
if (await pick('skids', -250)) await shot('09-chassis-skids')
await deselect()
if (await pick('drawbar', -200)) await shot('10-drawbar')
await deselect()

/* ----------------------------------------------------------- openings */
if (await pick('door_large', -250)) await shot('11-access-door')
await deselect()
if (await pick('egg_hatch', -350)) await shot('12-egg-hatch')
await deselect()
if (await pick('pop_hole', -350)) await shot('13-manual-pop-hole')
await deselect()
if (await pick('pop_hole_auto', -350)) await shot('14-powered-pop-hole')
await deselect()

/* ----------------------------------------------------------- interior */
await page.click('[data-testid="reset-view"]')
await page.waitForTimeout(1200)
await view('inside')
await shot('15-interior')
if (await pick('nest', -200)) await shot('16-nest')
await deselect()
if (await pick('feeder', -250)) await shot('17-feeder')
await deselect()
if (await pick('water_tank', -250)) await shot('18-water-system')
await deselect()

/* --------------------------------------------------------- mechanics */
await view('iso')
await page.click('[data-testid="reset-view"]')
await page.waitForTimeout(1200)
await page.click('[data-testid="open-all"]')
await page.waitForTimeout(2000)
await shot('19-all-open')
await page.click('[data-testid="open-all"]')
await page.waitForTimeout(2000)
await shot('20-all-closed')

console.log('\nconsole errors:', errors.length ? errors : 'none')
await browser.close()

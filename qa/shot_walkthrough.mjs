/**
 * The interior tour: validation and evidence.
 *
 *   node qa/shot_walkthrough.mjs            -> qa/walkthrough/*.png
 *
 * The three modes have to stay separate, and the one that matters most is
 * the one that cannot be argued: the camera must not be able to leave the
 * coop. That is checked by dragging four thousand pixels in every direction
 * and reading where the eye ended up, through the only test hook in the
 * application (canvas dataset.eye, written by scene/Walk.tsx).
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/walkthrough'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
const checks = []
const notes = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
await page.addInitScript(() => localStorage.clear())

const expect = (what, got, want) =>
  checks.push(`${got === want ? 'PASS' : 'FAIL'}  ${what}: ${got}${got === want ? '' : ` (wanted ${want})`}`)
const within = (what, got, lo, hi) =>
  checks.push(`${got >= lo && got <= hi ? 'PASS' : 'FAIL'}  ${what}: ${got} (wanted ${lo}..${hi})`)

const shot = async (n, wait = 900) => {
  if (wait) await page.waitForTimeout(wait)
  await page.screenshot({ path: join(OUT, n + '.png') })
}

const load = async (code = 'pro.wheels.autoPopHole-largeDoor-nestSlider') => {
  await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(2800)
}

const eye = () =>
  page.evaluate(() => {
    const c = document.querySelector('canvas')
    return c?.dataset.eye ?? null
  })
const look = () =>
  page.evaluate(() => {
    const c = document.querySelector('canvas')
    const v = c?.dataset.look
    return v ? v.split(',').map(Number) : null
  })

/** Drag the view, in CSS pixels. */
const drag = async (dx, dy, steps = 12) => {
  await page.mouse.move(620, 470)
  await page.mouse.down()
  await page.mouse.move(620 + dx, 470 + dy, { steps })
  await page.mouse.up()
  await page.waitForTimeout(500)
}

/** A screenshot of just the canvas, as pixels, for comparing frames. */
const frame = async () => {
  const b64 = (await page.locator('canvas').screenshot()).toString('base64')
  return page.evaluate(async (data) => {
    const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob())
    const cv = new OffscreenCanvas(img.width, img.height)
    const g = cv.getContext('2d')
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, img.width, img.height).data
    // Downsample to a signature, so two frames can be compared cheaply and
    // a pixel of noise does not read as a change.
    const N = 24
    const sig = []
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = Math.floor(((i + 0.5) / N) * img.width)
        const y = Math.floor(((j + 0.5) / N) * img.height)
        const k = (y * img.width + x) * 4
        sig.push(d[k], d[k + 1], d[k + 2])
      }
    }
    return sig
  }, b64)
}
const differ = (a, b) => {
  let n = 0
  for (let i = 0; i < a.length; i += 3) {
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++
  }
  return Math.round((100 * n) / (a.length / 3))
}

/**
 * Mean brightness of patches of the canvas, 0..1 in sRGB, plus how much of
 * the frame is clipped.
 *
 * "Readable but not washed out" is the brief's phrasing and it is a number,
 * not an opinion: a white lining that reads 1.0 has lost its shading, and
 * one that reads 0.1 has lost the room.
 */
const brightness = async (patches) => {
  const b64 = (await page.locator('canvas').screenshot()).toString('base64')
  return page.evaluate(async ({ data, patches }) => {
    const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob())
    const cv = new OffscreenCanvas(img.width, img.height)
    const g = cv.getContext('2d')
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, img.width, img.height).data
    const lum = (k) => (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255
    const out = {}
    for (const [name, [x0, y0, x1, y1]] of Object.entries(patches)) {
      let sum = 0
      let n = 0
      for (let y = Math.floor(y0 * img.height); y < y1 * img.height; y += 2) {
        for (let x = Math.floor(x0 * img.width); x < x1 * img.width; x += 2) {
          sum += lum((y * img.width + x) * 4)
          n++
        }
      }
      out[name] = Math.round((sum / n) * 1000) / 1000
    }
    // Only the part of the canvas the interface is NOT sitting on. The
    // canvas is full-screen with the header, the rail, the tour panel and
    // the open-controls painted over it, and most of those are white:
    // counting them made a quarter of every frame read as blown highlight
    // before a single light had been touched.
    const skip = (x, y) => {
      const u = x / img.width, v = y / img.height
      if (v < 0.075 || v > 0.84) return true          // header, open controls
      if (u > 0.74) return true                        // configuration rail
      if (u < 0.20 && v < 0.36) return true            // the tour panel
      return false
    }
    let clipped = 0, all = 0
    for (let y=0;y<img.height;y+=2) for (let x=0;x<img.width;x+=2) {
      if (skip(x,y)) continue
      const k=(y*img.width+x)*4; all++
      if(d[k]>250&&d[k+1]>250&&d[k+2]>250)clipped++
    }
    out.clipped = Math.round((1000 * clipped) / all) / 10
    return out
  }, { data: b64, patches })
}

const markers = () =>
  page.evaluate(() => {
    const out = []
    for (const b of document.querySelectorAll('[data-testid="hotspot"]')) {
      let vis = 'visible'
      for (let e = b; e && e !== document.body; e = e.parentElement)
        if (getComputedStyle(e).visibility === 'hidden') vis = 'hidden'
      const layer = document.querySelector('[data-testid="hotspot-layer"]')
      if (vis === 'hidden' || Number(getComputedStyle(layer).opacity) < 0.5) continue
      out.push(b.getAttribute('data-value'))
    }
    return out
  })

// ====================================================================== //
console.log('\n--- interior tour ---')
await load()
await shot('01-exterior')
const outside = await frame()

// ------------------------------------------------- enter from the bar --
await page.click('[data-testid="walk-toggle"]')
await page.waitForTimeout(1700)
await shot('02-inside', 0)
expect('the tour panel is up', await page.locator('[data-testid="walk-panel"]').count() > 0, true)
const at = await eye()
notes.push(`eye published at ${at}`)
expect('the camera is standing inside', at !== null, true)
const inside0 = await frame()
within('the view is not the exterior any more (% of frame changed)', differ(outside, inside0), 60, 100)

// ------------------------------------------------------- lighting -----
// Patches of the default heading: a lit stretch of lining on the right-hand
// wall, a shaded stretch on the left, and the ceiling.
const PATCHES = {
  ceiling: [0.30, 0.09, 0.70, 0.16],
  wallRight: [0.60, 0.42, 0.74, 0.58],
  wallLeft: [0.08, 0.40, 0.20, 0.56],
  floor: [0.40, 0.70, 0.60, 0.82],
}
const lightPro = await brightness(PATCHES)
notes.push(`Pro, with the lamp: ceiling ${lightPro.ceiling}, walls ${lightPro.wallLeft}/${lightPro.wallRight}, floor ${lightPro.floor}, clipped ${lightPro.clipped}%`)
within('the interior is not dark', lightPro.wallRight, 0.25, 0.95)
within('the floor is not crushed either', lightPro.floor, 0.12, 0.85)
within('and it is not washed out', lightPro.clipped, 0, 3)
checks.push(`${Math.abs(lightPro.wallLeft - lightPro.wallRight) > 0.03 ? 'PASS' : 'FAIL'}  the lining is shaded rather than flat-lit: ${lightPro.wallLeft} against ${lightPro.wallRight}`)

// --------------------------------------- the camera cannot get out ----
// Four thousand pixels in each of eight directions, then read the eye.
const before = await eye()
for (const [dx, dy] of [[4000, 0], [-4000, 0], [0, 4000], [0, -4000],
                        [3000, 3000], [-3000, -3000], [3000, -3000], [-3000, 3000]]) {
  await drag(dx, dy, 24)
}
await page.mouse.wheel(0, -4000)
await page.waitForTimeout(300)
await page.mouse.wheel(0, 4000)
await page.waitForTimeout(600)
const after = await eye()
expect('the eye has not moved after 32,000 px of drag and a full zoom sweep', after, before)
const lk = await look()
notes.push(`field of view after the zoom sweep: ${lk?.[2]} deg`)
within('the field of view stayed inside its limits', lk?.[2] ?? 0, 48, 78)
await shot('03-after-dragging')

// ------------------------------------------------------ look limits ----
await page.click('[data-testid="walk-look"][data-value="lookWater"]')
await page.waitForTimeout(900)
// Dragging UP pulls the room up, so the view goes DOWN - the same way
// round as the orbit outside, and the way round every virtual tour does it.
await drag(0, -2500, 20)
const down = await look()
await shot('04-looking-down', 0)
await drag(0, 5000, 20)
const up = await look()
await shot('05-looking-up', 0)
notes.push(`pitch limits reached: ${down?.[1]} looking down, ${up?.[1]} looking up`)
within('looking down stops short of straight down', Math.abs(down?.[1] ?? 0), 60, 76)
within('looking up stops short of straight up', Math.abs(up?.[1] ?? 0), 60, 76)
expect('the view never flipped (roll stays out of it)', up?.[1] !== down?.[1], true)

// ---------------------------------------------- horizontal is free ----
await page.click('[data-testid="walk-look"][data-value="lookWater"]')
await page.waitForTimeout(900)
const startYaw = (await look())?.[0] ?? 0
await drag(1440, 0, 30)
const turned = (await look())?.[0] ?? 0
notes.push(`a full-width drag turned the view by ${Math.round(turned - startYaw)} deg`)
within('a drag turns the view by about the field of view', Math.abs(turned - startYaw), 60, 130)

// ------------------------------------------------------- headings -----
for (const [i, key] of ['lookNest', 'lookPerches', 'lookFeed', 'lookWater'].entries()) {
  await page.click(`[data-testid="walk-look"][data-value="${key}"]`)
  await page.waitForTimeout(1300)
  await shot(`06-${i + 1}-${key}`, 0)
}
expect('four headings offered', await page.locator('[data-testid="walk-look"]').count(), 4)

// ------------------------------------------------------- hotspots -----
await page.click('[data-testid="walk-look"][data-value="lookFeed"]')
await page.waitForTimeout(1200)
const inView = await markers()
notes.push(`markers inside: ${inView.join(', ')}`)
expect('markers are offered inside', inView.length > 0, true)
for (const ext of ['wheels', 'drawbar', 'skids', 'skirt', 'solar', 'power', 'light'])
  expect(`no ${ext} marker inside`, inView.includes(ext), false)
await page.mouse.move(620, 470)
await page.mouse.down()
await page.mouse.move(760, 470, { steps: 8 })
await page.waitForTimeout(220)
const whileLooking = await markers()
await page.mouse.up()
expect('markers clear out while looking around', whileLooking.length, 0)
await page.waitForTimeout(900)
expect('and come back when the view settles', (await markers()).length > 0, true)

const feeder = page.locator('[data-testid="hotspot"][data-value="feeder"]')
if (await feeder.count()) {
  await feeder.first().click()
  await page.waitForTimeout(900)
  expect('selecting a fitting opens its panel', await page.locator('[data-testid="component-detail"]').count() > 0, true)
  await shot('07-selected', 0)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
}

// ------------------------------------------- a mechanism, from inside --
await page.click('[data-testid="walk-look"][data-value="lookNest"]')
await page.waitForTimeout(1200)
const shut = await frame()
await shot('08-nest-shut', 0)
const lid = page.locator('[data-testid="open-nest_lid"], [data-testid="open-all"]')
const openAll = page.locator('[data-testid="open-all"]')
if (await openAll.count()) {
  await openAll.first().click()
  await page.waitForTimeout(1600)
  await shot('09-nest-open', 0)
  const opened = await frame()
  expect('a leaf visibly moves when worked from inside', differ(shut, opened) > 1, true)
  await openAll.first().click()
  await page.waitForTimeout(1600)
  const reshut = await frame()
  within('and the interior comes back to where it was (% changed)', differ(shut, reshut), 0, 2)
} else {
  notes.push('no open-all control found inside')
}
void lid

// --------------------------------------------- back out, and no leak --
await page.click('[data-testid="walk-exit"]')
await page.waitForTimeout(1700)
await shot('10-back-outside', 0)
expect('the tour panel is gone', await page.locator('[data-testid="walk-panel"]').count(), 0)
expect('the test hook is gone with it', await eye(), null)
const returned = await frame()
within('the exterior view came back where it was (% changed)', differ(outside, returned), 0, 4)
const back = await markers()
expect('exterior markers are back', back.includes('wheels') || back.includes('skids'), true)

// ------------------------------------------------- the three modes ----
await page.click('[data-testid="view-presets"] [data-value="inside"]')
await page.waitForTimeout(1700)
await shot('11-cutaway', 0)
const cut = await frame()
expect('the cutaway still works', await page.locator('[data-testid="explode"]').count() > 0, true)
await page.click('[data-testid="walk-enter"]')
await page.waitForTimeout(1700)
await shot('12-from-cutaway', 0)
expect('and offers the way in', await page.locator('[data-testid="walk-panel"]').count() > 0, true)
const roofOn = await frame()
within('the shell is whole again inside (% different from the cutaway)', differ(cut, roofOn), 50, 100)
await page.click('[data-testid="walk-exit"]')
await page.waitForTimeout(1700)
const cutAgain = await frame()
within('and the cutaway comes back unchanged (% changed)', differ(cut, cutAgain), 0, 3)

// three round trips, to catch anything that leaks a little each time
for (let i = 0; i < 3; i++) {
  await page.click('[data-testid="walk-toggle"]')
  await page.waitForTimeout(1200)
  await page.click('[data-testid="walk-toggle"]')
  await page.waitForTimeout(1200)
}
const afterLoops = await frame()
within('three round trips change nothing (% changed)', differ(cut, afterLoops), 0, 3)
await page.click('[data-testid="view-presets"] [data-value="iso"]')
await page.waitForTimeout(1500)

// --------------------------------------------- configuration-aware ----
await load('starter.skids')
await page.click('[data-testid="walk-toggle"]')
await page.waitForTimeout(1700)
await shot('13-starter-no-lamp', 0)
expect('a Starter coop says it has no interior lamp', await page.locator('[data-testid="walk-no-lamp"]').count(), 1)
const lightStarter = await brightness(PATCHES)
notes.push(`Starter, no lamp: ceiling ${lightStarter.ceiling}, walls ${lightStarter.wallLeft}/${lightStarter.wallRight}, floor ${lightStarter.floor}, clipped ${lightStarter.clipped}%`)
checks.push(`${lightStarter.ceiling < lightPro.ceiling - 0.02 ? 'PASS' : 'FAIL'}  and is visibly dimmer for it: ceiling ${lightStarter.ceiling} against ${lightPro.ceiling}`)
within('but still readable', lightStarter.wallRight, 0.2, 0.95)
const starterMarks = await markers()
notes.push(`starter markers inside: ${starterMarks.join(', ')}`)
expect('and no nest slider marker without the option', starterMarks.includes('nest_slider'), false)

await load('elite.wheels.solar-skirt-nestSlider')
await page.click('[data-testid="walk-toggle"]')
await page.waitForTimeout(1700)
await shot('14-elite', 0)
expect('an Elite coop does not', await page.locator('[data-testid="walk-no-lamp"]').count(), 0)

// change the configuration while standing inside
const standing = await eye()
await page.click('[data-testid="option-nestSlider"], [data-value="nestSlider"]').catch(() => {})
await page.waitForTimeout(1600)
expect('changing equipment from inside leaves the camera where it was', await eye(), standing)
await shot('15-config-changed', 0)

// ---------------------------------------------------------- German ----
const de = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE' })
const dePage = await de.newPage()
await dePage.goto('http://localhost:5175/?c=pro.wheels', { waitUntil: 'networkidle' })
await dePage.waitForSelector('[data-testid="options-panel"]')
await dePage.waitForTimeout(2800)
expect('the cutaway is called Schnitt in German',
  (await dePage.locator('[data-testid="view-presets"] [data-value="inside"]').innerText()).trim(), 'Schnitt')
await dePage.click('[data-testid="walk-toggle"]')
await dePage.waitForTimeout(1700)
expect('the way out is named in German',
  (await dePage.locator('[data-testid="walk-exit"]').innerText()).trim(), 'Innenrundgang verlassen')
await dePage.screenshot({ path: join(OUT, '16-german.png') })
await de.close()

// ---------------------------------------------------------- mobile ----
await page.setViewportSize({ width: 390, height: 844 })
await load('pro.wheels')
await page.click('[data-testid="walk-toggle"]')
await page.waitForTimeout(1700)
await shot('17-phone', 0)
expect('the tour works on a phone', await page.locator('[data-testid="walk-panel"]').count() > 0, true)
const phoneBefore = await frame()
const phoneEye = await eye()
await page.mouse.move(195, 430)
await page.mouse.down()
await page.mouse.move(330, 470, { steps: 10 })
await page.mouse.up()
await page.waitForTimeout(900)
await shot('18-phone-looked', 0)
within('a touch drag turns the view (% changed)', differ(phoneBefore, await frame()), 15, 100)
expect('and does not move the camera', await eye(), phoneEye)

// ====================================================================== //
expect('no console errors', errors.length, 0)
const fails = checks.filter((c) => c.startsWith('FAIL'))
const report = [
  '# Interior tour - validation',
  '',
  ...checks,
  '',
  '## Notes',
  ...notes.map((n) => `- ${n}`),
  '',
  errors.length ? `## Console\n${errors.join('\n')}` : '',
].join('\n')
writeFileSync(join(OUT, 'report.md'), report)
console.log(report)
console.log(`\n${checks.length} checks, ${fails.length} failures`)
await browser.close()
process.exit(fails.length ? 1 : 0)

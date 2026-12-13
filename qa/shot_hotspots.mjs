/**
 * Hotspot phase validation: what the markers do while the camera is moving,
 * and where they are when it stops.
 *
 *   node qa/shot_hotspots.mjs after     -> qa/hotspots/after/*.png
 *   node qa/shot_hotspots.mjs before    -> qa/hotspots/before/*.png
 *
 * The measurement that matters is CHASE: how far the marker the customer can
 * see is from the position the projection actually computed for it, in CSS
 * pixels, while the model is being spun.
 *
 * It is read without instrumenting the application. `element.style.transform`
 * is the value the frame loop WROTE - the truth, this frame. `getComputedStyle
 * (element).transform` is the value the browser is DRAWING, which is the same
 * number unless a CSS transition is interpolating towards it. The gap between
 * them is the chase, exactly, in the units the eye sees it in.
 *
 * A "before" run works against a build that has no toggle and no overlap
 * resolution; those checks are skipped rather than failed, and the file says
 * which ones were skipped.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const MODE = process.argv[2] === 'before' ? 'before' : 'after'
const ROOT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/hotspots'
const OUT = join(ROOT, MODE)
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
// Every scenario starts from the URL and nothing else. The app falls back to
// the SAVED configuration when a code will not parse - correct behaviour,
// documented in logic/share.ts, and a trap for a harness that reuses a tab:
// the first bad code I wrote here ("start.skids", when the pack is
// "starter") silently reran the previous scenario and reported the app
// broken for showing wheels on a skid build.
await page.addInitScript(() => localStorage.clear())
const errors = []
const checks = []
const notes = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

const expect = (what, got, want) =>
  checks.push(
    `${got === want ? 'PASS' : 'FAIL'}  ${what}: ${got}${got === want ? '' : ` (wanted ${want})`}`,
  )
const atMost = (what, got, limit) =>
  checks.push(`${got <= limit ? 'PASS' : 'FAIL'}  ${what}: ${got} (limit ${limit})`)
const skip = (what, why) => checks.push(`SKIP  ${what}: ${why}`)

const shot = async (n, settle = 700) => {
  if (settle) await page.waitForTimeout(settle)
  await page.screenshot({ path: join(OUT, n + '.png') })
}

const load = async (code = 'pro.wheels.autoPopHole-largeDoor-nestSlider') => {
  await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(2600)
}

/**
 * How far every marker on screen is being drawn from where it was computed.
 *
 * Returns the worst offender in CSS pixels. Both builds position the marker
 * with a translate on an element, so the same read works on either; the
 * "before" build puts it on the <button> itself, the "after" build on a
 * wrapper around it, so the selector asks for whichever element carries an
 * inline transform.
 */
const positions = () =>
  page.evaluate(() => {
    /**
     * The written position and the drawn one, for every marker on screen.
     *
     * `element.style.transform` is what the frame loop WROTE this frame.
     * `getComputedStyle(element).transform` is the matrix the browser is
     * DRAWING, which is the same thing unless a CSS transition is
     * interpolating towards it.
     *
     * The two cannot be subtracted directly, because both builds also carry
     * a `translate(-50%, -50%)` that centres the marker on its point and
     * that the computed matrix has already resolved to pixels. So the
     * written value is read out of the translate3d with a regex - a
     * percentage is not parseable by DOMMatrix - and the constant offset
     * between the two is measured once while the camera is still. Identical
     * arithmetic for both builds; neither is flattered.
     */
    const out = []
    for (const el of document.querySelectorAll('*')) {
      const inline = el.style?.transform
      if (!inline || !inline.includes('translate3d')) continue
      const m = inline.match(/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/)
      if (!m) continue
      let vis = 'visible'
      for (let e = el; e && e !== document.body; e = e.parentElement)
        if (getComputedStyle(e).visibility === 'hidden') vis = 'hidden'
      if (vis === 'hidden') continue
      const c = new DOMMatrixReadOnly(getComputedStyle(el).transform)
      const btn = el.matches('[data-testid="hotspot"]')
        ? el
        : el.querySelector('[data-testid="hotspot"]')
      if (!btn) continue
      out.push({
        id: btn.getAttribute('data-value'),
        wx: Number(m[1]),
        wy: Number(m[2]),
        dx: c.m41,
        dy: c.m42,
      })
    }
    return out
  })

/** The constant (-50%, -50%) each build bakes in, measured while still. */
let centreOffset = new Map()
const calibrate = async () => {
  centreOffset = new Map(
    (await positions()).map((p) => [p.id, [p.dx - p.wx, p.dy - p.wy]]),
  )
}

/** How far the worst marker is being drawn from where it was computed. */
const chase = async () => {
  let worst = 0
  let where = ''
  for (const p of await positions()) {
    const o = centreOffset.get(p.id)
    if (!o) continue
    const gap = Math.hypot(p.dx - p.wx - o[0], p.dy - p.wy - o[1])
    if (gap > worst) {
      worst = gap
      where = p.id
    }
  }
  return { worst: Math.round(worst * 10) / 10, where }
}

/** Markers the customer can actually see and press. */
const liveMarkers = () =>
  page.evaluate(() => {
    const out = []
    const layer = document.querySelector('[data-testid="hotspot-layer"]')
    const layerOpacity = layer ? Number(getComputedStyle(layer).opacity) : 1
    for (const b of document.querySelectorAll('[data-testid="hotspot"]')) {
      const r = b.getBoundingClientRect()
      const style = getComputedStyle(b)
      // The position element is an ancestor in the new build and the button
      // itself in the old one; walk up for the visibility that was set.
      let vis = 'visible'
      for (let e = b; e && e !== document.body; e = e.parentElement) {
        if (getComputedStyle(e).visibility === 'hidden') vis = 'hidden'
      }
      if (vis === 'hidden' || layerOpacity < 0.5 || r.width === 0) continue
      // Read the POSITION, not the button's box.
      //
      // A marker under the pointer opens its name, which makes its box three
      // times wider and moves the centre of that box away from the point the
      // overlap resolver placed. Measuring the box therefore reported two
      // markers 31 px apart that the resolver had put 60 apart, and the first
      // version of this file called that a failure of the application.
      let px = r.x + r.width / 2
      let py = r.y + r.height / 2
      for (let e = b; e && e !== document.body; e = e.parentElement) {
        const inline = e.style?.transform
        const mt = inline && inline.match(/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/)
        if (mt) {
          const host = document.querySelector('[data-testid="hotspot-layer"]')
          const o = host ? host.getBoundingClientRect() : { x: 0, y: 0 }
          px = o.x + Number(mt[1])
          py = o.y + Number(mt[2])
          break
        }
      }
      out.push({
        id: b.getAttribute('data-value'),
        x: px,
        y: py,
        w: Math.round(r.width),
        clickable: style.pointerEvents !== 'none',
      })
    }
    return { layerOpacity, markers: out }
  })

/**
 * Poll until the markers have gone, or give up.
 *
 * They are meant to fade over 80-120 ms, so a single read taken the
 * microsecond after a wheel event is reading through the fade, not past it.
 * Returns how long it took, in ms, or -1.
 */
const waitGone = async (budget = 500) => {
  const t0 = Date.now()
  while (Date.now() - t0 < budget) {
    if ((await liveMarkers()).markers.length === 0) return Date.now() - t0
    await page.waitForTimeout(25)
  }
  return -1
}

/** Press, move, and sample while the pointer is still down. */
const dragSample = async (dx, samples = 4) => {
  const worst = []
  await page.mouse.move(560, 460)
  await page.mouse.down()
  for (let i = 0; i < samples; i++) {
    await page.mouse.move(560 + (dx * (i + 1)) / samples, 460, { steps: 3 })
    worst.push(await chase())
  }
  return worst
}

// ====================================================================== //
console.log(`\n--- ${MODE} ---`)
await load()
await shot('01-idle')

const idle = await liveMarkers()
expect('markers visible when the camera is still', idle.markers.length > 0, true)
notes.push(`idle markers: ${idle.markers.map((m) => m.id).join(', ')}`)
notes.push(`marker size: ${idle.markers[0]?.w ?? '?'} px`)

await calibrate()

// ---------------------------------------------------- chase, mid-drag --
// The sequence the brief asks for: pressed, a fade later, mid-rotation,
// still drifting under damping, and stopped. The drag is deliberately a
// modest 150 px so the coop is still framed sensibly at the end of it.
const during = []
await page.mouse.move(560, 460)
await page.mouse.down()
await page.mouse.move(600, 460, { steps: 3 })
during.push(await chase())
await page.screenshot({ path: join(OUT, '02a-pressed.png') })
await page.waitForTimeout(140)
await page.mouse.move(650, 460, { steps: 4 })
during.push(await chase())
await page.screenshot({ path: join(OUT, '02b-faded.png') })
await page.mouse.move(710, 462, { steps: 6 })
during.push(await chase())
await page.mouse.move(760, 464, { steps: 6 })
during.push(await chase())
await page.screenshot({ path: join(OUT, '02c-mid-drag.png') })
const worstChase = Math.max(...during.map((d) => d.worst))
notes.push(`chase per sample: ${during.map((d) => `${d.worst}px`).join(' ')}`)
const mid = await liveMarkers()
await page.mouse.up()

atMost('chase between drawn and computed position, mid-drag (px)', worstChase, MODE === 'after' ? 0.6 : 9999)
expect('markers out of the way while dragging', mid.markers.length, 0)

// ------------------------------------------- still hidden under damping --
// The pointer is up; drei's OrbitControls has damping on by default, so the
// camera is still moving. This is the case the `end` event gets wrong.
await page.waitForTimeout(60)
await page.screenshot({ path: join(OUT, '03-damping.png') })
const damping = await liveMarkers()
if (MODE === 'after') expect('still hidden while damping runs on', damping.markers.length, 0)
else notes.push(`before: ${damping.markers.length} markers up 60 ms after the pointer lifted`)

// ---------------------------------------------------------- after settle --
await page.waitForTimeout(900)
await shot('04-settled', 0)
const settled = await liveMarkers()
expect('markers come back once the camera stops', settled.markers.length > 0, true)
expect('and are clickable again', settled.markers.every((m) => m.clickable), true)

// ------------------------------------------------------------- overlap --
const closest = (ms) => {
  let best = Infinity
  for (let i = 0; i < ms.length; i++)
    for (let j = i + 1; j < ms.length; j++)
      best = Math.min(best, Math.hypot(ms[i].x - ms[j].x, ms[i].y - ms[j].y))
  return ms.length < 2 ? Infinity : Math.round(best)
}
notes.push(`closest pair, settled: ${closest(settled.markers)} px across ${settled.markers.length} markers`)
if (MODE === 'after')
  checks.push(
    `${closest(settled.markers) >= 36 ? 'PASS' : 'FAIL'}  no two markers closer than 36 px: ${closest(settled.markers)}`,
  )
else skip('no two markers closer than 36 px', 'no overlap resolution in this build')

// Orbit through a full turn and check the separation holds at every stop.
let worstPair = Infinity
for (let turn = 0; turn < 8; turn++) {
  await page.mouse.move(560, 460)
  await page.mouse.down()
  await page.mouse.move(560 + 60, 460, { steps: 6 })
  await page.mouse.up()
  await page.mouse.move(60, 820)
  await page.waitForTimeout(700)
  const m = await liveMarkers()
  worstPair = Math.min(worstPair, closest(m.markers))
}
notes.push(`closest pair over a full turn: ${worstPair} px`)
if (MODE === 'after') checks.push(`${worstPair >= 36 ? 'PASS' : 'FAIL'}  separation holds all the way round: ${worstPair} px`)
else skip('separation holds all the way round', 'no overlap resolution in this build')
await shot('05-turned')

// ------------------------------------------------------ zoom and pinch --
await load()
await page.mouse.move(560, 460)
await page.mouse.wheel(0, -260)
const zoomGone = await waitGone(500)
await page.screenshot({ path: join(OUT, '06-zoom.png') })
notes.push(`wheel zoom: markers cleared after ${zoomGone} ms`)
if (MODE === 'after')
  checks.push(`${zoomGone >= 0 && zoomGone <= 400 ? 'PASS' : 'FAIL'}  the wheel hides them too, with no pointer event to go on: ${zoomGone} ms`)
else notes.push(`before: markers never cleared during a wheel zoom (${zoomGone})`)
await page.waitForTimeout(900)
expect('and they return after the zoom settles', (await liveMarkers()).markers.length > 0, true)

// ------------------------------------------------------------- toggle --
await load()
const toggle = page.locator('[data-testid="hotspot-toggle"]')
if (await toggle.count()) {
  // The app follows the browser's language (i18n/index.ts), and headless
  // Chrome asks for English here, so German is checked in its own context
  // rather than asserted as a default the application never promised.
  expect('toggle is labelled in English for an English browser', await toggle.getAttribute('aria-label'), 'Hide components')
  await toggle.click()
  await page.waitForTimeout(500)
  await shot('07-toggled-off', 0)
  expect('no markers at all when switched off', await page.locator('[data-testid="hotspot"]').count(), 0)
  // Rotation must still work with the markers away.
  await page.mouse.move(560, 460)
  await page.mouse.down()
  await page.mouse.move(760, 460, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(800)
  expect('still no markers after rotating with them off', await page.locator('[data-testid="hotspot"]').count(), 0)
  await toggle.click()
  await page.waitForTimeout(900)
  expect('and back when switched on', (await liveMarkers()).markers.length > 0, true)
  await shot('08-toggled-on', 0)
} else {
  skip('component toggle', 'not in this build')
}

// ------------------------------------------------ configuration-aware --
await load('starter.skids')
await page.waitForTimeout(900)
const onSkids = await page.locator('[data-testid="hotspot"]').evaluateAll((els) =>
  els.map((e) => e.getAttribute('data-value')),
)
expect('no wheel marker on skids', onSkids.includes('wheels'), false)
expect('no drawbar marker on skids', onSkids.includes('drawbar'), false)
expect('no driven pop hole without the option', onSkids.includes('pop_hole_auto'), false)
expect('the skids themselves are there to point at', onSkids.includes('skids'), true)
await shot('09-skids')

// ------------------------------------------------------------ interior --
await load('elite.wheels.solar-skirt')
await page.locator('[data-testid="view-presets"] [data-value="inside"]').click()
await page.waitForTimeout(1800)
await shot('10-interior', 0)
const inside = await page.locator('[data-testid="hotspot"]').evaluateAll((els) =>
  els.map((e) => e.getAttribute('data-value')),
)
notes.push(`interior markers: ${inside.join(', ')}`)
expect('the nest is reachable from inside', inside.includes('nest'), true)
await load('elite.wheels.solar-skirt')
const fromOutside = await page.locator('[data-testid="hotspot"]').evaluateAll((e) => e.map((x) => x.getAttribute('data-value')))
if (MODE === 'after') expect('the nest is not offered from outside, through a window', fromOutside.includes('nest'), false)
else notes.push(`before: exterior view offers nest=${fromOutside.includes('nest')} perches=${fromOutside.includes('perches')}`)
await load('elite.wheels.solar-skirt')
await page.locator('[data-testid="view-presets"] [data-value="inside"]').click()
await page.waitForTimeout(1500)
expect('the feeder is reachable from inside', inside.includes('feeder'), true)
if (MODE === 'after') {
  expect('no wheels under the floor in the interior view', inside.includes('wheels'), false)
  expect('no roof solar panel in the interior view', inside.includes('solar'), false)
} else {
  notes.push(`before: interior view offers wheels=${inside.includes('wheels')} solar=${inside.includes('solar')}`)
}

// --------------------------------------------- hover, focus, selection --
await load()
const first = page.locator('[data-testid="hotspot"]').first()
await first.hover()
await page.waitForTimeout(350)
await shot('11-hover', 0)
const hoverWidth = await first.evaluate((e) => e.getBoundingClientRect().width)
expect('the name appears on hover', hoverWidth > 60, true)
await page.keyboard.press('Tab')
await page.evaluate(() => {
  const b = document.querySelector('[data-testid="hotspot"]')
  b?.focus()
})
await page.waitForTimeout(350)
await shot('12-focus', 0)
expect('a marker takes keyboard focus', await first.evaluate((e) => e === document.activeElement), true)
await first.click()
await page.waitForTimeout(1500)
await shot('13-selected', 0)
expect('selecting opens the component panel', await page.locator('[data-testid="component-detail"]').count() > 0, true)

// ------------------------------------- a selection the view drops too --
if (MODE === 'after') {
  await load()
  await page.locator('[data-testid="hotspot"][data-value="wheels"]').first().click()
  await page.waitForTimeout(1200)
  expect('a wheel can be selected from outside', await page.locator('[data-testid="component-detail"]').count() > 0, true)
  await page.locator('[data-testid="view-presets"] [data-value="inside"]').click()
  await page.waitForTimeout(1600)
  expect('and the panel closes when the view stops offering it', await page.locator('[data-testid="component-detail"]').count(), 0)
  await shot('16-selection-dropped', 0)
} else {
  skip('selection dropped on a change of view', 'not in this build')
}

// -------------------------------------------------------------- mobile --
await page.setViewportSize({ width: 390, height: 844 })
await load()
await shot('14-phone')
const phone = await liveMarkers()
notes.push(`phone markers: ${phone.markers.length}, size ${phone.markers[0]?.w ?? '?'} px`)
if (MODE === 'after') {
  expect('touch targets are at least 44 px', (phone.markers[0]?.w ?? 0) >= 44, true)
  checks.push(`${closest(phone.markers) >= 48 ? 'PASS' : 'FAIL'}  phone separation at least 48 px: ${closest(phone.markers)}`)
} else {
  notes.push(`before: phone marker ${phone.markers[0]?.w ?? '?'} px, closest pair ${closest(phone.markers)} px`)
}
// Touch rotation must not leave them up.
await page.touchscreen?.tap?.(195, 400).catch(() => {})
await page.mouse.move(195, 420)
await page.mouse.down()
await page.mouse.move(295, 420, { steps: 4 })
const phoneGone = await waitGone(500)
await page.mouse.up()
notes.push(`phone drag: markers cleared after ${phoneGone} ms`)
if (MODE === 'after')
  checks.push(`${phoneGone >= 0 && phoneGone <= 400 ? 'PASS' : 'FAIL'}  markers clear out on a phone drag too: ${phoneGone} ms`)

// ------------------------------------------- no invisible click targets --
//
// A marker hidden with `visibility: hidden` is already out of the hit test
// and out of the tab order, in both builds. The fade is the case that needs
// asserting: it hides with OPACITY, and an opacity-0 button is still
// perfectly clickable and still focusable unless something says otherwise.
await page.setViewportSize({ width: 1440, height: 900 })
await load()
await page.mouse.move(560, 460)
await page.mouse.down()
await page.mouse.move(650, 460, { steps: 6 })
await page.waitForTimeout(200)
const liveTargets = await page.evaluate(() =>
  [...document.querySelectorAll('[data-testid="hotspot"]')].filter(
    (b) => getComputedStyle(b).pointerEvents !== 'none',
  ).length,
)
await page.mouse.up()
await page.waitForTimeout(800)
if (MODE === 'after') expect('nothing is clickable while the markers are faded out', liveTargets, 0)
else notes.push(`before: ${liveTargets} markers still clickable mid-drag`)

// ----------------------------------------------------- German interface --
const de = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE' })
const dePage = await de.newPage()
await dePage.goto('http://localhost:5175/', { waitUntil: 'networkidle' })
await dePage.waitForSelector('[data-testid="options-panel"]')
await dePage.waitForTimeout(2600)
const deToggle = dePage.locator('[data-testid="hotspot-toggle"]')
if (await deToggle.count()) {
  expect('and in German for a German browser', await deToggle.getAttribute('aria-label'), 'Bauteile ausblenden')
  await deToggle.click()
  await dePage.waitForTimeout(400)
  expect('the German label turns round when it is off', await deToggle.getAttribute('aria-label'), 'Bauteile anzeigen')
  await deToggle.click()
  await dePage.waitForTimeout(900)
} else {
  skip('German toggle label', 'not in this build')
}
await dePage.screenshot({ path: join(OUT, '15-german.png') })
await de.close()

// ====================================================================== //
expect('no console errors', errors.length, 0)
const fails = checks.filter((c) => c.startsWith('FAIL'))
const report = [
  `# Hotspot validation - ${MODE}`,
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

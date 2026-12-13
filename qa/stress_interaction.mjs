/**
 * Independent interaction QA: try to break it.
 *
 *   node qa/stress_interaction.mjs [url]
 *   default http://localhost:4175  (the PRODUCTION build, served by vite preview)
 *
 * Against the production bundle on purpose. This project has already shipped
 * one defect that existed only there - drei's <Html> threw a `removeChild`
 * NotFoundError under React 19 in the production build and only warned in
 * development - so a QA pass that only ever runs the dev server is a QA pass
 * with a known blind spot.
 *
 * Nothing here trusts a previous phase's claim. Every assertion is made
 * against what the browser reports now.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const URL = process.argv[2] ?? 'http://localhost:4175'
const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/stress'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const checks = []
const notes = []
const errors = []

const expect = (what, got, want) =>
  checks.push(`${got === want ? 'PASS' : 'FAIL'}  ${what}: ${got}${got === want ? '' : ` (wanted ${want})`}`)
const within = (what, got, lo, hi) =>
  checks.push(`${got >= lo && got <= hi ? 'PASS' : 'FAIL'}  ${what}: ${got} (wanted ${lo}..${hi})`)

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts })
  const p = await ctx.newPage()
  p.on('console', (m) => m.type() === 'error' && errors.push(`[${opts.label ?? 'page'}] ${m.text()}`))
  p.on('pageerror', (e) => errors.push(`[${opts.label ?? 'page'}] ${String(e)}`))
  p.on('requestfailed', (r) => errors.push(`404/fail ${r.url()}`))
  await p.addInitScript(() => localStorage.clear())
  return { ctx, p }
}

const load = async (p, code = 'pro.wheels.autoPopHole-largeDoor-nestSlider') => {
  await p.goto(`${URL}/?c=${code}`, { waitUntil: 'networkidle' })
  await p.waitForSelector('[data-testid="options-panel"]')
  await p.waitForTimeout(2800)
}

/**
 * Everything worth knowing about the markers, in one page round trip.
 *
 * The POSITION is read out of the inline transform, not from the button's
 * box: a marker under the pointer opens its name and the box's centre moves
 * away from the point the overlap resolver placed.
 */
const markers = (p) =>
  p.evaluate(() => {
    const layer = document.querySelector('[data-testid="hotspot-layer"]')
    const layerOpacity = layer ? Number(getComputedStyle(layer).opacity) : 0
    const out = []
    for (const b of document.querySelectorAll('[data-testid="hotspot"]')) {
      let hidden = false
      let pos = null
      let matrix = null
      for (let e = b; e && e !== document.body; e = e.parentElement) {
        const cs = getComputedStyle(e)
        if (cs.visibility === 'hidden') hidden = true
        const m = e.style?.transform?.match(/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/)
        if (m && !pos) {
          pos = [Number(m[1]), Number(m[2])]
          matrix = new DOMMatrixReadOnly(cs.transform)
        }
      }
      out.push({
        id: b.getAttribute('data-value'),
        hidden,
        clickable: getComputedStyle(b).pointerEvents !== 'none',
        x: pos?.[0] ?? null,
        y: pos?.[1] ?? null,
        // A pure translation has an identity 2x2. Anything else is rotation,
        // skew or scale leaking into the position element.
        pure: matrix ? Math.abs(matrix.a - 1) + Math.abs(matrix.b) + Math.abs(matrix.c) + Math.abs(matrix.d - 1) : 0,
        w: Math.round(b.getBoundingClientRect().width),
      })
    }
    const live = out.filter((m) => !m.hidden && layerOpacity >= 0.5)
    return { layerOpacity, all: out, live }
  })

/**
 * Wait until the markers are actually back, and say how long it took.
 *
 * Not a fixed delay. The 180 ms settle the design promises starts when the
 * CAMERA stops, and after a brisk drag OrbitControls' damping keeps it
 * drifting for the best part of a second - during which the coop is
 * visibly still turning, so the markers are right to stay away. An early
 * version of this file waited 900 ms, caught the layer at 0.4 opacity, and
 * reported that eighteen stops in a row had no markers on them.
 */
const waitSettled = async (p, budget = 4000) => {
  const t0 = Date.now()
  while (Date.now() - t0 < budget) {
    const o = await p.evaluate(() =>
      Number(getComputedStyle(document.querySelector('[data-testid="hotspot-layer"]')).opacity),
    )
    if (o > 0.98) return Date.now() - t0
    await p.waitForTimeout(40)
  }
  return -1
}

const closest = (ms) => {
  let best = Infinity
  for (let i = 0; i < ms.length; i++)
    for (let j = i + 1; j < ms.length; j++)
      best = Math.min(best, Math.hypot(ms[i].x - ms[j].x, ms[i].y - ms[j].y))
  return ms.length < 2 ? Infinity : Math.round(best)
}

/** The gap between where a marker is drawn and where it was computed. */
const chase = (p) =>
  p.evaluate(() => {
    let worst = 0
    for (const el of document.querySelectorAll('*')) {
      const inline = el.style?.transform
      const m = inline?.match(/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/)
      if (!m) continue
      if (getComputedStyle(el).visibility === 'hidden') continue
      const c = new DOMMatrixReadOnly(getComputedStyle(el).transform)
      // Both builds also carry a -50% centring translate, resolved in the
      // computed matrix. Compare the DELTA between the two axes instead, so
      // the constant offset cancels.
      const dx = c.m41 - Number(m[1])
      const dy = c.m42 - Number(m[2])
      el.__gap ??= [dx, dy]
      worst = Math.max(worst, Math.hypot(dx - el.__gap[0], dy - el.__gap[1]))
    }
    return Math.round(worst * 10) / 10
  })

const eye = (p) => p.evaluate(() => document.querySelector('canvas')?.dataset.eye ?? null)
const look = (p) =>
  p.evaluate(() => (document.querySelector('canvas')?.dataset.look ?? '').split(',').map(Number))

/** How much of the rendered area is the outdoor backdrop. */
const outdoors = async (p) => {
  const b64 = (await p.locator('canvas').screenshot()).toString('base64')
  return p.evaluate(async (data) => {
    const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob())
    const cv = new OffscreenCanvas(img.width, img.height)
    const g = cv.getContext('2d')
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, img.width, img.height).data
    // Mask the interface: the canvas is full screen with white panels on it.
    const skip = (x, y) => {
      const u = x / img.width
      const v = y / img.height
      return v < 0.075 || v > 0.84 || u > 0.74 || (u < 0.20 && v < 0.36)
    }
    // The studio sweep and sky run from #8e8e92 to #404044 and the ground is
    // #b4b5b8: all neutral greys. Interior surfaces are warm white lining,
    // brown ply, blue tank, galvanised steel. A neutral grey DARKER than the
    // lining is the backdrop showing through.
    let outside = 0
    let all = 0
    for (let y = 0; y < img.height; y += 2) {
      for (let x = 0; x < img.width; x += 2) {
        if (skip(x, y)) continue
        const k = (y * img.width + x) * 4
        all++
        const [r, gg, bb] = [d[k], d[k + 1], d[k + 2]]
        const spread = Math.max(r, gg, bb) - Math.min(r, gg, bb)
        if (spread < 8 && r > 55 && r < 125) outside++
      }
    }
    return Math.round((1000 * outside) / all) / 10
  }, b64)
}

// ====================================================================== //
console.log(`\n--- independent interaction QA against ${URL} ---`)
const { ctx, p } = await open({ label: 'main' })
await load(p)
await p.screenshot({ path: join(OUT, '01-exterior-with-markers.png') })

// ======================================================= HOTSPOTS ====== //
console.log('hotspot stress...')

// --- rapid rotation, abruptly reversed, many times ---------------------
let worstChase = 0
let seenAfterClearing = 0
let worstPure = 0
let slowestClear = 0
let underDamping = 0
for (let round = 0; round < 6; round++) {
  await p.mouse.move(560, 460)
  await p.mouse.down()
  // They fade out rather than vanishing - 100 ms, by design - so the thing
  // to measure is how long that takes, and then whether any comes back
  // while the drag is still going. An early version of this file asserted
  // that no sample ever caught one, which is a race against the fade.
  const t0 = Date.now()
  let cleared = -1
  for (const dx of [340, -520, 460, -300, 560, -620]) {
    await p.mouse.move(560 + dx, 460 + (dx % 70), { steps: 2 })
    const m = await markers(p)
    worstChase = Math.max(worstChase, await chase(p))
    worstPure = Math.max(worstPure, ...m.all.map((x) => x.pure))
    if (cleared < 0 && m.live.length === 0) cleared = Date.now() - t0
    else if (cleared >= 0) seenAfterClearing = Math.max(seenAfterClearing, m.live.length)
  }
  slowestClear = Math.max(slowestClear, cleared)
  await p.mouse.up()
  await p.waitForTimeout(60)
  // Damping is still running here: the pointer is up and the camera is not.
  underDamping = Math.max(underDamping, (await markers(p)).live.length)
  await p.waitForTimeout(1100)
}
notes.push(`six rounds of six abrupt reversals; worst chase ${worstChase} px; slowest clearance ${slowestClear} ms`)
within('no marker lag or chasing through 36 abrupt reversals (px)', worstChase, 0, 1)
within('they clear within the fade', slowestClear, 0, 220)
expect('and none comes back while the drag continues', seenAfterClearing, 0)
expect('none visible while damping runs on after the pointer lifts', underDamping, 0)
within('no rotation or skew on a marker (identity error)', Number(worstPure.toFixed(4)), 0, 0.001)
await p.screenshot({ path: join(OUT, '02-after-reversals.png') })

// And one taken DURING a fast rotation, with the pointer still down, which
// is the state the brief asks to see and the one the markers are meant to
// stay out of.
await p.mouse.move(560, 460)
await p.mouse.down()
await p.mouse.move(900, 500, { steps: 4 })
await p.waitForTimeout(260)
await p.mouse.move(1150, 540, { steps: 4 })
await p.screenshot({ path: join(OUT, '02b-during-fast-rotation.png') })
const duringShot = (await markers(p)).live.length
await p.mouse.up()
await waitSettled(p)
expect('the frame captured mid-rotation has no markers in it', duringShot, 0)

// --- flicker: watch a settled scene for a thousand frames --------------
const flicker = await p.evaluate(
  () =>
    new Promise((done) => {
      const seen = new Map()
      let changes = 0
      let frames = 0
      const t0 = performance.now()
      const tick = () => {
        frames++
        for (const b of document.querySelectorAll('[data-testid="hotspot"]')) {
          const id = b.getAttribute('data-value')
          let hidden = false
          for (let e = b; e && e !== document.body; e = e.parentElement)
            if (getComputedStyle(e).visibility === 'hidden') hidden = true
          if (seen.has(id) && seen.get(id) !== hidden) changes++
          seen.set(id, hidden)
        }
        if (performance.now() - t0 < 2500) requestAnimationFrame(tick)
        else done({ changes, frames })
      }
      requestAnimationFrame(tick)
    }),
)
notes.push(`${flicker.frames} settled frames watched`)
expect('no flicker while the camera is still', flicker.changes, 0)

// --- overlap, all the way round ----------------------------------------
let tightest = Infinity
let markerW = 0
let stopsWithAPair = 0
const perStop = []
const settleTimes = []
// From a RELOADED page, not from wherever the reversals left the camera.
// "Reset view" re-frames the distance but keeps the direction, so after six
// rounds of violent dragging it can leave the coop seen from an angle with
// at most one marker on it - and a separation check over stops that never
// had two markers proves nothing. The first version of this file scored
// "Infinity px apart, markers 0 px wide" and called it a pass.
await load(p)
for (let turn = 0; turn < 18; turn++) {
  await p.mouse.move(560, 460)
  await p.mouse.down()
  await p.mouse.move(560 + 120, 460 + ((turn % 3) - 1) * 24, { steps: 5 })
  await p.mouse.up()
  await p.mouse.move(60, 820)
  settleTimes.push(await waitSettled(p))
  const m = await markers(p)
  perStop.push(m.live.length)
  if (m.live.length >= 2) {
    stopsWithAPair++
    tightest = Math.min(tightest, closest(m.live))
    markerW = Math.max(markerW, ...m.live.map((x) => x.w))
  }
}
notes.push(`markers at each of the 18 stops: ${perStop.join(' ')}`)
notes.push(
  `time from releasing a 120 px drag to the markers being back:` +
    ` ${Math.min(...settleTimes)}-${Math.max(...settleTimes)} ms` +
    ` (180 of it is the deliberate settle delay; the rest is the camera still moving)`,
)
within('the markers come back within a second and a half of letting go', Math.max(...settleTimes), 0, 1500)
notes.push(`${stopsWithAPair} of 18 settled stops had two markers or more; closest pair ${tightest} px, marker ${markerW} px wide`)
// A separation check over stops that never had two markers proves nothing,
// and the first version of this file passed exactly that way: "Infinity px
// apart, markers 0 px wide". Say so rather than scoring it.
checks.push(`${stopsWithAPair >= 8 ? 'PASS' : 'FAIL'}  the overlap check had something to measure: ${stopsWithAPair} of 18 stops`)
checks.push(`${stopsWithAPair >= 8 && tightest >= markerW ? 'PASS' : 'FAIL'}  no two markers ever overlap: ${tightest} px apart, markers ${markerW} px wide`)
checks.push(`${stopsWithAPair >= 8 && tightest >= 36 ? 'PASS' : 'FAIL'}  and the working separation holds: ${tightest} px`)

// --- wheel zoom and pinch ----------------------------------------------
const zoomGone = async () => {
  const t0 = Date.now()
  while (Date.now() - t0 < 600) {
    if ((await markers(p)).live.length === 0) return Date.now() - t0
    await p.waitForTimeout(25)
  }
  return -1
}
await p.mouse.move(560, 460)
await p.mouse.wheel(0, -500)
const wheelGone = await zoomGone()
notes.push(`wheel zoom cleared the markers in ${wheelGone} ms`)
within('a wheel zoom clears them', wheelGone, 0, 400)
await waitSettled(p)
expect('and they return', (await markers(p)).live.length > 0, true)
await p.mouse.wheel(0, 500)
await p.waitForTimeout(1200)

// --- occlusion: nothing on the far side, nothing inside ----------------
const vis = (await markers(p)).live.map((m) => m.id)
notes.push(`visible from this angle: ${vis.join(', ')}`)
const interiorParts = ['nest', 'kotrost', 'perches', 'feeder', 'water_tank', 'nest_lever', 'nest_slider']
expect('no interior fitting is reachable from outside',
  interiorParts.some((i) => vis.includes(i)), false)
const hiddenButClickable = (await markers(p)).all.filter((m) => m.hidden && m.clickable).length
expect('no hidden marker is clickable', hiddenButClickable, 0)

// --- restoration ---------------------------------------------------------
// Through "reset view", not a there-and-back drag: damping means a drag
// never ends exactly where it began, so a marker on a threshold is entitled
// to differ and asserting otherwise tests the damping, not the markers.
await p.click('[data-testid="reset-view"]')
await waitSettled(p)
await p.waitForTimeout(400)
const before = (await markers(p)).live.map((m) => m.id).sort().join()
await p.mouse.move(560, 460)
await p.mouse.down()
await p.mouse.move(980, 560, { steps: 10 })
await p.mouse.move(420, 380, { steps: 10 })
await p.mouse.up()
await waitSettled(p)
await p.click('[data-testid="reset-view"]')
await waitSettled(p)
await p.waitForTimeout(400)
const after = (await markers(p)).live.map((m) => m.id).sort().join()
expect('markers restore exactly when the camera is reset', after, before)

// ================================================= FIRST PERSON ====== //
console.log('first-person stress...')
await load(p)
await p.click('[data-testid="mode-walk"]')
await p.waitForTimeout(2100)
const seat = await eye(p)
notes.push(`seat on wheels: ${seat}`)
await p.screenshot({ path: join(OUT, '03-first-person-entrance.png') })

// --- look everywhere, hard ----------------------------------------------
for (const [dx, dy] of [[2400, 0], [-5000, 0], [0, 3000], [0, -6000], [4000, 4000], [-4000, -4000]]) {
  await p.mouse.move(620, 450)
  await p.mouse.down()
  await p.mouse.move(620 + dx / 8, 450 + dy / 8, { steps: 6 })
  await p.mouse.move(620 + dx, 450 + dy, { steps: 12 })
  await p.mouse.up()
  await p.waitForTimeout(300)
  const l = await look(p)
  if (Math.abs(l[1]) > 72.5) checks.push(`FAIL  pitch escaped its limit: ${l[1]}`)
}
expect('the eye has not moved after six extreme sweeps', await eye(p), seat)
const pitches = (await look(p))[1]
within('pitch is still inside its limit', Math.abs(pitches), 0, 72.5)

// --- zoom at a wall, both stops, repeatedly ------------------------------
for (let i = 0; i < 4; i++) {
  await p.mouse.wheel(0, -4000)
  await p.waitForTimeout(140)
  await p.mouse.wheel(0, 4000)
  await p.waitForTimeout(140)
}
const fov = (await look(p))[2]
notes.push(`field of view after eight zoom sweeps: ${fov}`)
within('zoom stays inside its stops', fov, 48, 78)
expect('and moves nothing', await eye(p), seat)

// --- floor and ceiling ---------------------------------------------------
//
// Dragging UP pulls the room up, so the view goes DOWN. The first version of
// this file named the two shots by the drag and filed a picture of the
// ceiling as "floor".
const drag = async (dx, dy) => {
  await p.mouse.move(620, 450)
  await p.mouse.down()
  await p.mouse.move(620 + dx, 450 + dy, { steps: 10 })
  await p.mouse.up()
  await p.waitForTimeout(700)
}
await p.click('[data-testid="walk-reset"]')
await p.waitForTimeout(900)
await drag(0, -900)
await p.screenshot({ path: join(OUT, '04-first-person-floor.png') })
const atFloor = await outdoors(p)
await p.click('[data-testid="walk-reset"]')
await p.waitForTimeout(900)
await drag(0, 900)
await p.screenshot({ path: join(OUT, '05-first-person-ceiling.png') })
const atCeiling = await outdoors(p)

// The metric needs a control, or it is only a number.
//
// "Neutral grey in the backdrop's range" also describes a shadowed trim and
// a dark window frame, and an early version of this file scored 4.5% on a
// picture of the ceiling and called the roof leaky. So the same measurement
// is taken on a view that genuinely DOES look outside - through the open
// door - and the claim is that the solid directions read far lower than it.
await p.click('[data-testid="mode-exterior"]')
await p.waitForTimeout(2000)
await p.click('[data-testid="open-all"]')
await p.waitForTimeout(1700)
await p.click('[data-testid="mode-walk"]')
await p.waitForTimeout(2400)
await p.click('[data-testid="walk-reset"]')
await p.waitForTimeout(900)
const atWall = await outdoors(p)
await p.screenshot({ path: join(OUT, '04b-first-person-wall.png') })
// About 190 degrees round: the doorway is behind the standing place.
await drag(1440, 0)
await drag(1440, 0)
const atDoor = await outdoors(p)
await p.screenshot({ path: join(OUT, '04c-first-person-doorway.png') })
notes.push(
  `outdoor fraction: floor ${atFloor}%, ceiling ${atCeiling}%, blank wall ${atWall}%,` +
    ` through the OPEN DOOR ${atDoor}%`,
)
checks.push(
  `${atDoor > Math.max(atFloor, atCeiling, atWall) * 2 ? 'PASS' : 'FAIL'}  the measurement can tell inside from out: ${atDoor}% through the open door against at most ${Math.max(atFloor, atCeiling, atWall)}% in the solid directions`,
)
within('the roof is solid', atCeiling, 0, 8)
within('the floor is solid', atFloor, 0, 8)
within('and so is a blank wall', atWall, 0, 8)

// --- the fittings, from inside -------------------------------------------
for (const [key, name] of [['lookNest', '06-first-person-nest'], ['lookFeed', '07-first-person-feed']]) {
  await p.click(`[data-testid="walk-look"][data-value="${key}"]`)
  await p.waitForTimeout(1400)
  await p.screenshot({ path: join(OUT, `${name}.png`) })
}

// --- change equipment, and running gear, while standing inside ----------
await p.click('[data-testid="walk-look"][data-value="lookWater"]')
await p.waitForTimeout(1200)
const insideMarkersBefore = (await markers(p)).live.map((m) => m.id).sort().join()
await p.click('[data-value="elite"]')
await p.waitForTimeout(2000)
expect('changing pack from inside leaves the camera where it was', await eye(p), seat)
expect('and the tour is still running', await p.locator('[data-testid="walk-panel"]').count(), 1)
const insideMarkersAfter = (await markers(p)).live.map((m) => m.id).sort().join()
notes.push(`markers inside before the pack change: ${insideMarkersBefore || '(none)'}; after: ${insideMarkersAfter || '(none)'}`)

// Running gear changes the LIFT, so the floor moves. The camera must move
// with it, not stay at the old height.
const [, seatY] = seat.split(',').map(Number)
await p.click('[data-value="skids"]')
await p.waitForTimeout(2200)
const onSkids = await eye(p)
const [, skidY] = onSkids.split(',').map(Number)
notes.push(`eye on wheels ${seatY}, on skids ${skidY}, difference ${(seatY - skidY).toFixed(3)} m`)
within('the eye follows the floor when the running gear changes', Number((seatY - skidY).toFixed(3)), 0.165, 0.175)
expect('and is still standing in the same place in plan',
  onSkids.split(',')[0] + ',' + onSkids.split(',')[2], seat.split(',')[0] + ',' + seat.split(',')[2])
await p.screenshot({ path: join(OUT, '08-first-person-after-skids.png') })

// --- switch modes repeatedly ---------------------------------------------
for (let i = 0; i < 5; i++) {
  await p.click('[data-testid="mode-cutaway"]')
  await p.waitForTimeout(1500)
  await p.click('[data-testid="mode-walk"]')
  await p.waitForTimeout(2000)
  await p.click('[data-testid="mode-exterior"]')
  await p.waitForTimeout(1900)
  await p.click('[data-testid="mode-walk"]')
  await p.waitForTimeout(2000)
}
expect('still inside after twenty mode changes', await p.locator('[data-testid="walk-panel"]').count(), 1)
expect('and still standing in the measured place', (await eye(p)).split(',')[0], seat.split(',')[0])

// --- out through an open door -------------------------------------------
// The standard door, open: the camera walks in and back out.
await load(p, 'pro.wheels')
await p.click('[data-testid="open-all"]')
await p.waitForTimeout(1700)
await p.click('[data-testid="mode-walk"]')
await p.waitForTimeout(2400)
expect('walked in through the open door', await p.getAttribute('[data-testid="curtain"]', 'data-why'), 'glide-in')
await p.click('[data-testid="walk-exit"]')
await p.waitForTimeout(2400)
expect('and back out of it', await p.getAttribute('[data-testid="curtain"]', 'data-why'), 'glide-out')
expect('the test hooks are gone when the tour is', await eye(p), null)

// The LARGE door, open: the leaf itself is in the way of a head-on
// approach - it is 1.10 m wide and swings about 100 degrees out - so the
// move is refused and the view fades instead. A real person would walk
// round it; the camera is not allowed to walk through it.
await load(p, 'pro.wheels.largeDoor')
await p.click('[data-testid="open-all"]')
await p.waitForTimeout(1700)
await p.click('[data-testid="mode-walk"]')
await p.waitForTimeout(2400)
const largeWhy = await p.getAttribute('[data-testid="curtain"]', 'data-why')
notes.push(`large door, open, from the default framing: ${largeWhy}`)
// Not an assertion about which branch it SHOULD take. From the default
// framing the wider opening is clear and it glides; from the place the
// first-person stress run left the camera, the open leaf was across the
// approach and it faded - `fade-in:door_large_leaf_3`. Both are the test
// doing its job, and which one happens depends on where you are standing.
// What matters either way is that the customer gets inside.
expect('either way the customer gets inside', await p.locator('[data-testid="walk-panel"]').count(), 1)
expect('and it was one of the two branches, not a third',
  largeWhy === 'glide-in' || largeWhy.startsWith('fade-in:'), true)
await p.click('[data-testid="walk-exit"]')
await p.waitForTimeout(2400)
await load(p)
await p.screenshot({ path: join(OUT, '09-back-outside.png') })

// --- exterior without markers -------------------------------------------
await p.click('[data-testid="hotspot-toggle"]')
await p.waitForTimeout(900)
expect('the markers can be put away entirely', await p.locator('[data-testid="hotspot"]').count(), 0)
await p.screenshot({ path: join(OUT, '10-exterior-no-markers.png') })
await p.click('[data-testid="hotspot-toggle"]')
await p.waitForTimeout(1000)

// --- cutaway -------------------------------------------------------------
await p.click('[data-testid="mode-cutaway"]')
await p.waitForTimeout(2100)
await p.screenshot({ path: join(OUT, '11-cutaway.png') })
await ctx.close()

// ------------------------------------------------- mobile, with touch ---
{
  const { ctx, p } = await open({
    label: 'phone',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await load(p, 'pro.wheels')
  // Pinch: two touches moving apart, which the wheel does not emulate.
  await p.evaluate(() => {
    const c = document.querySelector('canvas')
    const t = (id, x, y) => new Touch({ identifier: id, target: c, clientX: x, clientY: y })
    const fire = (type, ts) =>
      c.dispatchEvent(new TouchEvent(type, { touches: ts, targetTouches: ts, changedTouches: ts, bubbles: true, cancelable: true }))
    fire('touchstart', [t(1, 150, 400), t(2, 240, 400)])
    for (let i = 1; i <= 8; i++) fire('touchmove', [t(1, 150 - i * 8, 400), t(2, 240 + i * 8, 400)])
    fire('touchend', [])
  })
  await p.waitForTimeout(1200)
  expect('a pinch leaves the markers settled, not stuck away',
    (await markers(p)).live.length > 0, true)
  await p.click('[data-testid="mode-walk"]')
  await p.waitForTimeout(2300)
  expect('the tour opens on a phone', await p.locator('[data-testid="walk-panel"]').count(), 1)
  const phoneSeat = await eye(p)
  await p.mouse.move(195, 430)
  await p.mouse.down()
  await p.mouse.move(360, 300, { steps: 10 })
  await p.mouse.move(60, 600, { steps: 10 })
  await p.mouse.up()
  await p.waitForTimeout(900)
  expect('and a hard touch drag moves nothing', await eye(p), phoneSeat)
  const phoneMarkers = await markers(p)
  within('touch targets stay at 44 px', Math.min(...phoneMarkers.all.map((m) => m.w)), 44, 60)
  await p.screenshot({ path: join(OUT, '12-phone-first-person.png') })
  await ctx.close()
}

// ====================================================================== //
expect('no console errors or failed requests anywhere', errors.length, 0)
const fails = checks.filter((c) => c.startsWith('FAIL'))
const report = [
  `# Independent interaction QA`,
  '',
  `Target: ${URL}`,
  '',
  ...checks,
  '',
  '## Notes',
  ...notes.map((n) => `- ${n}`),
  '',
  errors.length ? `## Console\n${errors.slice(0, 20).join('\n')}` : '',
].join('\n')
writeFileSync(join(OUT, 'report.md'), report)
console.log(report)
console.log(`\n${checks.length} checks, ${fails.length} failures`)
await browser.close()
process.exit(fails.length ? 1 : 0)

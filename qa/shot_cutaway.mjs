/**
 * The cutaway, from every side.
 *
 *   node qa/shot_cutaway.mjs before    -> qa/cutaway/before/*.png
 *   node qa/shot_cutaway.mjs after     -> qa/cutaway/after/*.png
 *
 * Phase 03 Step 4 asks for a cutaway that reads. "Reads" is not a thing a
 * screenshot proves on its own, so this takes the pictures AND the two
 * numbers behind the complaint:
 *
 *   layers  - how many transparent surfaces a ray from the camera to the
 *             middle of the coop has to cross. This is the cloudiness,
 *             counted rather than described: each one multiplies.
 *   cut     - which walls the viewer has taken away, read from the canvas
 *             so the hysteresis can be watched while the camera turns.
 *
 * The angles are driven by the preset buttons where a preset exists and by
 * measured drags in between, so the same sixteen frames come back every run.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const ROOT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops'
const WHICH = process.argv[2] === 'after' ? 'after' : 'before'
const OUT = join(ROOT, 'qa/cutaway', WHICH)
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const p = await ctx.newPage()
const errors = []
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
p.on('pageerror', (e) => errors.push(String(e)))
await p.addInitScript(() => localStorage.clear())

await p.goto('http://localhost:5175/?c=pro.wheels.autoPopHole-largeDoor-nestSlider', {
  waitUntil: 'networkidle',
})
await p.waitForSelector('[data-testid="options-panel"]')
await p.waitForTimeout(3000)

/**
 * How many see-through surfaces stand between the camera and the inside.
 *
 * Counted on the real scene graph, through the renderer R3F put on the
 * canvas - no test-only copy of the geometry that could disagree with what
 * is drawn. A surface counts when its material is transparent AND the hit
 * point survives that material's clipping planes, because a face that has
 * been cut away is not in the picture and must not be in the count.
 */
const layers = (p) =>
  p.evaluate(() => {
    const c = document.querySelector('canvas')
    const s = c && c.__r3f && c.__r3f.root && c.__r3f.root.getState
      ? c.__r3f.root.getState()
      : null
    if (!s) return { error: 'no r3f state on canvas' }
    const THREE = s.scene.constructor.prototype.constructor
    const box = new (s.camera.position.constructor)()
    // The middle of the body: 1 m up, at the origin of the kit.
    box.set(0, 1.0, 0)
    const dir = box.clone().sub(s.camera.position)
    const reach = dir.length()
    dir.normalize()
    const ray = new (Object.getPrototypeOf(s.raycaster).constructor)()
    ray.set(s.camera.position, dir)
    ray.far = reach
    let clear = 0
    let opaque = 0
    const names = []
    for (const hit of ray.intersectObject(s.scene, true)) {
      const o = hit.object
      if (!o.isMesh) continue
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      const m = mats[0]
      if (!m) continue
      const planes = m.clippingPlanes || []
      let cutAway = false
      for (const pl of planes) if (pl.distanceToPoint(hit.point) < 0) cutAway = true
      if (cutAway) continue
      if (m.transparent && m.opacity < 0.95) {
        clear++
        names.push(`${o.parent?.name || o.name}:${m.name || '?'}@${m.opacity.toFixed(2)}`)
      } else {
        opaque++
        names.push(`${o.parent?.name || o.name}:${m.name || '?'}=solid`)
        break
      }
    }
    return { clear, opaque, names }
  })

const cutNow = (p) =>
  p.evaluate(() => document.querySelector('[data-cut]')?.getAttribute('data-cut') ?? 'n/a')

const shot = async (name) => {
  await p.waitForTimeout(900)
  const png = await p.screenshot({ path: join(OUT, `${name}.png`) })
  const l = await layers(p)
  return {
    name,
    cut: await cutNow(p),
    hash: createHash('sha1').update(png).digest('hex').slice(0, 8),
    ...l,
  }
}

/**
 * Turn the coop.
 *
 * The grab point matters. An earlier version of this file grabbed at
 * (620, 450), which in the cutaway is the edge of the marker on the
 * feeder - the marker takes the pointer, OrbitControls never sees it, and
 * the harness quietly wrote eighteen copies of the same picture. (950, 700)
 * is open backdrop inside the viewer at every angle in this sequence.
 */
const GRAB = [950, 700]
const drag = async (dx, dy = 0) => {
  await p.mouse.move(GRAB[0], GRAB[1])
  await p.mouse.down()
  await p.mouse.move(GRAB[0] + dx, GRAB[1] + dy, { steps: 12 })
  await p.mouse.up()
  await p.waitForTimeout(700)
}

const rows = []

// Exterior first, as the control: the same ray, nothing ghosted.
rows.push(await shot('00-exterior-iso'))

/**
 * Pick an angle, THEN open the coop.
 *
 * Picking an angle from inside the cutaway closes it again - that is what
 * the viewer has always done and this phase does not change it - so an
 * early version of this file took four pictures of a shut coop.
 */
const angle = async (v) => {
  await p.click(`[data-testid="view-presets"] [data-value="${v}"]`)
  await p.waitForTimeout(1400)
  await p.click('[data-testid="mode-cutaway"]')
  await p.waitForTimeout(1600)
}

await angle('iso')
rows.push(await shot('10-cutaway-iso'))

// A full turn, in twelve steps, to watch the walls come and go.
for (let i = 0; i < 12; i++) {
  rows.push(await shot(`20-turn-${String(i).padStart(2, '0')}`))
  await drag(92)
}

// Back to iso, then in close on the nest: the thing the cutaway is for.
await angle('iso')
await p.mouse.move(620, 450)
await p.mouse.wheel(0, -520)
rows.push(await shot('30-cutaway-close'))

/**
 * No flickering walls.
 *
 * The acceptance item, tested the way the hotspot flicker was: watch the
 * thing that would flicker, for a long time, while the camera settles and
 * afterwards. `data-cut` changes only when a wall is taken or given back,
 * so a wall flickering IS this string changing with the camera still.
 *
 * The drag ends on a threshold deliberately - a slow quarter turn leaves
 * the camera near a corner, which is where the hysteresis has to work.
 */
await angle('iso')
await drag(46)
const flicker = await p.evaluate(
  () =>
    new Promise((done) => {
      const box = document.querySelector('[data-cut]')
      let last = box?.getAttribute('data-cut') ?? ''
      let changes = 0
      let frames = 0
      const tick = () => {
        const now = box?.getAttribute('data-cut') ?? ''
        if (now !== last) {
          changes++
          last = now
        }
        if (++frames < 600) requestAnimationFrame(tick)
        else done({ changes, frames, settledAs: last })
      }
      requestAnimationFrame(tick)
    }),
)
const noFlicker =
  `${flicker.changes === 0 ? 'PASS' : 'FAIL'}  no wall flickers in ${flicker.frames} frames ` +
  `after a drag that ends near a corner: ${flicker.changes} changes, holding "${flicker.settledAs}"`
console.log(noFlicker)

// The turn must BE a turn. Eighteen identical frames once passed for
// evidence here; a harness that cannot tell them apart proves nothing.
const turn = rows.filter((r) => r.name.startsWith('20-turn-'))
const distinct = new Set(turn.map((r) => r.hash)).size
const turned = `${distinct === turn.length ? 'PASS' : 'FAIL'}  the camera moved between every turn frame: ` +
  `${distinct} distinct of ${turn.length}`
console.log(turned)

/**
 * Every leaf open, inside the cutaway.
 *
 * The one interaction the cut invents. A door hinges on the wall line and
 * swings OUTWARD, so when its wall is taken away the leaf is on the
 * removed side for the whole of its travel and goes with it - the thing
 * to check is that it goes cleanly and does not leave half a door
 * hanging in the air. The leaves on the two walls that are still there
 * must swing as they always did.
 */
await p.click('[data-testid="open-all"]').catch(async () => {
  await p.getByRole('button', { name: /Open all|Alles öffnen/ }).click()
})
await p.waitForTimeout(1800)
rows.push(await shot('40-open-all'))
await drag(180)
rows.push(await shot('41-open-all-turned'))

const report = [
  `# cutaway: ${WHICH}`,
  '',
  '| frame | walls cut | see-through layers crossed | what the ray met |',
  '|---|---|---|---|',
  ...rows.map(
    (r) =>
      `| ${r.name} | ${r.cut} | ${r.error ? 'ERROR ' + r.error : r.clear} | ${
        r.names ? r.names.join(' → ') : ''
      } |`,
  ),
  '',
  turned,
  noFlicker,
  '',
  `console errors: ${errors.length}`,
  ...errors.slice(0, 10).map((e) => `  ${e}`),
].join('\n')
writeFileSync(join(OUT, 'layers.md'), report)
console.log(report)

await browser.close()

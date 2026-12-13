/**
 * Moving between the three ways of looking.
 *
 *   node qa/shot_transitions.mjs     -> qa/transitions/*.png
 *
 * The acceptance item with teeth is "no camera movement through solid
 * geometry", and it is checked in two parts. The application says which
 * kind of move it chose and what the rays hit (the curtain's data-why), and
 * the harness samples where the eye actually went and checks it stayed on
 * the polyline that was tested - start, the gate outside the door, the
 * threshold just inside, the standing place. A path that was tested clear
 * and then followed is a path through nothing solid.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops'
const OUT = join(ROOT, 'qa/transitions')
mkdirSync(OUT, { recursive: true })

/** The measured points, read from the generated module so they cannot drift. */
const src = readFileSync(join(ROOT, 'configurator/src/scene/viewpoints.ts'), 'utf8')
const num = (re) => Number(src.match(re)?.[1])
const WALK = { x: num(/\n\s*x: ([-\d.]+),/), z: num(/\n\s*z: ([-\d.]+),/), eye: num(/eye: ([-\d.]+),/) }
const ENTRY = {
  x: num(/ENTRY = \{ x: ([-\d.]+)/),
  y: num(/ENTRY = \{ x: [-\d.]+, y: ([-\d.]+)/),
  z: num(/ENTRY = \{ x: [-\d.]+, y: [-\d.]+, z: ([-\d.]+)/),
  inZ: num(/inZ: ([-\d.]+)/),
}
const FLOOR = num(/floor: ([-\d.]+),/)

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

async function page(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts })
  const p = await ctx.newPage()
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  p.on('pageerror', (e) => errors.push(String(e)))
  await p.addInitScript(() => localStorage.clear())
  return { ctx, p }
}

const load = async (p, code = 'pro.wheels.autoPopHole') => {
  await p.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await p.waitForSelector('[data-testid="options-panel"]')
  await p.waitForTimeout(2800)
}

/**
 * Click a mode and record what happened, from inside the page.
 *
 * Sampling from Node cannot see a frame; the round trip is slower than the
 * move. This installs a rAF recorder, clicks, and reads the trace back.
 */
const run = (p, testid, ms = 2400) =>
  p.evaluate(
    ({ testid, ms }) =>
      new Promise((done) => {
        const canvas = document.querySelector('canvas')
        const curtain = document.querySelector('[data-testid="curtain"]')
        const trace = []
        const t0 = performance.now()
        const tick = () => {
          const t = performance.now() - t0
          trace.push({
            t: Math.round(t),
            eye: canvas?.dataset.eye ?? '',
            curtain: Number(getComputedStyle(curtain).opacity),
            markers: [...document.querySelectorAll('[data-testid="hotspot"]')].filter((b) => {
              const layer = document.querySelector('[data-testid="hotspot-layer"]')
              if (Number(getComputedStyle(layer).opacity) < 0.5) return false
              for (let e = b; e && e !== document.body; e = e.parentElement)
                if (getComputedStyle(e).visibility === 'hidden') return false
              return true
            }).length,
          })
          if (t < ms) requestAnimationFrame(tick)
          else done({ trace, why: curtain.getAttribute('data-why') })
        }
        document.querySelector(`[data-testid="${testid}"]`).click()
        requestAnimationFrame(tick)
      }),
    { testid, ms },
  )

const vec = (s) => (s ? s.split(',').map(Number) : null)
/** Distance from a point to a polyline, in metres. */
const offPath = (pt, line) => {
  let best = Infinity
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i]
    const b = line[i + 1]
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const ap = [pt[0] - a[0], pt[1] - a[1], pt[2] - a[2]]
    const len2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2
    const t = len2 ? Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / len2)) : 0
    const d = Math.hypot(ap[0] - t * ab[0], ap[1] - t * ab[1], ap[2] - t * ab[2])
    best = Math.min(best, d)
  }
  return best
}

// ====================================================================== //
console.log('\n--- view transitions ---')
const { ctx, p } = await page()
await load(p)

// ---------------------------------------------------- the selector ----
expect('three modes offered', await p.locator('[data-testid="view-modes"] button').count(), 3)
for (const [id, label] of [['exterior', 'Exterior'], ['cutaway', 'Cutaway'], ['walk', 'Step inside']])
  expect(`${id} is named`, (await p.locator(`[data-testid="mode-${id}"]`).innerText()).trim(), label)
expect('the current mode says so', await p.getAttribute('[data-testid="mode-exterior"]', 'aria-pressed'), 'true')
await p.screenshot({ path: join(OUT, '01-exterior.png') })

// Keyboard: tab to the selector and operate it with the keyboard alone.
await p.evaluate(() => document.querySelector('[data-testid="mode-cutaway"]').focus())
const focusRing = await p.evaluate(() => {
  const el = document.querySelector('[data-testid="mode-cutaway"]')
  const s = getComputedStyle(el)
  return { outline: s.outlineStyle, width: s.outlineWidth, focused: el === document.activeElement }
})
expect('a mode button takes keyboard focus', focusRing.focused, true)
await p.keyboard.press('Enter')
await p.waitForTimeout(1600)
expect('and operates with the keyboard', await p.getAttribute('[data-testid="mode-cutaway"]', 'aria-pressed'), 'true')
await p.screenshot({ path: join(OUT, '02-cutaway.png') })

// ------------------------------------------- cutaway to inside: fade --
let r = await run(p, 'mode-walk')
notes.push(`from the cutaway: ${r.why}`)
expect('going in from the cutaway is a cut, because the roof has to come back', r.why, 'fade-in:cutaway-shell')
within('the curtain was raised', Math.max(...r.trace.map((s) => s.curtain)), 0.9, 1)
expect('and lowered again', r.trace[r.trace.length - 1].curtain < 0.02, true)
const coveredFade = r.trace.filter((s) => s.curtain > 0.05)
expect('no markers while the curtain is up', Math.max(...coveredFade.map((s) => s.markers)), 0)
const fadeSpan =
  r.trace.find((s) => s.curtain > 0.95).t - r.trace.find((s) => s.curtain > 0.02).t
notes.push(`fade out took ${fadeSpan} ms`)
await p.screenshot({ path: join(OUT, '03-inside-after-fade.png') })

// ----------------------------------------------- back out, and shut --
await p.click('[data-testid="mode-exterior"]')
await p.waitForTimeout(2000)

// ------------------------------------------- door shut: still a fade --
r = await run(p, 'mode-walk')
notes.push(`door shut: ${r.why}`)
expect('a shut door is not a way in', r.why.startsWith('fade-in:door'), true)
await p.click('[data-testid="mode-exterior"]')
await p.waitForTimeout(2000)

// ------------------------------------------------ door open: a glide --
await p.click('[data-testid="open-all"]')
await p.waitForTimeout(1800)
await p.screenshot({ path: join(OUT, '04-at-the-door.png') })
r = await run(p, 'mode-walk', 2600)
notes.push(`door open: ${r.why}`)
expect('an open door is', r.why, 'glide-in')
expect('and the curtain stays down for it', Math.max(...r.trace.map((s) => s.curtain)) < 0.02, true)

// The eye keeps being published after the move ends, so the trace does not
// say when it stopped - the positions do. The glide is the stretch from the
// first sample to the last one that is not yet at the standing place.
const seen = r.trace.filter((s) => s.eye).map((s) => ({ t: s.t, p: vec(s.eye), eye: s.eye }))
const first = seen[0]
const end = seen[seen.length - 1]
let endIdx = seen.length - 1
while (endIdx > 0 && seen[endIdx - 1].eye === end.eye) endIdx--
const moved = seen.slice(0, endIdx + 1)
const last = moved[moved.length - 1]
const span = last.t - first.t
notes.push(`the glide ran ${span} ms over ${new Set(moved.map((m) => m.eye)).size} distinct positions`)
within('the glide is inside the brief\'s 600-1000 ms', span, 600, 1000)
expect('and it ends at the measured standing place',
  `${last.p[0].toFixed(3)},${last.p[2].toFixed(3)}`, `${WALK.x.toFixed(3)},${WALK.z.toFixed(3)}`)

// The tested polyline. Every sample has to be on it.
const eyeY = last.p[1]
const line = [
  first.p,
  [ENTRY.x, eyeY, ENTRY.z],
  [ENTRY.x, eyeY, ENTRY.inZ],
  [WALK.x, eyeY, WALK.z],
]
const strayed = Math.max(...moved.map((m) => offPath(m.p, line)))
notes.push(`furthest the camera strayed from the tested path: ${strayed.toFixed(4)} m`)
within('the camera stayed on the path that was tested', Number(strayed.toFixed(3)), 0, 0.01)
// Only while it is moving. Afterwards they are meant to come back, and
// the samples past the end of the glide are the proof that they do.
const duringGlide = r.trace.filter((s) => s.t <= last.t)
expect('no markers at any point of the glide', Math.max(...duringGlide.map((s) => s.markers)), 0)
const afterGlide = r.trace.filter((s) => s.t > last.t + 600)
notes.push(`markers back ${afterGlide.length ? Math.max(...afterGlide.map((s) => s.markers)) : 0} after it`)
await p.screenshot({ path: join(OUT, '05-glided-in.png') })

// The move itself, frame by frame: the brief asks for actual evidence, and
// a still of the two ends is not evidence of what happens between them.
await p.click('[data-testid="mode-exterior"]')
await p.waitForTimeout(2100)
await p.screenshot({ path: join(OUT, 'glide-0.png') })
await p.click('[data-testid="mode-walk"]')
for (let i = 1; i <= 5; i++) {
  await p.waitForTimeout(i === 1 ? 140 : 150)
  await p.screenshot({ path: join(OUT, `glide-${i}.png`) })
}
await p.waitForTimeout(900)
await p.screenshot({ path: join(OUT, 'glide-6.png') })

// --------------------------------------------- and back out the door --
r = await run(p, 'mode-exterior', 2600)
notes.push(`leaving: ${r.why}`)
expect('and you can walk back out of it', r.why, 'glide-out')
expect('with the curtain down', Math.max(...r.trace.map((s) => s.curtain)) < 0.02, true)
await p.waitForTimeout(900)
expect('markers come back outside', (await p.locator('[data-testid="hotspot"]').count()) > 0, true)
await p.screenshot({ path: join(OUT, '06-back-outside.png') })

// ------------------------------------------- nothing about the order --
const link = () => p.evaluate(() => location.search)
// The rail has no single testid; the on-request line and the headline
// figure between them are what a customer reads as "the price".
const price = () =>
  p.evaluate(() => {
    const rail = document.querySelector('[data-testid="open-summary"]')?.closest('div')?.parentElement
    return rail ? rail.innerText.replace(/\s+/g, ' ').trim() : ''
  })
const before = { link: await link(), price: await price() }
for (const m of ['mode-cutaway', 'mode-walk', 'mode-cutaway', 'mode-exterior']) {
  await p.click(`[data-testid="${m}"]`)
  await p.waitForTimeout(1900)
}
expect('the share link is untouched by a tour of the modes', await link(), before.link)
expect('and so is the price', await price(), before.price)

// ------------------------------------------------ guidance and reset --
await p.click('[data-testid="mode-walk"]')
await p.waitForTimeout(2000)
expect('the instruction is the one the brief asked for',
  (await p.locator('[data-testid="walk-panel"]').innerText()).includes('Drag to look around.'), true)
expect('a reset is offered', await p.locator('[data-testid="walk-reset"]').count(), 1)
await p.mouse.move(620, 460)
await p.mouse.down()
await p.mouse.move(980, 560, { steps: 12 })
await p.mouse.up()
await p.waitForTimeout(700)
const turned = await p.evaluate(() => document.querySelector('canvas').dataset.look)
await p.click('[data-testid="walk-reset"]')
await p.waitForTimeout(1200)
const reset = await p.evaluate(() => document.querySelector('canvas').dataset.look)
notes.push(`look before reset ${turned}, after ${reset}`)
expect('and it puts the view back', reset.startsWith('0.0,-8.0'), true)
await p.screenshot({ path: join(OUT, '07-reset.png') })
await ctx.close()

// ------------------------------------------------------ German ----
{
  const { ctx, p } = await page({ locale: 'de-DE' })
  await load(p)
  for (const [id, label] of [['exterior', 'Außenansicht'], ['cutaway', 'Schnittansicht'], ['walk', 'Innenrundgang']])
    expect(`${id} in German`, (await p.locator(`[data-testid="mode-${id}"]`).innerText()).trim(), label)
  await p.click('[data-testid="mode-walk"]')
  await p.waitForTimeout(2000)
  expect('the German instruction',
    (await p.locator('[data-testid="walk-panel"]').innerText()).includes('Ziehen, um sich umzusehen.'), true)
  await p.screenshot({ path: join(OUT, '08-german.png') })
  await ctx.close()
}

// ------------------------------------------------- reduced motion ----
{
  const { ctx, p } = await page({ reducedMotion: 'reduce' })
  await load(p)
  await p.click('[data-testid="open-all"]')
  await p.waitForTimeout(1800)
  const rr = await run(p, 'mode-walk', 1600)
  notes.push(`reduced motion: ${rr.why}`)
  expect('no camera glide when motion is not wanted', rr.why, 'fade-in:reduced-motion')
  const up = rr.trace.find((s) => s.curtain > 0.02)
  const full = rr.trace.find((s) => s.curtain > 0.95)
  const shortFade = full.t - up.t
  const steps = rr.trace.filter((s) => s.curtain > 0.02 && s.curtain < 0.95).length
  notes.push(
    `reduced-motion fade out measured ${shortFade} ms over ${steps} intermediate frames,` +
      ` against ${fadeSpan} ms normally (configured 90 ms against 240 ms).` +
      (steps === 0 ? ' It completed inside one sampled frame, which the brief allows.' : ''),
  )
  within('and the fade is shortened', shortFade, 0, Math.max(60, fadeSpan - 60))
  expect('but the customer still gets inside', (await p.locator('[data-testid="walk-panel"]').count()) > 0, true)
  await p.screenshot({ path: join(OUT, '09-reduced-motion.png') })
  await ctx.close()
}

// -------------------------------------------------------- mobile ----
{
  const { ctx, p } = await page({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await load(p)
  expect('the selector is reachable on a phone', await p.locator('[data-testid="mode-walk"]').isVisible(), true)
  await p.click('[data-testid="mode-walk"]')
  await p.waitForTimeout(2100)
  expect('and gets the customer inside', await p.locator('[data-testid="walk-panel"]').count(), 1)
  await p.screenshot({ path: join(OUT, '10-phone-inside.png') })
  await p.click('[data-testid="walk-exit"]')
  await p.waitForTimeout(2100)
  expect('and back out', await p.locator('[data-testid="walk-panel"]').count(), 0)
  await p.screenshot({ path: join(OUT, '11-phone-back.png') })
  await ctx.close()
}

// ====================================================================== //
expect('no console errors', errors.length, 0)
const fails = checks.filter((c) => c.startsWith('FAIL'))
const report = [
  '# View transitions - validation',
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

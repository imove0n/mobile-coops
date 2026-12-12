/**
 * Frame rate and load timing, measured rather than guessed.
 *
 *   node qa/measure_perf.mjs before      (dev server must be on 5175)
 *   node qa/measure_perf.mjs after
 *
 * Writes qa/perf-<tag>.json and prints a table. Always run both halves
 * against the SAME server mode - a dev build and a production build are not
 * comparable, and the point of this file is a comparison.
 */
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'

const TAG = process.argv[2] ?? 'before'
const OUT = `c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/perf-${TAG}.json`

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-gpu', '--use-gl=angle', '--ignore-gpu-blocklist'],
})

/**
 * Headless Chrome caps requestAnimationFrame at about 200/s, and this machine
 * has a real GPU, so an uncapped fps reading is saturated and says nothing:
 * it reads 200 at 1440x900 and still 200 at 2560x1440 with dpr 2. Two things
 * are measured instead.
 *
 * 1. fps with the CPU throttled 6x, which is roughly a mid-range laptop and is
 *    what the performance budget actually talks about. That falls below the
 *    cap, so a regression shows up.
 * 2. draw calls per frame, counted by wrapping the WebGL entry points before
 *    the page loads. No application code is involved, so the count is honest
 *    and comparable across versions.
 */
const COUNTER = `
  (() => {
    let calls = 0, frames = 0
    for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      for (const fn of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
        const orig = proto[fn]
        if (!orig) continue
        proto[fn] = function (...a) { calls++; return orig.apply(this, a) }
      }
    }
    const tick = () => { frames++; requestAnimationFrame(tick) }
    requestAnimationFrame(tick)
    window.__drawStats = () => ({ calls, frames, perFrame: frames ? +(calls / frames).toFixed(1) : 0 })
    window.__drawReset = () => { calls = 0; frames = 0 }
  })()
`

/** Count real animation frames over a window. */
const fps = (page, ms) =>
  page.evaluate(
    (ms) =>
      new Promise((done) => {
        let n = 0
        const t0 = performance.now()
        const tick = () => {
          n++
          if (performance.now() - t0 < ms) requestAnimationFrame(tick)
          else done(+(n / ((performance.now() - t0) / 1000)).toFixed(1))
        }
        requestAnimationFrame(tick)
      }),
    ms,
  )

async function run(viewport, label) {
  const page = await browser.newPage({ viewport })
  await page.addInitScript(COUNTER)
  const cdp = await page.context().newCDPSession(page)
  const marks = {}
  page.on('response', (r) => {
    if (r.url().endsWith('.glb')) marks.glb = Date.now()
  })
  const t0 = Date.now()
  await page.goto('http://localhost:5175/', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-testid="options-panel"]', { timeout: 30000 })
  marks.panel = Date.now()
  await page.waitForTimeout(3000)

  const out = {
    label,
    viewport,
    msToPanel: marks.panel - t0,
    msToKit: marks.glb ? marks.glb - t0 : null,
    iso: await fps(page, 3000),
  }
  await page.evaluate(() => window.__drawReset())
  await page.waitForTimeout(2000)
  out.drawCallsPerFrame = (await page.evaluate(() => window.__drawStats())).perFrame

  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await page.waitForTimeout(1200)
  out.isoThrottled6x = await fps(page, 3000)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await page.click('[data-testid="view-presets"] [data-value="inside"]')
  await page.waitForTimeout(1200)
  out.inside = await fps(page, 3000)
  await page.evaluate(() => window.__drawReset())
  await page.waitForTimeout(2000)
  out.insideDrawCalls = (await page.evaluate(() => window.__drawStats())).perFrame
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await page.waitForTimeout(1200)
  out.insideThrottled6x = await fps(page, 3000)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })

  await page.click('[data-testid="view-presets"] [data-value="iso"]')
  // On a phone the configuration lives behind the sheet handle, so the
  // product owns the screen on arrival. Open it before reaching for a card.
  const handle = page.locator('[data-testid="sheet-toggle"]')
  if (await handle.isVisible()) {
    await handle.click()
    await page.waitForTimeout(900)
  }
  await page.click('[data-testid="pack-choice"] [data-value="elite"]')
  for (const id of ['skirt', 'largeDoor']) {
    const box = page.locator(`[data-testid="option-list"] [data-value="${id}"] input`)
    if (!(await box.isDisabled())) await box.check()
  }
  // Shut the sheet again: with it open the viewer's own controls are out of
  // the way, which is the point of the sheet.
  if (await handle.isVisible()) {
    await handle.click()
    await page.waitForTimeout(800)
  }
  await page.click('[data-testid="open-all"]')
  await page.waitForTimeout(1600)
  out.everythingOpen = await fps(page, 3000)

  await page.close()
  return out
}

const results = [
  await run({ width: 1440, height: 900 }, 'desktop 1440x900'),
  await run({ width: 390, height: 844 }, 'phone 390x844'),
]
writeFileSync(OUT, JSON.stringify({ tag: TAG, at: new Date().toISOString(), results }, null, 2))

console.log(`\n${TAG}`)
console.log(
  'viewport              to kit    iso  inside  open |  iso@6x inside@6x | draws/f  inside draws/f',
)
for (const r of results) {
  console.log(
    `${r.label.padEnd(20)} ${String(r.msToKit + 'ms').padStart(7)} ` +
      `${String(r.iso).padStart(6)} ${String(r.inside).padStart(7)} ${String(r.everythingOpen).padStart(5)} | ` +
      `${String(r.isoThrottled6x).padStart(7)} ${String(r.insideThrottled6x).padStart(9)} | ` +
      `${String(r.drawCallsPerFrame).padStart(7)} ${String(r.insideDrawCalls).padStart(15)}`,
  )
}
console.log('->', OUT)
await browser.close()

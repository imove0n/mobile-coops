/**
 * What the interior tour costs, in the same units as every other phase.
 *
 *   node qa/measure_walk.mjs
 *
 * The technique is lifted from qa/measure_perf.mjs, which is left alone so
 * its numbers stay comparable across the whole programme: fps at a 6x CPU
 * throttle, because the raw rate saturates at the rAF cap on this machine,
 * and draw calls per frame counted by wrapping the WebGL entry points before
 * the page loads, so no application code is involved.
 */
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'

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
const fps = (page, ms) =>
  page.evaluate((ms) =>
    new Promise((done) => {
      let n = 0
      const t0 = performance.now()
      const tick = () => {
        n++
        if (performance.now() - t0 < ms) requestAnimationFrame(tick)
        else done(+(n / ((performance.now() - t0) / 1000)).toFixed(1))
      }
      requestAnimationFrame(tick)
    }), ms)

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const rows = []
for (const [label, vp] of [
  ['desktop 1440x900', { width: 1440, height: 900 }],
  ['phone 390x844', { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({ viewport: vp })
  await page.addInitScript(() => localStorage.clear())
  await page.addInitScript(COUNTER)
  const cdp = await page.context().newCDPSession(page)
  await page.goto('http://localhost:5175/?c=pro.wheels.autoPopHole', { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(2800)

  await page.click('[data-testid="walk-toggle"]')
  await page.waitForTimeout(1800)
  await page.evaluate(() => window.__drawReset())
  await page.waitForTimeout(1200)
  const draws = (await page.evaluate(() => window.__drawStats())).perFrame

  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  const still = await fps(page, 2500)
  // And while the view is actually being turned, which is the frame that
  // matters: the markers are faded, the occlusion is not running, and the
  // camera is writing a new quaternion every frame.
  await page.mouse.move(vp.width / 2, vp.height / 2)
  await page.mouse.down()
  const turning = await Promise.all([
    fps(page, 2500),
    (async () => {
      for (let i = 0; i < 25; i++) {
        await page.mouse.move(vp.width / 2 + ((i % 10) - 5) * 30, vp.height / 2 + (i % 6) * 10)
        await page.waitForTimeout(90)
      }
    })(),
  ])
  await page.mouse.up()
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })

  rows.push({ label, draws, still: still, turning: turning[0] })
  console.log(
    `${label.padEnd(20)} draws/f ${String(draws).padStart(6)} | still@6x ${String(still).padStart(6)} | turning@6x ${String(turning[0]).padStart(6)}`,
  )
  await page.close()
}
writeFileSync(
  'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/perf-walk.json',
  JSON.stringify(rows, null, 2),
)
await browser.close()

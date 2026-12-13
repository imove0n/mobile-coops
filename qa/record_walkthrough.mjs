/**
 * A short recording of the tour, because a still cannot show a camera that
 * turns.
 *
 *   node qa/record_walkthrough.mjs   -> qa/walkthrough/tour.webm
 *
 * Nothing is asserted here; shot_walkthrough.mjs does the checking. This is
 * only the demonstration the brief asks for where one is available.
 */
import { chromium } from 'playwright-core'
import { readdirSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/walkthrough'
const TMP = join(OUT, '_video')
rmSync(TMP, { recursive: true, force: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: TMP, size: { width: 1280, height: 800 } },
})
const page = await ctx.newPage()
await page.addInitScript(() => localStorage.clear())
await page.goto('http://localhost:5175/?c=pro.wheels.autoPopHole-largeDoor-nestSlider', {
  waitUntil: 'networkidle',
})
await page.waitForSelector('[data-testid="options-panel"]')
await page.waitForTimeout(3000)

// The cutaway, then inside.
await page.click('[data-testid="view-presets"] [data-value="inside"]')
await page.waitForTimeout(2200)
await page.click('[data-testid="walk-enter"]')
await page.waitForTimeout(2200)

// Look around by hand, slowly, the way somebody would.
const sweep = async (dx, dy, steps = 40) => {
  await page.mouse.move(560, 420)
  await page.mouse.down()
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(560 + (dx * i) / steps, 420 + (dy * i) / steps)
    await page.waitForTimeout(16)
  }
  await page.mouse.up()
  await page.waitForTimeout(700)
}
await sweep(520, 0)
await sweep(-900, -120)
await sweep(0, 260)
await page.waitForTimeout(900)

// Then the headings, which is how a customer would really use it.
for (const key of ['lookNest', 'lookPerches', 'lookFeed', 'lookWater']) {
  await page.click(`[data-testid="walk-look"][data-value="${key}"]`)
  await page.waitForTimeout(2000)
}
await page.waitForTimeout(600)
await page.click('[data-testid="walk-exit"]')
await page.waitForTimeout(2400)

const video = page.video()
await ctx.close()
await browser.close()
if (video) {
  const path = await video.path()
  renameSync(path, join(OUT, 'tour.webm'))
}
for (const f of readdirSync(TMP)) rmSync(join(TMP, f), { force: true })
rmSync(TMP, { recursive: true, force: true })
console.log('-> qa/walkthrough/tour.webm')

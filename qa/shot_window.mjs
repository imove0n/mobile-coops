/**
 * The window, from inside and from outside, measured.
 *
 *   node qa/shot_window.mjs  -> qa/geometry/browser/w*.png
 *
 * The sash was an opaque stand-in whose colour had been multiplied by 0.15
 * so its EXTERIOR reflection would land on the photograph. Making it
 * transmissive has to be checked on both sides, because the exterior figure
 * is one the photorealism phases calibrated and this must not quietly undo
 * it: from outside the sash against the lit wall, from inside the sash
 * against being black.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/geometry/browser'
const TAG = process.argv[2] ?? 'after'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
await page.addInitScript(() => localStorage.clear())

/** Mean sRGB luminance of a patch of the canvas, 0..1. */
const patch = async (rect) => {
  const b64 = (await page.locator('canvas').screenshot()).toString('base64')
  return page.evaluate(async ({ data, rect }) => {
    const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob())
    const cv = new OffscreenCanvas(img.width, img.height)
    const g = cv.getContext('2d')
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, img.width, img.height).data
    let s = 0
    let n = 0
    for (let y = Math.floor(rect[1] * img.height); y < rect[3] * img.height; y += 2) {
      for (let x = Math.floor(rect[0] * img.width); x < rect[2] * img.width; x += 2) {
        const k = (y * img.width + x) * 4
        s += (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255
        n++
      }
    }
    return Math.round((s / n) * 1000) / 1000
  }, { data: b64, rect })
}

const load = async (code) => {
  await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="options-panel"]')
  await page.waitForTimeout(3200)
}

// ---- from inside ------------------------------------------------------
await load('pro.wheels')
await page.click('[data-testid="hotspot-toggle"]')
await page.waitForTimeout(600)
await page.click('[data-testid="mode-walk"]')
await page.waitForTimeout(2600)
// The windows are on the side walls; turn to face one.
await page.mouse.move(700, 500)
await page.mouse.down()
await page.mouse.move(1180, 520, { steps: 14 })
await page.mouse.up()
await page.waitForTimeout(1400)
await page.screenshot({ path: join(OUT, `w01-window-inside-${TAG}.png`) })
const inside = await patch([0.30, 0.30, 0.52, 0.60])
console.log(`inside, sash patch: ${inside}`)

// ---- from outside -----------------------------------------------------
await page.click('[data-testid="mode-exterior"]')
await page.waitForTimeout(2400)
await page.click('[data-testid="view-presets"] [data-value="side"]')
await page.waitForTimeout(2400)
await page.mouse.move(700, 500)
await page.mouse.wheel(0, -500)
await page.waitForTimeout(1600)
await page.screenshot({ path: join(OUT, `w03-window-outside-${TAG}.png`) })
const sash = await patch([0.395, 0.455, 0.435, 0.525])
const lit = await patch([0.30, 0.62, 0.40, 0.70])
console.log(`outside, sash ${sash}, lit wall ${lit}, ratio ${(sash / lit).toFixed(2)} (blender target ~0.30)`)
console.log('console errors:', errors.length ? errors.slice(0, 4) : 'none')
await browser.close()

/**
 * Calibrate the BROWSER against the manufacturer's studio photograph.
 *
 * The same loop blender/studio.py went through, run on a real screenshot
 * from a real browser instead of on a Cycles render: sample the lit door
 * wall and the shaded side wall, and compare them with the same patches on
 * 26-Q0040-SP-01-hauptbild.jpg.
 *
 * three.js will not reproduce Blender's numbers from Blender's settings - it
 * rasterises against a prefiltered environment map where Cycles path-traces
 * a room. So the settings differ and the MEASUREMENT is what has to match.
 *
 *   node qa/photorealism/calibrate_browser.mjs [url]
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const URL = process.argv[2] || 'http://localhost:5175/?c=pro.wheels.skirt'
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/photorealism/browser'
mkdirSync(OUT, { recursive: true })

// Linear display values, measured off the photograph in Phase 02.
const TARGET_LIT = [0.1248, 0.2159, 0.147]
const TARGET_SHADE = [0.0331, 0.0561, 0.0409]

// Fractions of the CANVAS. The door wall faces the camera-left in the
// default three-quarter view and the side wall carries the window.
// Fractions of the SHOT. Chosen off a screenshot and kept clear of the
// hotspot markers, which are DOM dots over the canvas and would otherwise
// drag a patch towards white.
const PATCHES = {
  lit: [0.117, 0.581, 0.199, 0.686],      // door wall, below the egg hatch
  shade: [0.310, 0.620, 0.450, 0.690],    // side wall, below the window
  // NOT the sweep: the floor runs to 110 m and everything past the fog's
  // far plane is pure fog colour, so this patch measures the HORIZON. It
  // read a constant 0.5089 through four rounds of changing the backdrop,
  // which is how the confusion surfaced.
  horizon: [0.030, 0.120, 0.090, 0.200],
  sweep: [0.030, 0.082, 0.090, 0.094],
  // Two surfaces that the Blender renders say should be well below the lit
  // wall, and that a prefiltered environment map can easily push above it:
  // a satin roof seen near grazing, and a glossy polycarbonate sash.
  // INSIDE the slab, not across its lower edge. The first placement
  // straddled the edge and two thirds of it was wall and trim, which is why
  // blacking the roof out entirely still left the patch reading 0.23.
  roof: [0.230, 0.333, 0.330, 0.343],
  sash: [0.395, 0.455, 0.435, 0.525],
}

const b = await chromium.launch({ executablePath: CHROME })
const page = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

await page.goto(URL, { waitUntil: 'load' })
await page.waitForSelector('[data-testid="options-panel"]', { timeout: 60000 })
await page.waitForTimeout(5200)

const canvas = page.locator('[data-testid="scene"] canvas')
const shot = await canvas.screenshot({ path: `${OUT}/calibrate.png` })

const out = await page.evaluate(
  async ([b64, patches]) => {
    const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob())
    const c = new OffscreenCanvas(img.width, img.height)
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, img.width, img.height).data
    const toLin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))
    const res = {}
    for (const [name, [x0, y0, x1, y1]] of Object.entries(patches)) {
      const acc = [[], [], []]
      for (let y = Math.floor(y0 * img.height); y < y1 * img.height; y += 2) {
        for (let x = Math.floor(x0 * img.width); x < x1 * img.width; x += 2) {
          const i = (y * img.width + x) * 4
          for (let k = 0; k < 3; k++) acc[k].push(toLin(d[i + k] / 255))
        }
      }
      res[name] = acc.map((a) => a.sort((p, q) => p - q)[Math.floor(a.length / 2)])
    }
    res.size = [img.width, img.height]
    return res
  },
  [shot.toString('base64'), PATCHES],
)

const show = (tag, got, want) => {
  if (!want) return console.log(`${tag.padEnd(9)} ${got.map((v) => v.toFixed(4)).join(' ')}`)
  const r = got.map((v, i) => v / want[i])
  console.log(
    `${tag.padEnd(9)} got ${got.map((v) => v.toFixed(4)).join(' ')}` +
      `   want ${want.map((v) => v.toFixed(4)).join(' ')}` +
      `   ratio ${r.map((v) => v.toFixed(2)).join(' ')}`,
  )
}
console.log('canvas', out.size.join('x'))
show('lit', out.lit, TARGET_LIT)
show('shade', out.shade, TARGET_SHADE)
show('horizon', out.horizon)
show('sweep', out.sweep)
show('roof', out.roof)
show('sash', out.sash)
console.log(
  `ratios    roof/lit ${(out.roof[1] / out.lit[1]).toFixed(2)} (blender 0.50)` +
    `   sash/lit ${(out.sash[1] / out.lit[1]).toFixed(2)} (blender 0.30)`,
)
console.log(
  `contrast  got ${(out.lit[1] / out.shade[1]).toFixed(2)}   want ${(TARGET_LIT[1] / TARGET_SHADE[1]).toFixed(2)}`,
)
console.log('console errors:', errors.length ? errors.slice(0, 3).join(' | ') : 'none')
await b.close()

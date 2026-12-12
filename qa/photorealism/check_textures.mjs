/**
 * Do the maps actually reach the GPU in a browser?
 *
 * The brief says to verify the exported asset rather than assume Blender's
 * materials transfer. Parsing the GLB proves the bytes are in the file; it
 * does not prove three.js accepted EXT_texture_webp, decoded the WebP, and
 * uploaded it. Two things could fail silently between the two: the loader
 * can skip an extension it does not know, and a decode failure leaves a
 * material with a null map and no error.
 *
 * So this watches the WebGL call itself. Every texImage2D that carries an
 * image source is recorded with the size of that source, before anything
 * can swallow the result.
 */
import { chromium } from 'playwright-core'

// With the SOLAR option, because the PV maps belong to a part the default
// configuration does not include - and a texture on a part that is not in
// the scene is never uploaded. The first run of this check read that as a
// failure and it was the check that was wrong.
const URL = process.argv[2] || 'http://localhost:5175/?c=elite.wheels.solar-skirt'
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const EXPECT = { 512: 8, 256: 2, 128: 2 }   // paint/zinc/ply/pv, rubber, turf

const b = await chromium.launch({ executablePath: CHROME, args: ['--use-gl=angle'] })
const page = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })

const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push(String(e)))

await page.addInitScript(() => {
  window.__tex = []
  // texImage2D is NOT where three.js uploads on WebGL2: it allocates with
  // texStorage2D and fills with texSubImage2D. Hooking only the first one
  // reports zero uploads on a page whose textures are perfectly fine, which
  // is exactly the false negative this check exists to avoid.
  const names = ['texImage2D', 'texSubImage2D']
  for (const proto of [WebGLRenderingContext, WebGL2RenderingContext]) {
    if (!proto) continue
    for (const fn of names) {
      const orig = proto.prototype[fn]
      if (!orig) continue
      proto.prototype[fn] = function (...a) {
        const src = a[a.length - 1]
        if (src && typeof src === 'object' && src.width && src.height) {
          window.__tex.push([src.width, src.height, fn])
        }
        return orig.apply(this, a)
      }
    }
  }
})

await page.goto(URL, { waitUntil: 'load' })
await page.waitForSelector('[data-testid="options-panel"]', { timeout: 60000 })
await page.waitForTimeout(6000)

const tex = await page.evaluate(() => window.__tex)
const seen = {}
for (const [w, h] of tex) if (w === h) seen[w] = (seen[w] || 0) + 1

console.log('texture uploads, square, by size:')
for (const k of Object.keys(seen).sort((a, b2) => b2 - a)) console.log(`  ${k}x${k}  ${seen[k]}`)

let fail = 0
for (const [size, n] of Object.entries(EXPECT)) {
  const got = seen[size] || 0
  const ok = got >= n
  if (!ok) fail++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${size}x${size}: expected >= ${n}, saw ${got}`)
}

// And the thing the maps are for: the kit must still draw.
const shot = 'qa/photorealism/materials/browser-after.png'
await page.screenshot({ path: shot })
console.log('shot', shot)
console.log('failures:', fail)
console.log('console errors:', errors.length ? errors.slice(0, 5).join(' | ') : 'none')
await b.close()
process.exit(fail || errors.length ? 1 : 0)

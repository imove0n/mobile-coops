/**
 * Phase 00 Step 5: isolate the cutaway's rendering artifacts, one variable
 * at a time, in the actual browser.
 *
 *   node qa/isolate_artifacts.mjs [port]   -> qa/mechanical/isolate-*.png
 *
 * The method is subtraction. Capture the scene, change ONE thing through
 * the live renderer, capture again, and count the pixels that moved. A
 * variable that is not the cause moves almost nothing.
 */
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PORT = process.argv[2] || '4175'
const OUT = 'qa/mechanical'
mkdirSync(OUT, { recursive: true })
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const browser = await chromium.launch(existsSync(CHROME) ? { executablePath: CHROME } : {})
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' })
await page.waitForSelector('[data-testid="options-panel"]')
await page.click('[data-testid="mode-cutaway"]')
await page.waitForTimeout(1800)

/* Reach the renderer. R3F keeps its store on the canvas, but the key has
   moved between versions, so look rather than assume. */
const found = await page.evaluate(() => {
  const c = document.querySelector('canvas')
  if (!c) return 'no canvas'
  for (const k of Object.getOwnPropertyNames(c)) {
    const v = c[k]
    const st = v?.root?.getState?.() ?? v?.getState?.()
    if (st?.gl) { window.__st = () => (c[k].root?.getState?.() ?? c[k].getState()); return k }
  }
  return null
})
console.log('renderer handle:', found)
if (!found) { console.log('CANNOT reach the renderer - stopping'); await browser.close(); process.exit(1) }

const info = await page.evaluate(() => {
  const s = window.__st()
  const g = s.gl
  return {
    shadowMapEnabled: g.shadowMap.enabled,
    shadowMapType: g.shadowMap.type,
    toneMapping: g.toneMapping,
    exposure: g.toneMappingExposure,
    localClipping: g.localClippingEnabled,
    calls: g.info.render.calls,
    triangles: g.info.render.triangles,
    programs: g.info.programs?.length ?? null,
    geometries: g.info.memory.geometries,
    textures: g.info.memory.textures,
    pixelRatio: g.getPixelRatio(),
  }
})
console.log('renderer:', JSON.stringify(info, null, 1))

const shot = async (n) => { await page.waitForTimeout(600); await page.screenshot({ path: join(OUT, n + '.png') }); return join(OUT, n + '.png') }

const diff = async (a, b) => page.evaluate(async ([pa, pb]) => {
  const load = async (u) => createImageBitmap(await (await fetch(u)).blob())
  const [ia, ib] = [await load(pa), await load(pb)]
  const c = new OffscreenCanvas(ia.width, ia.height)
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(ia, 0, 0); const A = g.getImageData(0, 0, ia.width, ia.height).data
  g.clearRect(0, 0, ia.width, ia.height)
  g.drawImage(ib, 0, 0); const B = g.getImageData(0, 0, ia.width, ia.height).data
  let moved = 0, max = 0
  for (let i = 0; i < A.length; i += 4) {
    const d = Math.max(Math.abs(A[i]-B[i]), Math.abs(A[i+1]-B[i+1]), Math.abs(A[i+2]-B[i+2]))
    if (d > 2) moved++
    if (d > max) max = d
  }
  return { moved, max, pct: +(100 * moved / (A.length / 4)).toFixed(2) }
}, [a, b])

const base = await shot('isolate-00-baseline')
const results = { renderer: info, tests: [] }

const run = async (name, mutate, restore) => {
  await page.evaluate(mutate)
  await page.waitForTimeout(900)
  const p = await shot('isolate-' + name)
  const d = await diff('/' + base.replace(/\\/g, '/').replace('qa/', '../qa/'), '/' + p)
  await page.evaluate(restore)
  await page.waitForTimeout(600)
  return d
}

// Serve the PNGs to the page by reading them as data URLs instead - simpler
// and avoids depending on how the dev server maps qa/.
const asData = async (p) => {
  const { readFileSync } = await import('node:fs')
  return 'data:image/png;base64,' + readFileSync(p).toString('base64')
}

const compare = async (name, mutate, restore) => {
  const before = await asData(base)
  await page.evaluate(mutate)
  await page.waitForTimeout(900)
  const p = await shot('isolate-' + name)
  const d = await diff(before, await asData(p))
  await page.evaluate(restore)
  await page.waitForTimeout(700)
  console.log(`  ${name.padEnd(26)} moved ${String(d.moved).padStart(8)} px (${String(d.pct).padStart(5)}%)  max channel ${d.max}`)
  results.tests.push({ name, ...d })
}

console.log('\nisolating, one variable at a time:')
await compare('shadows-off',
  () => { const g = window.__st().gl; g.shadowMap.enabled = false; g.shadowMap.needsUpdate = true; window.__st().scene.traverse(o => { if (o.material) o.material.needsUpdate = true }) },
  () => { const g = window.__st().gl; g.shadowMap.enabled = true; g.shadowMap.needsUpdate = true; window.__st().scene.traverse(o => { if (o.material) o.material.needsUpdate = true }) })

await compare('shadowtype-pcfsoft',
  () => { const g = window.__st().gl; g.shadowMap.type = 2; g.shadowMap.needsUpdate = true; window.__st().scene.traverse(o => { if (o.material) o.material.needsUpdate = true }) },
  () => { const g = window.__st().gl; g.shadowMap.type = 3; g.shadowMap.needsUpdate = true; window.__st().scene.traverse(o => { if (o.material) o.material.needsUpdate = true }) })

await compare('transparency-off',
  () => { window.__st().scene.traverse(o => { const m = o.material; if (m && m.transparent) { m.__t = true; m.transparent = false; m.needsUpdate = true } }) },
  () => { window.__st().scene.traverse(o => { const m = o.material; if (m && m.__t) { m.transparent = true; m.needsUpdate = true } }) })

await compare('tonemapping-off',
  () => { const g = window.__st().gl; g.__tm = g.toneMapping; g.toneMapping = 0; window.__st().scene.traverse(o => { if (o.material) o.material.needsUpdate = true }) },
  () => { const g = window.__st().gl; g.toneMapping = g.__tm; window.__st().scene.traverse(o => { if (o.material) o.material.needsUpdate = true }) })

await compare('contactshadows-off',
  () => { window.__st().scene.traverse(o => { if (o.name && /contact/i.test(o.name)) { o.__v = o.visible; o.visible = false } }) },
  () => { window.__st().scene.traverse(o => { if (o.__v !== undefined) o.visible = o.__v }) })

writeFileSync(join(OUT, 'isolate.json'), JSON.stringify(results, null, 2))
console.log('\nwrote ' + join(OUT, 'isolate.json'))
await browser.close()

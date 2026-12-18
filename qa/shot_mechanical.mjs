/**
 * Phase 00 of the mechanical-fidelity work: what the model ACTUALLY does
 * now, in the browser, as opposed to what a screenshot of the live site
 * shows.
 *
 *   node qa/shot_mechanical.mjs [port]     -> qa/mechanical/*.png
 *
 * This exists because the three screenshots in the brief were taken from
 * a build that does not contain 463cb2b. main is at a245874 and neither
 * the cheek correction nor the lid rework is on it, so a picture of the
 * live site is a picture of the state BEFORE both. Nothing here is a
 * claim about what the brief's images show; it is a record of what this
 * build does, so the two can be compared honestly.
 */
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PORT = process.argv[2] || '4175'
const OUT = 'qa/mechanical'
mkdirSync(OUT, { recursive: true })

// Playwright's own chromium is not in this machine's cache (only firefox and
// ffmpeg are), so every existing harness that calls chromium.launch() bare
// fails here too. Fall back to the system Chrome rather than pull a download.
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch(
  existsSync(CHROME) ? { executablePath: CHROME } : {})
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })

const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))

const shot = async (name) => {
  await page.waitForTimeout(700)
  await page.screenshot({ path: join(OUT, name + '.png') })
  return name
}

const report = { port: PORT, shots: [], notes: [] }
const note = (s) => { report.notes.push(s); console.log('  ' + s) }

await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' })
await page.waitForSelector('[data-testid="options-panel"]')
note('loaded')

// ---- what the manifest says the lid does, read from the running app ----
const opening = await page.evaluate(async () => {
  const r = await fetch('/models/coop_kit.json')
  const j = await r.json()
  return j.openings.find((o) => o.part === 'nest_lid')
})
report.nestLidOpening = opening
note('nest_lid opening in the served manifest: ' + JSON.stringify(opening))

// ---- 1. exterior -------------------------------------------------------
report.shots.push(await shot('01-exterior'))

// ---- 2. cutaway, for the artifact hunt ---------------------------------
await page.click('[data-testid="mode-cutaway"]')
await page.waitForTimeout(1400)
report.shots.push(await shot('02-cutaway'))
const cut = await page.getAttribute('[data-testid="scene-overlay"]', 'data-cut')
  .catch(() => null)
report.cutWalls = cut
note('cutaway is holding walls: ' + cut)

// ---- 3. step inside, and the nest ---------------------------------------
await page.click('[data-testid="mode-walk"]')
await page.waitForTimeout(1800)
report.shots.push(await shot('03-stepinside'))

// The nest hotspot is present in walk mode but NOT visible - it cannot be
// clicked there. qa/shot_interior.mjs drives the nest from the CUTAWAY, not
// from walk, which is why this was never noticed. Recorded, then the lid is
// opened where it can actually be reached.
const vis = async () => {
  const n = page.locator('[data-testid="hotspot"][data-value="nest"]')
  return { count: await n.count(), visible: await n.first().isVisible().catch(() => false) }
}
report.nestHotspotInWalk = await vis()
note('nest hotspot in WALK mode: ' + JSON.stringify(report.nestHotspotInWalk))

await page.click('[data-testid="mode-cutaway"]')
await page.waitForTimeout(1500)
report.nestHotspotInCutaway = await vis()
note('nest hotspot in CUTAWAY mode: ' + JSON.stringify(report.nestHotspotInCutaway))

// Markers hide themselves by an occlusion raycast, so in the default framing
// the nest's marker is behind the carcass and cannot be clicked in EITHER
// mode. Drive the leaves from 'Open all' instead, which is deterministic.
const openAll = page.locator('[data-testid="open-all"]')
report.openAllFound = (await openAll.count()) > 0
if (report.openAllFound) {
  await openAll.click()
  await page.waitForTimeout(260)
  report.shots.push(await shot('05-lids-opening'))
  await page.waitForTimeout(1600)
  report.shots.push(await shot('06-lids-open'))
  await openAll.click()
  await page.waitForTimeout(1800)
  report.shots.push(await shot('07-lids-shut-again'))
  note('leaves opened and shut through Open all')
} else {
  note('NO open-all control')
}

report.cutWalls = await page.getAttribute('[data-cut]', 'data-cut').catch(() => null)
note('cutaway walls (data-cut): ' + report.cutWalls)

// ---- 4. frame timing, where the user reports stuttering -----------------
const frames = await page.evaluate(() => new Promise((res) => {
  const t = []
  let last = performance.now()
  let n = 0
  const tick = () => {
    const now = performance.now()
    t.push(now - last)
    last = now
    if (++n < 240) requestAnimationFrame(tick)
    else res(t)
  }
  requestAnimationFrame(tick)
}))
const sorted = [...frames].slice(1).sort((a, b) => a - b)
const pct = (p) => sorted[Math.floor(sorted.length * p)]
report.frameMs = {
  median: +pct(0.5).toFixed(2),
  p95: +pct(0.95).toFixed(2),
  p99: +pct(0.99).toFixed(2),
  worst: +sorted[sorted.length - 1].toFixed(2),
  over33ms: sorted.filter((d) => d > 33).length,
  samples: sorted.length,
}
note('frame ms median ' + report.frameMs.median + '  p95 ' + report.frameMs.p95 +
     '  worst ' + report.frameMs.worst + '  frames over 33 ms: ' + report.frameMs.over33ms)

// ---- 5. what the renderer is carrying -----------------------------------
const info = await page.evaluate(() => {
  const c = document.querySelector('canvas')
  const g = c && (c.__r3f?.root?.getState?.().gl)
  if (!g) return null
  return { calls: g.info.render.calls, tris: g.info.render.triangles,
           progs: g.info.programs?.length ?? null,
           geometries: g.info.memory.geometries, textures: g.info.memory.textures }
})
report.renderer = info
note('renderer: ' + JSON.stringify(info))

report.consoleErrors = errors
note('console errors: ' + errors.length)

writeFileSync(join(OUT, 'baseline.json'), JSON.stringify(report, null, 2))
console.log('\nwrote ' + join(OUT, 'baseline.json'))
await browser.close()

/**
 * Shoot one configuration, named by its share code, for evidence.
 *
 *   node qa/shot_url.mjs pro.skids.skirt 14-skids-skirt side
 *
 * Deliberately separate from ../shoot_configurator.mjs, which is the
 * existing regression harness and is left exactly as it was. This one
 * exists so a single state can be pinned down without touching it.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const [code, name, view = 'iso'] = process.argv.slice(2)
if (!code || !name) throw new Error('usage: node qa/shot_url.mjs <config> <name> [view]')

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/baseline'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

await page.goto(`http://localhost:5175/?c=${code}`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForSelector('[data-testid="options-panel"]', { timeout: 30000 })
await page.waitForTimeout(2500)
await page.click(`[data-testid="view-presets"] [data-value="${view}"]`)
await page.waitForTimeout(900)
await page.screenshot({ path: join(OUT, name + '.png') })
console.log('shot', name, '|', page.url())
console.log('console errors:', errors.length ? errors : 'none')
await browser.close()

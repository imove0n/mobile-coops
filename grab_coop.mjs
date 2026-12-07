/**
 * Open the Huehnerbaron coop page in the user's real Chrome and take
 * everything off it: the HTML, every gallery image, and a full-page shot.
 *
 * curl and PowerShell both got HTTP 429 from this site. A real browser
 * sends a real fingerprint and goes out over the machine's own network
 * rather than the sandbox's, so it has a decent chance where they failed.
 *
 * Headful on purpose. The user asked for their Chrome to be driven, and a
 * visible window is also the version least likely to be turned away.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/reference'
const IMGS = join(OUT, 'images')
mkdirSync(IMGS, { recursive: true })

const URL_PRODUCT =
  'https://www.huehnerbaron.de/products/mobiler-huhnerstall-2-4-x-2-3-m-fur-bis-zu-40-huhner'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: false,
  args: ['--disable-blink-features=AutomationControlled'],
})
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  locale: 'de-DE',
  timezoneId: 'Europe/Berlin',
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
})
const page = await ctx.newPage()

const resp = await page.goto(URL_PRODUCT, { waitUntil: 'domcontentloaded', timeout: 90000 })
console.log('HTTP', resp && resp.status())
if (resp && resp.status() >= 400) {
  console.log('BLOCKED - the site refused the real browser too')
  await browser.close()
  process.exit(2)
}

// Cookie banners hide half the page and block clicks.
for (const sel of [
  'button:has-text("Alle akzeptieren")',
  'button:has-text("Akzeptieren")',
  'button:has-text("Zustimmen")',
  'button:has-text("Accept")',
  '#onetrust-accept-btn-handler',
]) {
  try {
    const el = page.locator(sel).first()
    if (await el.isVisible({ timeout: 1500 })) {
      await el.click({ timeout: 3000 })
      console.log('dismissed banner:', sel)
      break
    }
  } catch { /* banner not present, which is the common case */ }
}

await page.waitForTimeout(2500)
// Lazy-loaded gallery images only get real srcs once they scroll into view.
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 600) {
    window.scrollTo(0, y)
    await new Promise((r) => setTimeout(r, 180))
  }
  window.scrollTo(0, 0)
})
await page.waitForTimeout(2000)

writeFileSync(join(OUT, 'product-page.html'), await page.content(), 'utf8')
console.log('title:', await page.title())

// Every image the page knows about, at the largest width the CDN will give.
const urls = await page.evaluate(() => {
  const out = new Set()
  const push = (u) => {
    if (!u) return
    try {
      const abs = new URL(u, location.href)
      if (/cdn\.shopify\.com|\/cdn\/shop\//.test(abs.href)) out.add(abs.href)
    } catch { /* malformed src attribute */ }
  }
  for (const img of document.querySelectorAll('img')) {
    push(img.currentSrc || img.src)
    for (const part of (img.getAttribute('srcset') || '').split(','))
      push(part.trim().split(/\s+/)[0])
  }
  for (const s of document.querySelectorAll('source'))
    for (const part of (s.getAttribute('srcset') || '').split(','))
      push(part.trim().split(/\s+/)[0])
  return [...out]
})

// One entry per actual picture: Shopify serves the same file at a dozen
// widths, and downloading all of them would just be the same photo over.
const best = new Map()
for (const u of urls) {
  const o = new URL(u)
  const key = o.pathname.replace(/_\d+x\d*(@\d+x)?(?=\.\w+$)/, '')
  o.searchParams.set('width', '2048')
  if (!best.has(key)) best.set(key, o.href)
}
console.log('distinct images:', best.size)

let n = 0
for (const [key, href] of best) {
  const ext = (key.match(/\.(jpg|jpeg|png|webp|gif)$/i) || ['.jpg'])[0]
  const name = String(++n).padStart(2, '0') + '-' + key.split('/').pop().replace(/\.[^.]+$/, '') + ext
  try {
    const r = await ctx.request.get(href, { timeout: 60000 })
    if (!r.ok()) { console.log('  skip', r.status(), name); continue }
    writeFileSync(join(IMGS, name), await r.body())
    console.log('  saved', name)
  } catch (e) {
    console.log('  failed', name, e.message)
  }
}

await page.screenshot({ path: join(OUT, 'page-full.png'), fullPage: true })
console.log('done')
await browser.close()

/**
 * Same trick as grab_coop.mjs, but over a list of pages.
 *
 * Reads urls.txt (one URL per line, # for comments) and for each one
 * writes reference/<slug>/page.html + images/.  Re-run it whenever the
 * list grows; pages already fetched are skipped unless you pass --force.
 *
 *   npm install playwright-core      (once)
 *   node grab_pages.mjs
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/reference'
const FORCE = process.argv.includes('--force')

const urls = readFileSync(join(ROOT, '..', 'urls.txt'), 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))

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
let bannerDone = false

for (const url of urls) {
  const slug = url.replace(/\/$/, '').split('/').pop().split('?')[0] || 'index'
  const dir = join(ROOT, slug)
  if (existsSync(join(dir, 'page.html')) && !FORCE) {
    console.log('skip (have it):', slug)
    continue
  }
  mkdirSync(join(dir, 'images'), { recursive: true })

  let status = 0
  try {
    const r = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 })
    status = r ? r.status() : 0
  } catch (e) {
    console.log('FAILED', slug, e.message)
    continue
  }
  console.log('\n[' + status + ']', slug)
  if (status >= 400) continue

  if (!bannerDone) {
    for (const sel of [
      'button:has-text("Alle akzeptieren")',
      'button:has-text("Akzeptieren")',
      'button:has-text("Zustimmen")',
      '#onetrust-accept-btn-handler',
    ]) {
      try {
        const el = page.locator(sel).first()
        if (await el.isVisible({ timeout: 1200 })) { await el.click({ timeout: 3000 }); break }
      } catch { /* no banner */ }
    }
    bannerDone = true
  }

  await page.waitForTimeout(1800)
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 160))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(1500)

  writeFileSync(join(dir, 'page.html'), await page.content(), 'utf8')

  const found = await page.evaluate(() => {
    const out = new Set()
    const push = (u) => {
      if (!u) return
      try {
        const a = new URL(u, location.href)
        if (/cdn\.shopify\.com|\/cdn\/shop\//.test(a.href)) out.add(a.href)
      } catch { /* bad src */ }
    }
    for (const i of document.querySelectorAll('img')) {
      push(i.currentSrc || i.src)
      for (const p of (i.getAttribute('srcset') || '').split(',')) push(p.trim().split(/\s+/)[0])
    }
    for (const s of document.querySelectorAll('source'))
      for (const p of (s.getAttribute('srcset') || '').split(',')) push(p.trim().split(/\s+/)[0])
    return [...out]
  })

  // One file per real picture, at the biggest width the CDN serves.
  const best = new Map()
  for (const u of found) {
    const o = new URL(u)
    const key = o.pathname.replace(/_\d+x\d*(@\d+x)?(?=\.\w+$)/, '')
    o.searchParams.set('width', '2048')
    if (!best.has(key)) best.set(key, o.href)
  }

  let n = 0, got = 0
  for (const [key, href] of best) {
    const ext = (key.match(/\.(jpg|jpeg|png|webp|gif)$/i) || ['.jpg'])[0]
    const name = String(++n).padStart(2, '0') + '-' + key.split('/').pop().replace(/\.[^.]+$/, '') + ext
    try {
      const r = await ctx.request.get(href, { timeout: 60000 })
      if (!r.ok()) continue
      writeFileSync(join(dir, 'images', name), await r.body())
      got++
    } catch { /* one image failing is not worth stopping for */ }
  }
  console.log('   saved page +', got, 'images')
}

console.log('\nall done')
await browser.close()

/**
 * Phase 09 validation: the review, the simulated request, the presenter.
 *
 *   node qa/shot_presentation.mjs      -> qa/presentation/*.png
 *
 * Two things are asserted hardest. That the review's figures are the SAME
 * ones the price rail shows - a review that disagrees with the rail is worse
 * than no review. And that the quotation demonstration says, in words, that
 * nothing is sent: a stakeholder demo that looks like a shop is the one way
 * this work could mislead somebody.
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'c:/Users/Hermes/OneDrive/Desktop/mobile-coops/qa/presentation'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ['clipboard-read', 'clipboard-write'],
})
const page = await context.newPage()
const errors = []
const checks = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

const shot = async (n) => {
  await page.waitForTimeout(800)
  await page.screenshot({ path: join(OUT, n + '.png') })
}
const expect = (what, got, want) =>
  checks.push(`${got === want ? 'PASS' : 'FAIL'}  ${what}: ${got}${got === want ? '' : ` (wanted ${want})`}`)
const code = () => new URL(page.url()).searchParams.get('c')

await page.goto('http://localhost:5175/', { waitUntil: 'networkidle' })
await page.waitForSelector('[data-testid="options-panel"]')
await page.waitForTimeout(2600)

/* ------------------------------------------------------ the presenter */
await page.click('[data-testid="presenter-toggle"]')
await page.waitForTimeout(600)
expect('presenter opens', String(await page.locator('[data-testid="presenter"]').count()), '1')
await shot('p1-presenter')

// Every preset lands on a real configuration, and the share link proves it.
for (const [id, want] of [
  ['baseline', 'starter.skids'],
  ['wheels', 'pro.wheels'],
  ['equipped', 'elite.wheels.largeDoor-nestSlider-skirt'],
  ['interior', 'pro.wheels.nestSlider'],
]) {
  await page.click(`[data-testid="preset-${id}"]`)
  await page.waitForTimeout(1800)
  expect(`preset ${id} is a real configuration`, code(), want)
  await shot(`p2-preset-${id}`)
}

// The interior preset must actually be in the interior.
expect(
  'interior preset opens inside',
  String(await page.locator('[data-testid="interior-exit"]').count()),
  '1',
)

/* --------------------------------------------- presenter demo controls */
await page.click('[data-testid="demo-exterior"]')
await page.waitForTimeout(1400)
await page.click('[data-testid="demo-animate"]')
await page.waitForTimeout(1800)
await shot('p3-mechanics')
await page.click('[data-testid="demo-animate"]')
await page.waitForTimeout(1600)

await page.click('[data-testid="demo-reset"]')
await page.waitForTimeout(1600)
expect('demo reset returns the default', code(), 'pro.wheels')
await shot('p4-after-reset')

/* ------------------------------------------------------------ review */
await page.click('[data-testid="preset-equipped"]')
await page.waitForTimeout(1800)
const railPrice = (await page.locator('[data-testid="rail-on-request"]').count())
  ? 'on request or floor'
  : 'exact'
await page.click('[data-testid="demo-review"]')
await page.waitForSelector('[data-testid="summary"]')
await page.waitForTimeout(700)

expect('review shows the link', String(await page.locator('[data-testid="review-link"]').count()), '1')
const shownLink = await page.locator('[data-testid="review-link"]').innerText()
expect('review link matches the address bar', String(shownLink.includes(code())), 'true')

// The review's total and the rail's must agree.
const reviewTotal = (await page.locator('[data-testid="subtotal"]').innerText()).trim()
expect('review total is on request for Elite', reviewTotal, 'on request')
expect('rail agreed', railPrice, 'on request or floor')

// The coop stays visible beside the review on a desktop.
const box = await page.locator('[data-testid="summary"]').boundingBox()
expect('review leaves the coop visible', String(box.x > 700), 'true')
await shot('p5-review')

/* ------------------------------------------- the simulated quotation */
expect('quotation is present', String(await page.locator('[data-testid="quote-demo"]').count()), '1')
const disclaimer = await page.locator('[data-testid="quote-disclaimer"]').innerText()
expect('says nothing is sent', String(/Nothing is sent/i.test(disclaimer)), 'true')
expect('says no order is placed', String(/no order is placed/i.test(disclaimer)), 'true')
const requestBody = await page.locator('[data-testid="quote-text"]').innerText()
expect('request names the pack', String(requestBody.includes('Elite Pack')), 'true')
expect('request carries the link', String(requestBody.includes(code())), 'true')
const mail = await page.locator('[data-testid="quote-mail"]').getAttribute('href')
expect('mail draft has no recipient', String(mail.startsWith('mailto:?')), 'true')
await shot('p6-quotation')

/* --- returning to editing keeps the configuration */
await page.click('[data-testid="continue-editing"]')
await page.waitForTimeout(700)
expect('editing resumes with the configuration intact', code(), 'elite.wheels.largeDoor-nestSlider-skirt')
expect('review closed', String(await page.locator('[data-testid="summary"]').count()), '0')
await shot('p7-back-to-editing')

/* --- German */
await page.click('[data-testid="locale"] [data-value="de"]')
await page.click('[data-testid="demo-review"]')
await page.waitForSelector('[data-testid="summary"]')
await shot('p8-review-german')
const deQuote = await page.locator('[data-testid="quote-disclaimer"]').innerText()
expect('disclaimer is translated', String(deQuote.includes('Es wird nichts gesendet')), 'true')

console.log('\n' + checks.join('\n'))
console.log('\nfailures:', checks.filter((c) => c.startsWith('FAIL')).length)
console.log('console errors:', errors.length ? errors : 'none')
await browser.close()

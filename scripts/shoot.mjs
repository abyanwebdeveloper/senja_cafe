import { chromium } from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const outDir = process.env.SHOT_DIR || path.join(os.tmpdir(), 'senja-shots')
fs.mkdirSync(outDir, { recursive: true })

const width = Number(process.argv[2] || 1440)
const height = Number(process.argv[3] || 900)
const tag = process.argv[4] || 'desktop'
const baseUrl = process.argv[5] || 'http://127.0.0.1:5173'

const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
})
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })

const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
})
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
page.on('requestfailed', (req) => errors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText}`))

await page.goto(baseUrl, { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)

await page.screenshot({ path: `${outDir}/${tag}-hero.png` })

const sections = [
  ['cerita', 'story'],
  ['kopi', 'menu'],
  ['ruang', 'space'],
  ['pembukaan', 'opening'],
  ['kunjungan', 'visit'],
]

const slickNav = (hidden) => {
  return page.evaluate((isHidden) => {
    const nav = document.querySelector('.nav')
    if (nav) nav.style.visibility = isHidden ? 'hidden' : ''
  }, hidden)
}

for (const [id, name] of sections) {
  const loc = page.locator(`#${id}`)
  await loc.scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  const top = await loc.evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
  await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 84)), top)
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${outDir}/${tag}-${name}.png` })

  await slickNav(true)
  try {
    await loc.screenshot({ path: `${outDir}/${tag}-${name}-full.png`, timeout: 8000 })
  } catch (err) {
    console.log(`skip ${tag}-${name}-full: ${err.message.split('\n')[0]}`)
  }
  await slickNav(false)
}

const footer = page.locator('footer')
await footer.scrollIntoViewIfNeeded()
await page.waitForTimeout(900)
await slickNav(true)
try {
  await footer.screenshot({ path: `${outDir}/${tag}-footer-full.png`, timeout: 8000 })
} catch (err) {
  console.log(`skip ${tag}-footer-full: ${err.message.split('\n')[0]}`)
}
await slickNav(false)
await page.waitForTimeout(600)
await page.screenshot({ path: `${outDir}/${tag}-footer.png` })

const metrics = await page.evaluate(() => {
  const q = (sel) => document.querySelector(sel)
  const rect = (sel) => q(sel)?.getBoundingClientRect().toJSON()
  const overflowing = []
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect()
    if (r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1)) {
      const style = getComputedStyle(el)
      if (style.position !== 'fixed' && style.position !== 'absolute') {
        overflowing.push(`${el.tagName}.${el.className}: L${Math.round(r.left)} R${Math.round(r.right)}`)
      }
    }
  })
  return {
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    hero: rect('.hero'),
    heroTitle: rect('.hero__title'),
    heroStage: rect('.hero__stage'),
    marquee: rect('.marquee'),
    story: rect('#cerita'),
    menu: rect('#kopi'),
    space: rect('#ruang'),
    opening: rect('#pembukaan'),
    visit: rect('#kunjungan'),
    footer: rect('footer'),
    overflowing: overflowing.slice(0, 25),
  }
})

console.log(JSON.stringify({ errors, metrics }, null, 2))
await browser.close()

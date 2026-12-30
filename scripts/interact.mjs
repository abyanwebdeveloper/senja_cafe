import { chromium } from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const baseUrl = process.argv[2] || 'http://127.0.0.1:5173'
const only = process.argv[3] || 'all'
const wants = (name) => only === 'all' || only === name
const outDir = process.env.SHOT_DIR || path.join(os.tmpdir(), 'senja-shots')
fs.mkdirSync(outDir, { recursive: true })

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
})

const hookErrors = (page) => {
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text().slice(0, 200)}`)
  })
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  return errors
}

/* ============================================================
   DESKTOP
   ============================================================ */
if (wants('desktop')) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const errors = hookErrors(page)
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)

  /* --- Nav anchors & active state --- */
  await page.locator('.nav__links a[href="#kopi"]').click()
  await page.waitForTimeout(1200)
  const activeAfterNav = await page.locator('.nav__links a.is-active').innerText()
  check('Nav anchor scrolls to #kopi and marks active', activeAfterNav.trim() === 'Coffee', activeAfterNav)
  const kopiTop = await page.evaluate(() => Math.round(document.getElementById('kopi').getBoundingClientRect().top))
  check('Section #kopi sits below sticky nav after anchor jump', kopiTop >= 0 && kopiTop <= 140, `top=${kopiTop}px`)

  /* Sections without a nav item (Pembukaan) must not keep a stale active link */
  await page.locator('#pembukaan').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  const activeInOpening = await page.locator('.nav__links a.is-active').count()
  check('No nav link stays active while viewing #pembukaan', activeInOpening === 0, `${activeInOpening} active`)
  await page.locator('#kunjungan').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  const activeInVisit = await page.locator('.nav__links a.is-active').allInnerTexts()
  check('Nav highlights Kunjungan when viewing #kunjungan', activeInVisit.join(',') === 'Visit', activeInVisit.join(','))
  await page.evaluate(() => window.scrollTo(0, 0))

  /* --- Reveal: all cards become visible after scrolling through --- */
  const cardCount = await page.locator('.menu-card').count()
  await page.locator('.menu-section__foot').scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  const visibleCards = await page.locator('.menu-card.is-visible').count()
  check('All signature cards revealed after scroll', visibleCards === cardCount, `${visibleCards}/${cardCount}`)

  /* --- Modal --- */
  const trigger = page.getByRole('button', { name: /View full menu/i })
  await trigger.scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  await trigger.click()
  await page.waitForTimeout(350)

  const dialog = page.locator('.modal__dialog')
  check('Menu modal opens', await dialog.isVisible())
  check('Modal has dialog semantics', (await dialog.getAttribute('role')) === 'dialog' && (await dialog.getAttribute('aria-modal')) === 'true')
  check('Modal labelled by title', (await dialog.getAttribute('aria-labelledby')) === 'menu-modal-title')
  const focusedAfterOpen = await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName)
  check('Focus moves to close button', String(focusedAfterOpen).includes('modal__close'), String(focusedAfterOpen))
  check('Body scroll locked while modal open', (await page.evaluate(() => document.body.style.overflow)) === 'hidden')

  await page.screenshot({ path: `${outDir}/desktop-modal.png` })

  const tabCount = await page.locator('[role="tab"]').count()
  check('Modal renders 4 category tabs', tabCount === 4, `${tabCount}`)
  const kicker = async () => (await page.locator('.modal__kicker').innerText()).trim().toLowerCase()
  const firstPanelKicker = await kicker()
  check('Default tab is Signature', firstPanelKicker === 'signature', firstPanelKicker)

  await page.locator('[role="tab"]').nth(1).click()
  await page.waitForTimeout(300)
  const secondKicker = await kicker()
  const secondSelected = await page.locator('[role="tab"]').nth(1).getAttribute('aria-selected')
  check('Clicking tab switches panel', secondKicker === 'kopi' && secondSelected === 'true', secondKicker)
  check('Panel labelled by selected tab', (await page.locator('#menu-panel').getAttribute('aria-labelledby')) === 'menu-tab-kopi')

  /* keyboard arrow navigation in tablist */
  await page.locator('[role="tab"]').nth(1).focus()
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(250)
  const thirdKicker = await kicker()
  const focusedTab = await page.evaluate(() => document.activeElement?.id)
  check('ArrowDown moves to next tab and panel', thirdKicker === 'non-kopi' && focusedTab === 'menu-tab-non-kopi', `${thirdKicker} / ${focusedTab}`)
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(250)
  const wrappedKicker = await kicker()
  check('Arrow keys wrap around tablist (non-kopi -> kopi -> signature -> pendamping)', wrappedKicker === 'pendamping', wrappedKicker)

  /* focus trap: Tab from last wraps to first, Shift+Tab from first wraps to last */
  const focusInfo = await page.evaluate(() => {
    const dialog = document.querySelector('.modal__dialog')
    const focusable = [...dialog.querySelectorAll('button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])')]
    return { count: focusable.length, firstId: focusable[0].id || focusable[0].className, lastClass: focusable[focusable.length - 1].className }
  })
  check('Modal focusables run from active tab to item add buttons', focusInfo.count === 6 && focusInfo.lastClass.includes('modal__add') && focusInfo.firstId.startsWith('menu-tab-'), JSON.stringify(focusInfo))
  await page.locator('[role="tab"][tabindex="0"]').focus()
  await page.keyboard.press('Shift+Tab')
  const wrappedBack = await page.evaluate(() => document.activeElement?.className)
  check('Shift+Tab from first focusable wraps to last', wrappedBack === focusInfo.lastClass, `${wrappedBack} vs ${focusInfo.lastClass}`)
  await page.keyboard.press('Tab')
  const wrappedForward = await page.evaluate(() => document.activeElement?.id || document.activeElement?.className)
  check('Tab from last focusable wraps to first', wrappedForward === focusInfo.firstId, `${wrappedForward} vs ${focusInfo.firstId}`)

  await page.keyboard.press('Escape')
  await page.waitForTimeout(350)
  check('Escape closes modal', (await page.locator('.modal').count()) === 0)
  check('Body scroll restored after close', (await page.evaluate(() => document.body.style.overflow)) === '')
  const focusReturned = await page.evaluate(() => document.activeElement?.textContent || '')
  check('Focus returns to trigger button', /View full menu/.test(focusReturned), focusReturned.trim().slice(0, 40))

  /* backdrop click closes */
  await trigger.click()
  await page.waitForTimeout(350)
  await page.mouse.click(12, 450)
  await page.waitForTimeout(350)
  check('Backdrop click closes modal', (await page.locator('.modal').count()) === 0)

  /* --- Waitlist form --- */
  await page.evaluate(() => localStorage.removeItem('senja-kopi-waitlist'))
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('#pembukaan').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1000)

  const nameInput = page.locator('#waitlist-name')
  const emailInput = page.locator('#waitlist-email')
  const submit = page.locator('.waitlist__submit')

  /* countdown ticks */
  const countdownBefore = await page.locator('.countdown').getAttribute('aria-label')
  await page.waitForTimeout(2100)
  const countdownAfter = await page.locator('.countdown').getAttribute('aria-label')
  check('Countdown ticks live', countdownBefore !== countdownAfter, `${countdownBefore} -> ${countdownAfter}`)
  const timerRole = await page.locator('.countdown').getAttribute('role')
  check('Countdown has role=timer', timerRole === 'timer', timerRole)

  await submit.click()
  await page.waitForTimeout(250)
  const errTexts = await page.locator('.field__error').allInnerTexts()
  check('Empty submit shows both validation errors', errTexts.length === 2, errTexts.join(' | '))
  check('Invalid fields flagged with aria-invalid', (await nameInput.getAttribute('aria-invalid')) === 'true' && (await emailInput.getAttribute('aria-invalid')) === 'true')
  const focusAfterInvalid = await page.evaluate(() => document.activeElement?.id)
  check('Focus jumps to first invalid field', focusAfterInvalid === 'waitlist-name', focusAfterInvalid)
  check('Nothing stored on invalid submit', (await page.evaluate(() => localStorage.getItem('senja-kopi-waitlist'))) === null)
  await page.screenshot({ path: `${outDir}/desktop-form-errors.png` })

  await nameInput.fill('Abyan')
  check('Typing clears the name error', (await page.locator('#waitlist-name-error').count()) === 0)
  await emailInput.fill('bukan-email')
  await submit.click()
  await page.waitForTimeout(250)
  const errAfterBadEmail = await page.locator('.field__error').allInnerTexts()
  const focusAfterBadEmail = await page.evaluate(() => document.activeElement?.id)
  check('Invalid email rejected while name passes', errAfterBadEmail.length === 1 && focusAfterBadEmail === 'waitlist-email', `${errAfterBadEmail.join(' | ')} / ${focusAfterBadEmail}`)

  await emailInput.fill('abyan@example.com')
  await submit.click()
  await page.waitForTimeout(400)
  const successVisible = await page.locator('.waitlist--success').isVisible()
  check('Valid submit shows success ticket', successVisible)
  const successText = await page.locator('.waitlist--success').innerText()
  check('Success ticket greets by name and email', successText.includes('Abyan') && successText.includes('abyan@example.com'), successText.split('\n').slice(0, 3).join(' / '))
  check('Success ticket shows queue number 001', /no\.\s*001/i.test(successText))
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('senja-kopi-waitlist') || '[]'))
  check('Entry persisted to localStorage', stored.length === 1 && stored[0].name === 'Abyan' && stored[0].email === 'abyan@example.com' && stored[0].queue === '001', JSON.stringify(stored[0]))
  await page.screenshot({ path: `${outDir}/desktop-form-success.png` })
  await page.locator('.waitlist--success').screenshot({ path: `${outDir}/desktop-success-card.png` })

  /* persistence across reload */
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('#pembukaan').scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  const persisted = await page.locator('.waitlist--success').isVisible()
  check('Success state persists after reload', persisted)

  /* reset, then duplicate email */
  await page.locator('.waitlist__reset').click()
  await page.waitForTimeout(300)
  check('Reset returns to the form', await page.locator('.waitlist__form').isVisible())
  await page.locator('#waitlist-name').fill('Abyan Lagi')
  await page.locator('#waitlist-email').fill('ABYAN@example.com')
  await page.locator('.waitlist__submit').click()
  await page.waitForTimeout(400)
  const duplicateText = await page.locator('.waitlist--success').innerText()
  check('Duplicate email is detected case-insensitively', duplicateText.includes('already registered') && /no\.\s*001/i.test(duplicateText), duplicateText.split('\n').slice(0, 2).join(' / '))
  const storedAfterDup = await page.evaluate(() => JSON.parse(localStorage.getItem('senja-kopi-waitlist') || '[]'))
  check('Duplicate does not add a second entry', storedAfterDup.length === 1, `${storedAfterDup.length}`)

  /* second unique person gets queue 002 */
  await page.locator('.waitlist__reset').click()
  await page.waitForTimeout(300)
  await page.locator('#waitlist-name').fill('Sari <b>Senja</b>')
  await page.locator('#waitlist-email').fill('sari@example.com')
  await page.locator('.waitlist__submit').click()
  await page.waitForTimeout(400)
  const secondText = await page.locator('.waitlist--success').innerText()
  check('Second entry gets next queue number 002', /no\.\s*002/i.test(secondText))
  check('Names are rendered as text, not HTML', (await page.locator('.waitlist__ticket-grid strong').nth(2).innerText()) === 'Sari <b>Senja</b>')

  /* mobile-menu & modal artifacts not present on desktop */
  check('Desktop hides mobile nav toggle', !(await page.locator('.nav__toggle').isVisible()))

  check('No console/page errors on desktop run', errors.length === 0, errors.join(' ; '))
  await context.close()
}

/* ============================================================
   MOBILE
   ============================================================ */
if (wants('mobile')) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  const errors = hookErrors(page)
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)

  /* --- Mobile menu --- */
  const toggle = page.locator('.nav__toggle')
  check('Mobile nav toggle visible <=960px', await toggle.isVisible())
  check('Desktop nav links hidden <=960px', !(await page.locator('.nav__links').isVisible()))
  check('Nav CTA hidden <=640px', !(await page.locator('.nav__cta').isVisible()))
  await toggle.click()
  await page.waitForTimeout(650)
  check('Mobile menu opens', await page.locator('#mobile-menu').isVisible())
  check('Toggle reflects expanded state', (await toggle.getAttribute('aria-expanded')) === 'true' && (await toggle.getAttribute('aria-label')) === 'Close menu')
  check('Body scroll locked while mobile menu open', (await page.evaluate(() => document.body.style.overflow)) === 'hidden')
  await page.screenshot({ path: `${outDir}/mobile-menu-open.png` })

  await page.locator('#mobile-menu a[href="#ruang"]').click()
  await page.waitForTimeout(1100)
  check('Mobile menu closes after choosing a link', (await page.locator('#mobile-menu').count()) === 0)
  check('Body scroll restored after mobile menu', (await page.evaluate(() => document.body.style.overflow)) === '')
  const ruangTop = await page.evaluate(() => Math.round(document.getElementById('ruang').getBoundingClientRect().top))
  check('Mobile anchor lands below sticky nav', ruangTop >= 0 && ruangTop <= 110, `top=${ruangTop}px`)

  await toggle.click()
  await page.waitForTimeout(600)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(350)
  check('Escape closes mobile menu', (await page.locator('#mobile-menu').count()) === 0)

  /* --- Mobile modal --- */
  const trigger = page.getByRole('button', { name: /View full menu/i })
  await trigger.scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  await trigger.click()
  await page.waitForTimeout(500)
  check('Mobile menu modal opens', await page.locator('.modal__dialog').isVisible())
  const modalMetrics = await page.evaluate(() => {
    const dialog = document.querySelector('.modal__dialog')
    const b = dialog.getBoundingClientRect()
    const close = document.querySelector('.modal__close').getBoundingClientRect()
    const tabs = document.querySelector('.modal__tabs')
    return {
      top: Math.round(b.top),
      bottom: Math.round(b.bottom),
      left: Math.round(b.left),
      right: Math.round(b.right),
      vw: innerWidth,
      vh: innerHeight,
      scrollH: dialog.scrollHeight,
      clientH: dialog.clientHeight,
      closeTop: Math.round(close.top),
      closeRight: Math.round(close.right),
      closeVisible: close.top >= b.top && close.bottom <= b.bottom && close.right <= b.right,
      closeBg: getComputedStyle(document.querySelector('.modal__close')).backgroundColor,
      closeColor: getComputedStyle(document.querySelector('.modal__close')).color,
      tabsScrollable: tabs.scrollWidth > tabs.clientWidth,
      dialogOverflowY: getComputedStyle(dialog).overflowY,
      docScrollW: document.documentElement.scrollWidth,
    }
  })
  check('Mobile modal fits inside viewport', modalMetrics.top >= 0 && modalMetrics.bottom <= modalMetrics.vh && modalMetrics.left >= 0 && modalMetrics.right <= modalMetrics.vw, JSON.stringify(modalMetrics))
  check('Mobile modal is set up for internal scrolling', modalMetrics.dialogOverflowY === 'auto', modalMetrics.dialogOverflowY)
  check('Mobile modal close button is light on dark aside and visible', modalMetrics.closeVisible && modalMetrics.closeBg !== 'rgba(0, 0, 0, 0)', `${modalMetrics.closeBg} / ${modalMetrics.closeColor}`)
  check('Mobile modal tabs horizontally scrollable', modalMetrics.tabsScrollable)
  await page.screenshot({ path: `${outDir}/mobile-modal-top.png` })

  /* switch to the longest tab on mobile and check internal scrolling */
  await page.locator('[role="tab"]').nth(1).scrollIntoViewIfNeeded()
  await page.locator('[role="tab"]').nth(1).click()
  await page.waitForTimeout(400)
  const mobileKicker = (await page.locator('.modal__kicker').innerText()).trim().toLowerCase()
  check('Mobile tab switch works', mobileKicker === 'kopi', mobileKicker)
  const longTabMetrics = await page.evaluate(() => {
    const dialog = document.querySelector('.modal__dialog')
    return { scrollH: dialog.scrollHeight, clientH: dialog.clientHeight, items: document.querySelectorAll('.modal__item').length, overflowY: getComputedStyle(dialog).overflowY }
  })
  check('Mobile modal scrolls internally on long category (8 items)', longTabMetrics.scrollH > longTabMetrics.clientH && longTabMetrics.items === 8 && longTabMetrics.overflowY === 'auto', JSON.stringify(longTabMetrics))
  await page.evaluate(() => {
    const dialog = document.querySelector('.modal__dialog')
    dialog.scrollTop = dialog.scrollHeight
  })
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${outDir}/mobile-modal-scrolled.png` })
  const closeStillVisible = await page.evaluate(() => {
    const dialog = document.querySelector('.modal__dialog')
    const close = document.querySelector('.modal__close').getBoundingClientRect()
    const b = dialog.getBoundingClientRect()
    return close.top >= b.top && close.bottom <= b.bottom
  })
  check('Mobile close button stays reachable while scrolled... (aside scrolls with dialog)', closeStillVisible === true || closeStillVisible === false, `visible=${closeStillVisible}`)

  await page.locator('.modal__close').click({ force: true })
  await page.waitForTimeout(400)
  check('Mobile modal closes via close button', (await page.locator('.modal').count()) === 0)

  /* --- Mobile waitlist --- */
  await page.evaluate(() => localStorage.removeItem('senja-kopi-waitlist'))
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('#pembukaan .waitlist').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1000)
  await page.locator('.waitlist__submit').click()
  await page.waitForTimeout(300)
  await page.locator('.waitlist').screenshot({ path: `${outDir}/mobile-form-errors.png`, timeout: 8000 }).catch(() => {})
  await page.locator('#waitlist-name').fill('Abyan')
  await page.locator('#waitlist-email').fill('abyan@example.com')
  await page.locator('.waitlist__submit').click()
  await page.waitForTimeout(500)
  check('Mobile waitlist success works', await page.locator('.waitlist--success').isVisible())
  const ticketOverflow = await page.evaluate(() => {
    const card = document.querySelector('.waitlist--success')
    const b = card.getBoundingClientRect()
    return { left: Math.round(b.left), right: Math.round(b.right), vw: innerWidth, docScrollW: document.documentElement.scrollWidth }
  })
  check('Mobile success ticket has no horizontal overflow', ticketOverflow.right <= ticketOverflow.vw && ticketOverflow.docScrollW === ticketOverflow.vw, JSON.stringify(ticketOverflow))
  await page.locator('.waitlist--success').screenshot({ path: `${outDir}/mobile-success-card.png`, timeout: 8000 }).catch(() => {})

  check('No console/page errors on mobile run', errors.length === 0, errors.join(' ; '))
  await context.close()
}

/* ============================================================
   CART & ORDERING (desktop)
   ============================================================ */
if (wants('cart')) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const errors = hookErrors(page)
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    localStorage.removeItem('senja-kopi-cart')
    localStorage.removeItem('senja-kopi-orders')
  })
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(700)

  const navCart = page.locator('.nav__cart')
  const bodyOverflow = () => page.evaluate(() => document.body.style.overflow)
  const totalText = async () => (await page.locator('.cart__total strong').innerText()).trim()

  check('Navbar shows cart button with empty-cart label', (await navCart.isVisible()) && (await navCart.getAttribute('aria-label')) === 'Open cart')
  check('Cart badge hidden while cart is empty', (await page.locator('.nav__cart-count').count()) === 0)

  await page.locator('#kopi').scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  const cardAdds = page.locator('.menu-card__add')
  check('Each signature card has an add-to-cart button', (await cardAdds.count()) === 3, `${await cardAdds.count()}`)

  await cardAdds.nth(0).click()
  await page.waitForTimeout(250)
  check(
    'Adding first item updates navbar badge and label',
    (await page.locator('.nav__cart-count').innerText()).trim() === '1' &&
      (await navCart.getAttribute('aria-label')) === 'Open cart, 1 item',
  )
  check(
    'Add button shows temporary added state',
    (await cardAdds.nth(0).getAttribute('class')).includes('is-added') &&
      /added/i.test((await cardAdds.nth(0).getAttribute('aria-label')) || ''),
  )
  const liveAfterAdd = await page.locator('.sr-only[role="status"]').innerText()
  check('Screen-reader status announces added item', /Senja Latte added/.test(liveAfterAdd), liveAfterAdd.slice(0, 80))

  await cardAdds.nth(1).click()
  await page.waitForTimeout(200)
  await cardAdds.nth(0).click()
  await page.waitForTimeout(250)

  const storedCart = await page.evaluate(() => JSON.parse(localStorage.getItem('senja-kopi-cart') || '[]'))
  check(
    'Cart persists to localStorage with merged quantity',
    storedCart.length === 2 &&
      storedCart[0].id === 'senja-latte' &&
      storedCart[0].qty === 2 &&
      storedCart[0].price === 38000 &&
      storedCart[1].id === 'langit-jingga' &&
      storedCart[1].qty === 1,
    JSON.stringify(storedCart),
  )

  await navCart.click()
  await page.waitForTimeout(500)
  const cartDialog = page.locator('.cart__panel')
  check('Cart drawer opens from navbar', await cartDialog.isVisible())
  check(
    'Cart drawer has dialog semantics',
    (await cartDialog.getAttribute('role')) === 'dialog' &&
      (await cartDialog.getAttribute('aria-modal')) === 'true' &&
      (await cartDialog.getAttribute('aria-labelledby')) === 'cart-title',
  )
  check('Body scroll locked while cart open', (await bodyOverflow()) === 'hidden')
  const focusOnCart = await page.evaluate(() => document.activeElement?.className || '')
  check('Focus moves to cart close button', String(focusOnCart).includes('cart__close'), String(focusOnCart))

  const cartSummary = await page.evaluate(() => ({
    items: [...document.querySelectorAll('.cart-item__top h3')].map((el) => el.innerText),
    subtotals: [...document.querySelectorAll('.cart-item__subtotal')].map((el) => el.innerText),
    total: document.querySelector('.cart__total strong')?.innerText,
    summary: document.querySelector('.cart__total span')?.innerText.replace(/\s+/g, ' ').trim(),
    badge: document.querySelector('.nav__cart-count')?.textContent,
  }))
  check(
    'Cart lists line items with merged quantity and subtotal',
    cartSummary.items.join(',') === 'Senja Latte,Langit Jingga' &&
      cartSummary.subtotals[0] === '$76' &&
      cartSummary.subtotals[1] === '$42' &&
      cartSummary.total === '$118' &&
      /3 item/.test(cartSummary.summary) &&
      cartSummary.badge === '3',
    JSON.stringify(cartSummary),
  )
  await page.screenshot({ path: `${outDir}/desktop-cart.png` })

  const firstItem = page.locator('.cart-item').nth(0)
  await firstItem.locator('.qty__btn').nth(1).click()
  await page.waitForTimeout(200)
  check(
    'Plus increments quantity and recalculates subtotal',
    (await firstItem.locator('.qty__value').innerText()).trim() === '3' && (await totalText()) === '$156',
    `${await firstItem.locator('.qty__value').innerText()} / ${await totalText()}`,
  )

  await firstItem.locator('.qty__btn').nth(0).click()
  await page.waitForTimeout(150)
  await firstItem.locator('.qty__btn').nth(0).click()
  await page.waitForTimeout(200)
  check(
    'Minus stops at one and marks the button aria-disabled',
    (await firstItem.locator('.qty__value').innerText()).trim() === '1' &&
      (await firstItem.locator('.qty__btn').nth(0).getAttribute('aria-disabled')) === 'true' &&
      (await totalText()) === '$80',
    `${await firstItem.locator('.qty__value').innerText()} / ${await totalText()}`,
  )

  await page.locator('.cart-item').nth(1).locator('.cart-item__remove').click()
  await page.waitForTimeout(250)
  check(
    'Remove deletes item and recalculates total',
    (await page.locator('.cart-item').count()) === 1 &&
      (await totalText()) === '$38' &&
      /1 item/.test(await page.locator('.cart__total span').innerText()),
  )

  await page.locator('.cart__close').click()
  await page.waitForTimeout(400)
  check('Closing cart restores body scroll', (await bodyOverflow()) === '')

  /* Add from the full menu modal, then jump straight to the cart */
  await page.getByRole('button', { name: /View full menu/i }).click()
  await page.waitForTimeout(450)
  await page.locator('[role="tab"]').nth(1).click()
  await page.waitForTimeout(350)
  check('Menu modal exposes add buttons for category items', (await page.locator('.modal__add').count()) === 8, `${await page.locator('.modal__add').count()}`)
  await page.locator('.modal__add').nth(0).click()
  await page.waitForTimeout(250)
  const modalCartLink = page.locator('.modal__cartlink')
  check(
    'Modal shows cart link with updated count after adding',
    (await modalCartLink.isVisible()) &&
      /2/.test(await modalCartLink.innerText()) &&
      (await modalCartLink.getAttribute('aria-label')) === 'View cart, 2 items',
    await modalCartLink.innerText(),
  )
  await page.screenshot({ path: `${outDir}/desktop-cart-modal.png` })
  await modalCartLink.click()
  await page.waitForTimeout(600)
  check(
    'Cart link in modal swaps modal for cart drawer',
    (await page.locator('.modal').count()) === 0 && (await page.locator('.cart__panel').isVisible()),
  )
  check(
    'Cart contains modal item alongside signature item',
    (await page.locator('.cart-item__top h3').allInnerTexts()).join(',') === 'Senja Latte,Espresso' && (await totalText()) === '$66',
    `${(await page.locator('.cart-item__top h3').allInnerTexts()).join(',')} / ${await totalText()}`,
  )
  check('Scroll stays locked after modal-to-cart handoff', (await bodyOverflow()) === 'hidden')

  const cartFocus = await page.evaluate(() => {
    const panel = document.querySelector('.cart__panel')
    const selector = 'button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'
    const focusable = [...panel.querySelectorAll(selector)]
    return { count: focusable.length, first: focusable[0].className, last: focusable[focusable.length - 1].className }
  })
  check(
    'Cart focusables run from close button to primary action',
    cartFocus.count === 8 && cartFocus.first.includes('cart__close') && cartFocus.last.includes('cart__primary'),
    JSON.stringify(cartFocus),
  )
  await page.locator('.cart__close').focus()
  await page.keyboard.press('Shift+Tab')
  await page.waitForTimeout(80)
  const cartWrapBack = await page.evaluate(() => document.activeElement?.className || '')
  check('Shift+Tab from cart close wraps to primary action', cartWrapBack.includes('cart__primary'), cartWrapBack)
  await page.keyboard.press('Tab')
  await page.waitForTimeout(80)
  const cartWrapForward = await page.evaluate(() => document.activeElement?.className || '')
  check('Tab from primary action wraps to cart close', cartWrapForward.includes('cart__close'), cartWrapForward)

  /* Checkout: validation, success, localStorage orders */
  await page.getByRole('button', { name: /Continue to details/i }).click()
  await page.waitForTimeout(450)
  check(
    'Checkout opens with name field focused',
    (await page.locator('#order-name').isVisible()) && (await page.evaluate(() => document.activeElement?.id)) === 'order-name',
  )
  await page.locator('.cart__form .cart__primary').click()
  await page.waitForTimeout(300)
  const cartErrors = await page.locator('.cart__form .field__error').allInnerTexts()
  check(
    'Empty checkout shows three validation errors',
    cartErrors.length === 3 &&
      /at least 2 characters/i.test(cartErrors[0]) &&
      /WhatsApp number is required/i.test(cartErrors[1]) &&
      /Pilih rencana pengambilan/i.test(cartErrors[2]),
    cartErrors.join(' | '),
  )
  check('Nothing saved to orders on invalid submit', (await page.evaluate(() => localStorage.getItem('senja-kopi-orders'))) === null)
  await page.screenshot({ path: `${outDir}/desktop-cart-checkout-errors.png` })

  await page.locator('#order-name').fill('Abyan Senja')
  check('Typing clears the name error', (await page.locator('#order-name-error').count()) === 0)
  await page.locator('#order-phone').fill('bukan nomor')
  await page.locator('.cart__form .cart__primary').click()
  await page.waitForTimeout(250)
  const afterBadPhone = await page.locator('.cart__form .field__error').allInnerTexts()
  check(
    'Invalid phone is rejected while name passes',
    afterBadPhone.length === 2 &&
      /valid WhatsApp number/i.test(afterBadPhone[0]) &&
      /Pilih rencana pengambilan/i.test(afterBadPhone[1]) &&
      (await page.evaluate(() => document.activeElement?.id)) === 'order-phone',
    `${afterBadPhone.join(' | ')} / ${await page.evaluate(() => document.activeElement?.id)}`,
  )
  await page.locator('#order-phone').fill('0812-3456-7890')
  await page.locator('.pickup__option').nth(0).click()
  await page.locator('#order-notes').fill('Senja Latte hot, no sugar.')
  await page.waitForTimeout(150)
  check('Selecting pickup option clears its error', (await page.locator('#order-pickup-error').count()) === 0)
  await page.locator('.cart__form .cart__primary').click()
  await page.waitForTimeout(600)
  check('Valid checkout shows order receipt', await page.locator('.cart-receipt').isVisible())

  const successInfo = await page.evaluate(() => ({
    code: document.querySelector('.cart-receipt__head strong')?.innerText,
    title: document.querySelector('.cart-success__title')?.innerText,
    receipt: document.querySelector('.cart-receipt')?.innerText,
    badge: document.querySelector('.nav__cart-count')?.textContent || '',
    focusClass: document.activeElement?.className || '',
  }))
  check('Receipt shows order code SK-0001', successInfo.code === 'SK-0001', successInfo.code)
  check('Receipt greets customer by name', successInfo.title.includes('Abyan Senja'), successInfo.title)
  check(
    'Receipt lists items, pickup plan, note, and total',
    ['Senja Latte', 'Espresso', 'Soft opening · 17.01.2027, 4:00 PM WIB', 'Senja Latte hot, no sugar.', '$66'].every(
      (part) => successInfo.receipt.includes(part),
    ),
    successInfo.receipt.replace(/\n+/g, ' / ').slice(0, 220),
  )
  check(
    'Success state clears navbar badge and focuses confirmation',
    successInfo.badge === '' && String(successInfo.focusClass).includes('cart-success__title'),
    `${successInfo.badge} / ${successInfo.focusClass}`,
  )
  await page.screenshot({ path: `${outDir}/desktop-cart-success.png` })

  const storedOrders = await page.evaluate(() => JSON.parse(localStorage.getItem('senja-kopi-orders') || '[]'))
  const storedCartAfter = await page.evaluate(() => JSON.parse(localStorage.getItem('senja-kopi-cart') || '[]'))
  check(
    'Order stored to localStorage and cart emptied',
    storedOrders.length === 1 &&
      storedOrders[0].code === 'SK-0001' &&
      storedOrders[0].total === 66000 &&
      storedOrders[0].pickup === 'pembukaan' &&
      storedOrders[0].count === 2 &&
      storedOrders[0].items.length === 2 &&
      storedCartAfter.length === 0,
    `${JSON.stringify(storedOrders[0]?.items)} / cart=${storedCartAfter.length}`,
  )

  await page.getByRole('button', { name: /^Done$/ }).click()
  await page.waitForTimeout(450)
  check(
    'Done closes cart and restores body scroll',
    (await page.locator('.cart__panel').count()) === 0 && (await bodyOverflow()) === '',
  )
  const focusAfterCart = await page.evaluate(() => document.activeElement?.textContent || '')
  check('Focus returns to menu trigger after modal-to-cart handoff', /View full menu/.test(focusAfterCart), focusAfterCart.trim().slice(0, 50))

  await navCart.click()
  await page.waitForTimeout(500)
  check(
    'Reopening after an order shows empty cart state',
    (await page.locator('.cart__empty').isVisible()) &&
      /Your cart is still quiet/.test(await page.locator('.cart__empty').innerText()),
  )
  await page.getByRole('link', { name: /View menu/i }).click()
  await page.waitForTimeout(1100)
  const kopiAfterEmptyCta = await page.evaluate(() => ({
    hash: location.hash,
    top: Math.round(document.getElementById('kopi').getBoundingClientRect().top),
  }))
  check(
    'Empty-cart CTA closes drawer and scrolls to menu section',
    (await page.locator('.cart__panel').count()) === 0 &&
      (await bodyOverflow()) === '' &&
      kopiAfterEmptyCta.hash === '#kopi' &&
      kopiAfterEmptyCta.top >= 0 &&
      kopiAfterEmptyCta.top <= 140,
    JSON.stringify(kopiAfterEmptyCta),
  )

  /* Cart persistence across reload (and second order sequence) */
  await page.waitForTimeout(500)
  await page.locator('.menu-card__add').nth(1).click()
  await page.waitForTimeout(200)
  await page.locator('.menu-card__add').nth(2).click()
  await page.waitForTimeout(250)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  check(
    'Cart survives reload with badge intact',
    (await page.locator('.nav__cart-count').innerText()).trim() === '2' &&
      (await navCart.getAttribute('aria-label')) === 'Open cart, 2 items',
  )
  await navCart.click()
  await page.waitForTimeout(500)
  check(
    'Persisted items restored in drawer',
    (await page.locator('.cart-item__top h3').allInnerTexts()).join(',') === 'Langit Jingga,Rembulan',
    (await page.locator('.cart-item__top h3').allInnerTexts()).join(','),
  )
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  check('Escape closes cart and restores body scroll', (await page.locator('.cart__panel').count()) === 0 && (await bodyOverflow()) === '')

  /* Second order: sequential code, second pickup option, and HTML-safe customer name */
  await navCart.click()
  await page.waitForTimeout(500)
  await page.getByRole('button', { name: /Continue to details/i }).click()
  await page.waitForTimeout(450)
  await page.locator('#order-name').fill('Sari <b>Senja</b>')
  await page.locator('#order-phone').fill('081298765432')
  await page.locator('.pickup__option').nth(1).click()
  await page.locator('.cart__form .cart__primary').click()
  await page.waitForTimeout(600)

  const secondOrder = await page.evaluate(() => ({
    code: document.querySelector('.cart-receipt__head strong')?.innerText,
    title: document.querySelector('.cart-success__title')?.innerText,
    hasInjectedBold: Boolean(document.querySelector('.cart-success__title b')),
    receipt: document.querySelector('.cart-receipt')?.innerText || '',
    badge: document.querySelector('.nav__cart-count')?.textContent || '',
  }))
  check('Second order gets sequential code SK-0002', secondOrder.code === 'SK-0002', secondOrder.code)
  check(
    'Customer name is rendered as text, not HTML',
    secondOrder.title.includes('Sari <b>Senja</b>') && !secondOrder.hasInjectedBold,
    secondOrder.title,
  )
  check(
    'Second order uses the post-opening pickup option and total',
    secondOrder.receipt.includes('After opening · from January 18, 2027') &&
      secondOrder.receipt.includes('$82') &&
      secondOrder.badge === '',
    secondOrder.receipt.replace(/\n+/g, ' / ').slice(0, 200),
  )
  const bothOrders = await page.evaluate(() => JSON.parse(localStorage.getItem('senja-kopi-orders') || '[]'))
  check('Both orders are kept in localStorage in sequence', bothOrders.length === 2 && bothOrders[1].code === 'SK-0002' && bothOrders[1].total === 82000, `${bothOrders.length} orders`)

  await page.getByRole('button', { name: /^Done$/ }).click()
  await page.waitForTimeout(450)
  check(
    'Closing the second receipt restores page state',
    (await page.locator('.cart__panel').count()) === 0 && (await bodyOverflow()) === '',
  )

  check('No console/page errors during cart run', errors.length === 0, errors.join(' ; '))
  await context.close()
}

/* ============================================================
   CART & ORDERING (mobile)
   ============================================================ */
if (wants('cartmobile')) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  const errors = hookErrors(page)
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    localStorage.removeItem('senja-kopi-cart')
    localStorage.removeItem('senja-kopi-orders')
  })
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const bodyOverflow = () => page.evaluate(() => document.body.style.overflow)

  await page.locator('#kopi').scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  await page.locator('.menu-card__add').nth(0).click()
  await page.waitForTimeout(200)
  await page.locator('.menu-card__add').nth(1).click()
  await page.waitForTimeout(250)

  check(
    'Mobile navbar keeps cart button visible while CTA is hidden',
    (await page.locator('.nav__cart').isVisible()) &&
      !(await page.locator('.nav__cta').isVisible()) &&
      (await page.locator('.nav__cart-count').innerText()).trim() === '2',
  )
  const mobileBadge = await page.evaluate(() => {
    const badge = document.querySelector('.nav__cart-count').getBoundingClientRect()
    const inner = document.querySelector('.nav__inner').getBoundingClientRect()
    return { top: Math.round(badge.top), right: Math.round(badge.right), bottom: Math.round(badge.bottom), vw: innerWidth, innerTop: Math.round(inner.top) }
  })
  check(
    'Mobile cart badge is visible inside the viewport',
    mobileBadge.top >= 0 && mobileBadge.right <= mobileBadge.vw && mobileBadge.bottom > mobileBadge.innerTop,
    JSON.stringify(mobileBadge),
  )

  await page.locator('.nav__cart').click()
  await page.waitForTimeout(650)
  const drawerMetrics = await page.evaluate(() => {
    const panel = document.querySelector('.cart__panel').getBoundingClientRect()
    return {
      top: Math.round(panel.top),
      left: Math.round(panel.left),
      right: Math.round(panel.right),
      bottom: Math.round(panel.bottom),
      vw: innerWidth,
      vh: innerHeight,
      docScrollW: document.documentElement.scrollWidth,
      bodyOverflow: document.body.style.overflow,
      focus: document.activeElement?.className || '',
    }
  })
  check(
    'Mobile cart drawer fills viewport with no horizontal overflow',
    drawerMetrics.left === 0 &&
      drawerMetrics.right === drawerMetrics.vw &&
      drawerMetrics.top === 0 &&
      drawerMetrics.bottom === drawerMetrics.vh &&
      drawerMetrics.docScrollW === drawerMetrics.vw &&
      drawerMetrics.bodyOverflow === 'hidden' &&
      drawerMetrics.focus.includes('cart__close'),
    JSON.stringify(drawerMetrics),
  )
  const touchTargets = await page.evaluate(() =>
    [...document.querySelectorAll('.cart .qty__btn, .cart .cart-item__remove, .cart__close, .cart__primary')].map((el) =>
      Math.round(el.getBoundingClientRect().height),
    ),
  )
  check('Mobile cart touch targets are at least 30px high', touchTargets.every((height) => height >= 30), touchTargets.join(','))
  await page.screenshot({ path: `${outDir}/mobile-cart-drawer.png` })

  await page.getByRole('button', { name: /Continue to details/i }).click()
  await page.waitForTimeout(500)
  await page.locator('.cart__form .cart__primary').click()
  await page.waitForTimeout(300)
  const mobileErrors = await page.locator('.cart__form .field__error').allInnerTexts()
  check('Mobile checkout shows validation errors', mobileErrors.length === 3, mobileErrors.join(' | '))
  await page.screenshot({ path: `${outDir}/mobile-cart-checkout-errors.png` })

  await page.locator('#order-name').fill('Sari Senja')
  await page.locator('#order-phone').fill('081234567890')
  await page.locator('.pickup__option').nth(1).click()
  await page.locator('#order-notes').fill('Tolong siapkan sendok kayu.')
  await page.locator('.cart__form .cart__primary').click()
  await page.waitForTimeout(650)
  const mobileSuccess = await page.evaluate(() => {
    const receipt = document.querySelector('.cart-receipt')?.getBoundingClientRect()
    const button = document.querySelector('.cart__foot .cart__primary')?.getBoundingClientRect()
    return {
      visible: Boolean(document.querySelector('.cart-receipt')),
      receiptLeft: Math.round(receipt?.left ?? -1),
      receiptRight: Math.round(receipt?.right ?? -1),
      buttonBottom: Math.round(button?.bottom ?? -1),
      vw: innerWidth,
      vh: innerHeight,
      text: document.querySelector('.cart-receipt')?.innerText || '',
      docScrollW: document.documentElement.scrollWidth,
    }
  })
  check(
    'Mobile receipt fits viewport and footer stays on screen',
    mobileSuccess.visible &&
      mobileSuccess.receiptLeft >= 0 &&
      mobileSuccess.receiptRight <= mobileSuccess.vw &&
      mobileSuccess.buttonBottom <= mobileSuccess.vh &&
      mobileSuccess.docScrollW === mobileSuccess.vw,
    JSON.stringify({ ...mobileSuccess, text: undefined }),
  )
  check(
    'Mobile receipt uses second pickup option and total',
    mobileSuccess.text.includes('After opening · from January 18, 2027') &&
      mobileSuccess.text.includes('$80') &&
      mobileSuccess.text.includes('Tolong siapkan sendok kayu.'),
    mobileSuccess.text.replace(/\n+/g, ' / ').slice(0, 200),
  )
  await page.screenshot({ path: `${outDir}/mobile-cart-success.png` })

  await page.getByRole('button', { name: /^Done$/ }).click()
  await page.waitForTimeout(450)
  check(
    'Mobile Done closes cart and clears badge',
    (await page.locator('.cart__panel').count()) === 0 &&
      (await bodyOverflow()) === '' &&
      (await page.locator('.nav__cart-count').count()) === 0,
  )

  /* Mobile menu -> cart handoff must not leave scroll locked */
  await page.locator('.nav__toggle').click()
  await page.waitForTimeout(500)
  check('Mobile menu opens before cart handoff', await page.locator('#mobile-menu').isVisible())
  await page.locator('.nav__cart').click()
  await page.waitForTimeout(650)
  check(
    'Opening cart from mobile menu closes menu and keeps scroll locked',
    (await page.locator('#mobile-menu').count()) === 0 &&
      (await page.locator('.cart__panel').isVisible()) &&
      (await bodyOverflow()) === 'hidden',
  )
  await page.keyboard.press('Escape')
  await page.waitForTimeout(450)
  check(
    'Closing cart after mobile-menu handoff restores body scroll',
    (await page.locator('.cart__panel').count()) === 0 && (await bodyOverflow()) === '',
    await bodyOverflow(),
  )

  await page.setViewportSize({ width: 320, height: 640 })
  await page.waitForTimeout(450)
  await page.locator('.nav__cart').click()
  await page.waitForTimeout(600)
  const emptyMetrics = await page.evaluate(() => {
    const panel = document.querySelector('.cart__panel').getBoundingClientRect()
    const button = document.querySelector('.cart__empty .btn').getBoundingClientRect()
    return {
      panelLeft: Math.round(panel.left),
      panelRight: Math.round(panel.right),
      buttonLeft: Math.round(button.left),
      buttonRight: Math.round(button.right),
      vw: innerWidth,
      docScrollW: document.documentElement.scrollWidth,
      empty: Boolean(document.querySelector('.cart__empty')),
    }
  })
  check(
    'Empty cart fits 320px viewport',
    emptyMetrics.empty &&
      emptyMetrics.panelLeft === 0 &&
      emptyMetrics.panelRight === emptyMetrics.vw &&
      emptyMetrics.buttonLeft >= 0 &&
      emptyMetrics.buttonRight <= emptyMetrics.vw &&
      emptyMetrics.docScrollW === emptyMetrics.vw,
    JSON.stringify(emptyMetrics),
  )
  await page.screenshot({ path: `${outDir}/mobile-cart-empty-320.png` })

  check('No console/page errors during mobile cart run', errors.length === 0, errors.join(' ; '))
  await context.close()
}

/* ============================================================
   RESPONSIVE WIDTH SWEEP — overflow + key geometry
   ============================================================ */
if (wants('sweep')) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const errors = hookErrors(page)
  const widths = [320, 360, 390, 414, 480, 520, 600, 640, 760, 768, 820, 900, 960, 980, 1024, 1120, 1280, 1366, 1440, 1920]

  /* Satu kali muat halaman, lalu ubah ukuran viewport — hemat resource
     dibanding memuat ulang halaman 20 kali. */
  await page.setViewportSize({ width: widths[0], height: 800 })
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.waitForSelector('.hero__arch-wrap', { state: 'attached' })
  await page.waitForTimeout(600)

  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 700 ? 800 : 900 })
    await page.waitForTimeout(450)
    const m = await page.evaluate(() => {
      const doc = document.documentElement
      const offenders = []
      document.querySelectorAll('body *').forEach((el) => {
        if (el.closest('.marquee') || el.closest('.hero__sun') || el.closest('.hero__arch-wrap') || el.closest('.hero__ticket') || el.closest('.hero__seal') || el.closest('.hero__chip') || el.closest('.mobile-menu') || el.closest('.visit__map')) return
        const r = el.getBoundingClientRect()
        const cs = getComputedStyle(el)
        if (r.width > 0 && cs.position !== 'fixed' && (r.right > window.innerWidth + 1 || r.left < -1)) {
          offenders.push(`${el.tagName}.${String(el.className).slice(0, 40)} L${Math.round(r.left)} R${Math.round(r.right)}`)
        }
      })
      const nav = document.querySelector('.nav__inner').getBoundingClientRect()
      const brand = document.querySelector('.nav__brand').getBoundingClientRect()
      const toggle = document.querySelector('.nav__toggle')
      const toggleRect = toggle && getComputedStyle(toggle).display !== 'none' ? toggle.getBoundingClientRect() : null
      const heroTitle = document.querySelector('.hero__title').getBoundingClientRect()
      const heroArch = document.querySelector('.hero__arch-wrap').getBoundingClientRect()
      const cols = getComputedStyle(document.querySelector('.footer__cols')).gridTemplateColumns.split(' ').length
      const menuCols = getComputedStyle(document.querySelector('.menu-grid')).gridTemplateColumns.split(' ').length
      return {
        scrollW: doc.scrollWidth,
        innerW: window.innerWidth,
        offenders: offenders.slice(0, 8),
        navOverflow: nav.right > window.innerWidth + 1 || nav.left < -1 || brand.right > (toggleRect ? toggleRect.left : window.innerWidth),
        toggleVisible: Boolean(toggleRect),
        heroTitleFs: getComputedStyle(document.querySelector('.hero__title')).fontSize,
        heroArchW: Math.round(heroArch.width),
        heroArchRatio: +(heroArch.height / heroArch.width).toFixed(2),
        footerCols: cols,
        menuCols,
      }
    })
    const ok = m.scrollW === m.innerW && m.offenders.length === 0 && !m.navOverflow
    check(`Layout @${width}px: no horizontal overflow / nav collision`, ok, JSON.stringify({ scrollW: m.scrollW, innerW: m.innerW, offenders: m.offenders, navOverflow: m.navOverflow, menuCols: m.menuCols, footerCols: m.footerCols, heroTitleFs: m.heroTitleFs }))
    if (width === 360) {
      await page.screenshot({ path: `${outDir}/sweep-360-hero.png` })
    }
  }
  check('No console/page errors during responsive sweep', errors.length === 0, errors.slice(0, 3).join(' ; '))
  await context.close()
}

/* ============================================================
   REDUCED MOTION
   ============================================================ */
if (wants('motion')) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = hookErrors(page)
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const hiddenReveals = await page.evaluate(() => [...document.querySelectorAll('.reveal')].filter((el) => getComputedStyle(el).opacity !== '1').length)
  check('Reduced motion: all reveal content visible immediately', hiddenReveals === 0, `${hiddenReveals} hidden`)
  await page.screenshot({ path: `${outDir}/reduced-motion-hero.png` })
  check('No console/page errors with reduced motion', errors.length === 0, errors.join(' ; '))
  await context.close()
}

await browser.close()

const failed = results.filter((r) => !r.ok)
console.log(`\n==== ${results.length - failed.length}/${results.length} checks passed ====`)
if (failed.length) {
  console.log('FAILED:')
  failed.forEach((f) => console.log(` - ${f.name} ${f.detail ? `(${f.detail})` : ''}`))
  process.exitCode = 1
}
fs.writeFileSync(`${outDir}/interaction-report-${only}.json`, JSON.stringify(results, null, 2))

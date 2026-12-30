import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Menu, ShoppingBag, X } from 'lucide-react'
import Brand from './Brand.jsx'
import { useCart } from '../context/CartContext.jsx'
import { NAV_LINKS, OPENING_DATE_LABEL, OPENING_TIME_LABEL, SITE } from '../data/site.js'

const SECTION_IDS = NAV_LINKS.map((link) => link.href.slice(1))

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const { count: cartCount, openCart, isOpen: cartOpen } = useCart()

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28)

      let current = ''
      for (const el of document.querySelectorAll('section[id]')) {
        if (el.getBoundingClientRect().top <= 160) current = el.id
      }

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 8
      setActive(atBottom ? '' : current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const menu = document.getElementById('mobile-menu')
    const toggle = toggleRef.current

    // Move focus to the first link so keyboard/screen reader users
    // are immediately inside the menu.
    const focusTimer = window.setTimeout(() => {
      menu?.querySelector('a[href]')?.focus()
    }, 60)

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return

      // Focus trap: menu toggle + all links inside the panel.
      const focusable = [
        toggle,
        ...(menu ? menu.querySelectorAll('a[href], button:not([disabled])') : []),
      ].filter(Boolean)
      if (!focusable.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement
      const inside = focusable.includes(current)

      if (event.shiftKey && (current === first || !inside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (current === last || !inside)) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      // Restore focus to the menu button when the panel closes.
      toggleRef.current?.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 960) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const closeMenu = () => setOpen(false)
  const handleOpenCart = () => {
    setOpen(false)
    openCart()
  }

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
        <div className="nav__inner">
          <Brand className="nav__brand" onClick={closeMenu} />

          <nav className="nav__links" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.href.slice(1)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`nav__link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>

          <div className="nav__actions">
            <button
              type="button"
              className={`nav__cart ${cartOpen ? 'is-active' : ''}`}
              aria-label={
                cartCount > 0
                  ? `Open cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`
                  : 'Open cart'
              }
              aria-haspopup="dialog"
              aria-expanded={cartOpen}
              onClick={handleOpenCart}
            >
              <ShoppingBag size={18} strokeWidth={1.9} aria-hidden="true" />
              <span className="nav__cart-text">Cart</span>
              {cartCount > 0 && (
                <span className="nav__cart-count" aria-hidden="true">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
            <a className="btn btn--primary btn--sm nav__cta" href="#pembukaan">
              Join the waitlist
              <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="nav__toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="mobile-menu"
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="mobile-menu__glow" aria-hidden="true" />
          <nav className="mobile-menu__links" aria-label="Mobile navigation">
            {NAV_LINKS.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                style={{ '--menu-delay': `${90 + index * 55}ms` }}
              >
                <span className="mobile-menu__index">0{index + 1}</span>
                <span className="mobile-menu__label">{link.label}</span>
                <ArrowUpRight
                  className="mobile-menu__arrow"
                  size={28}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />
              </a>
            ))}
          </nav>

          <div
            className="mobile-menu__foot"
            style={{ '--menu-delay': '330ms' }}
          >
            <a
              className="btn btn--primary"
              href="#pembukaan"
              onClick={closeMenu}
            >
              Join the opening waitlist
              <ArrowRight size={18} aria-hidden="true" />
            </a>
            <div className="mobile-menu__meta">
              <a href={SITE.instagramUrl} target="_blank" rel="noreferrer">
                {SITE.instagram}
              </a>
              <p>
                Coming soon to South Jakarta
                <br />
                {OPENING_DATE_LABEL} · {OPENING_TIME_LABEL}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

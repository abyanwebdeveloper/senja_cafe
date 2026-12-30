import { useEffect, useRef, useState } from 'react'
import { ShoppingBag, X } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { menuCategories } from '../data/menu.js'
import { SITE } from '../data/site.js'
import AddToCartButton from './AddToCartButton.jsx'
import { Asterisk } from './Icons.jsx'

export default function MenuModal({ open, onClose }) {
  const [activeId, setActiveId] = useState(menuCategories[0].id)
  const { count: cartCount, openCart } = useCart()
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80)

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable?.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [open, onClose])

  if (!open) return null

  const activeCategory =
    menuCategories.find((category) => category.id === activeId) ?? menuCategories[0]

  const handleTabKeyDown = (event, index) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft']
    if (!keys.includes(event.key)) return
    event.preventDefault()

    const direction = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (index + direction + menuCategories.length) % menuCategories.length
    const next = menuCategories[nextIndex]
    setActiveId(next.id)

    const tabs = event.currentTarget.parentElement?.querySelectorAll('[role="tab"]')
    tabs?.[nextIndex]?.focus()
  }

  return (
    <div
      className="modal"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-modal-title"
        ref={dialogRef}
      >
        <aside className="modal__aside">
          <span className="section-label section-label--light">
            <span className="section-label__no">02</span>
            <span className="section-label__line" aria-hidden="true" />
            <span>Full menu</span>
          </span>
          <h2 id="menu-modal-title" className="modal__title">
            From bean,
            <br />
            <em>to cup.</em>
          </h2>
          <p className="modal__intro">
            All our coffee is brewed from Indonesian single origin beans,
            roasted in small batches.
          </p>

          <div
            className="modal__tabs"
            role="tablist"
            aria-label="Menu categories"
            aria-orientation="vertical"
          >
            {menuCategories.map((category, index) => {
              const selected = category.id === activeCategory.id
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  id={`menu-tab-${category.id}`}
                  aria-selected={selected}
                  aria-controls="menu-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`modal__tab ${selected ? 'is-active' : ''}`}
                  onClick={() => setActiveId(category.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <span className="modal__tab-index">0{index + 1}</span>
                  <span>{category.label}</span>
                  <Asterisk className="modal__tab-star" />
                </button>
              )
            })}
          </div>

          <div className="modal__aside-foot" aria-hidden="true">
            <span>{SITE.name}</span>
            <span>Est. 2027</span>
          </div>
        </aside>

        <div className="modal__content">
          <button
            ref={closeRef}
            type="button"
            className="modal__close"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>

          <div
            key={activeCategory.id}
            className="modal__panel"
            id="menu-panel"
            role="tabpanel"
            aria-labelledby={`menu-tab-${activeCategory.id}`}
          >
            <div className="modal__topline">
              <p className="modal__kicker">{activeCategory.label}</p>
              {cartCount > 0 && (
                <button
                  type="button"
                  className="modal__cartlink"
                  aria-label={`View cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
                  onClick={() => {
                    onClose()
                    openCart()
                  }}
                >
                  <ShoppingBag size={14} strokeWidth={2} aria-hidden="true" />
                  <span>Cart</span>
                  <strong aria-hidden="true">{cartCount}</strong>
                </button>
              )}
            </div>
            <p className="modal__note">{activeCategory.note}</p>

            <ul className="modal__list">
              {activeCategory.items.map((item) => (
                <li className="modal__item" key={item.name}>
                  <div className="modal__item-main">
                    <strong>{item.name}</strong>
                    {item.desc && <span>{item.desc}</span>}
                  </div>
                  <span className="modal__dots" aria-hidden="true" />
                  <span className="modal__price" aria-label={`${item.price} US dollars`}>
                    <small>$</small>{item.price}
                  </span>
                  <AddToCartButton item={item} className="modal__add" label="Add" />
                </li>
              ))}
            </ul>

            <p className="modal__footnote">
              All signatures are available hot or iced. Prices are in US dollars.
              The menu may change with the harvest and season.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

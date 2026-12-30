import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import { MAX_QTY, useCart } from '../context/CartContext.jsx'
import { PICKUP_OPTIONS, SITE } from '../data/site.js'
import { formatDollar } from '../utils/currency.js'

const PHONE_CHARS = /^[+\d\s().-]+$/
const FOCUSABLE =
  'button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'

const EMPTY_FORM = { name: '', phone: '', pickup: '', notes: '' }

const TITLES = {
  cart: (
    <>
      Your <em>cart.</em>
    </>
  ),
  checkout: (
    <>
      Pickup <em>details.</em>
    </>
  ),
  success: (
    <>
      See you <em>soon.</em>
    </>
  ),
}

function validate(values) {
  const errors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter a name with at least 2 characters.'
  }

  const phone = values.phone.trim()
  const digits = phone.replace(/\D/g, '')
  if (!phone) {
    errors.phone = 'A WhatsApp number is required.'
  } else if (!PHONE_CHARS.test(phone) || digits.length < 9 || digits.length > 15) {
    errors.phone = 'Please enter a valid WhatsApp number (9–15 digits).'
  }

  if (!PICKUP_OPTIONS.some((option) => option.value === values.pickup)) {
    errors.pickup = 'Please choose a pickup plan.'
  }

  if (values.notes.trim().length > 200) {
    errors.notes = 'Notes can be up to 200 characters.'
  }

  return errors
}

function focusField(field) {
  if (field === 'pickup') {
    document.querySelector('input[name="pickup"]')?.focus()
    return
  }
  const ids = { name: 'order-name', phone: 'order-phone', notes: 'order-notes' }
  document.getElementById(ids[field])?.focus()
}

export default function CartDrawer() {
  const { isOpen } = useCart()
  return isOpen ? <CartDrawerPanel /> : null
}

function CartDrawerPanel() {
  const {
    items,
    count,
    subtotal,
    addItem,
    increment,
    decrement,
    removeItem,
    placeOrder,
    closeCart,
  } = useCart()

  // The panel is only mounted while the cart is open, so local state resets
  // automatically each time it closes.
  const [step, setStep] = useState('cart')
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [placedOrder, setPlacedOrder] = useState(null)

  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const successTitleRef = useRef(null)

  /* Lock page scroll, initial focus, focus trap, Esc, and focus restoration. */
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeCart()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = dialogRef.current?.querySelectorAll(FOCUSABLE)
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
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus()
      }
    }
  }, [closeCart])

  /* Move focus according to the step so keyboard users never lose their place. */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (step === 'checkout') {
        document.getElementById('order-name')?.focus()
      } else if (step === 'success') {
        successTitleRef.current?.focus()
      } else if (!dialogRef.current?.contains(document.activeElement)) {
        closeRef.current?.focus()
      }
    }, 70)
    return () => window.clearTimeout(timer)
  }, [step])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: undefined }))
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)

    const firstInvalid = ['name', 'phone', 'pickup', 'notes'].find(
      (field) => nextErrors[field],
    )
    if (firstInvalid) {
      focusField(firstInvalid)
      return
    }

    const pickup = PICKUP_OPTIONS.find((option) => option.value === values.pickup)
    const order = placeOrder({
      name: values.name.trim().replace(/\s+/g, ' '),
      phone: values.phone.trim(),
      pickup: pickup.value,
      pickupLabel: pickup.receipt,
      notes: values.notes.trim(),
    })

    setPlacedOrder(order)
    setStep('success')
  }

  return (
    <div
      className="cart"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeCart()
      }}
    >
      <aside
        id="cart-panel"
        className="cart__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        ref={dialogRef}
      >
        <header className="cart__head">
          <p className="cart__eyebrow">Order · Pick up in store</p>
          <h2 id="cart-title" className="cart__title">
            {TITLES[step]}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="cart__close"
            aria-label="Close cart"
            onClick={closeCart}
          >
            <X size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        {step === 'cart' &&
          (items.length === 0 ? (
            <div className="cart__body cart__empty">
              <span className="cart__empty-icon" aria-hidden="true">
                <ShoppingBag size={30} strokeWidth={1.5} />
              </span>
              <h3>Your cart is still quiet.</h3>
              <p>
                Pick your favorite coffee or snack from the menu, then complete
                your order for pickup in store.
              </p>
              <a className="btn btn--dark" href="#kopi" onClick={closeCart}>
                View menu
                <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <>
              <div className="cart__body">
                <ul className="cart-list" aria-label="Cart items">
                  {items.map((item, index) => (
                    <li className="cart-item" key={item.id}>
                      <span className="cart-item__no" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="cart-item__info">
                        <div className="cart-item__top">
                          <h3>{item.name}</h3>
                          <button
                            type="button"
                            className="cart-item__remove"
                            aria-label={`Remove ${item.name} from cart`}
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 size={15} strokeWidth={1.9} aria-hidden="true" />
                          </button>
                        </div>
                        <p className="cart-item__unit">
                          {formatDollar(item.price)} / serving
                        </p>
                        <div className="cart-item__bottom">
                          <div
                            className="qty"
                            role="group"
                            aria-label={`Quantity of ${item.name}`}
                          >
                            <button
                              type="button"
                              className="qty__btn"
                              aria-label={`Decrease ${item.name}`}
                              aria-disabled={item.qty <= 1}
                              onClick={() => {
                                if (item.qty > 1) decrement(item.id)
                              }}
                            >
                              <Minus size={14} strokeWidth={2.2} aria-hidden="true" />
                            </button>
                            <span className="qty__value" aria-live="polite">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              className="qty__btn"
                              aria-label={`Increase ${item.name}`}
                              aria-disabled={item.qty >= MAX_QTY}
                              onClick={() => {
                                if (item.qty < MAX_QTY) addItem(item)
                              }}
                            >
                              <Plus size={14} strokeWidth={2.2} aria-hidden="true" />
                            </button>
                          </div>
                          <strong className="cart-item__subtotal">
                            {formatDollar(item.price * item.qty)}
                          </strong>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <p className="cart__hint">
                  <Clock size={14} strokeWidth={1.9} aria-hidden="true" />
                  <span>
                    Orders are prepared for in-store pickup, starting on opening
                    day.
                  </span>
                </p>
              </div>

              <div className="cart__foot">
                <div className="cart__total">
                  <span>
                    Subtotal <small>{count} item{count === 1 ? '' : 's'}</small>
                  </span>
                  <strong aria-live="polite">{formatDollar(subtotal)}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn--primary cart__primary"
                  onClick={() => setStep('checkout')}
                >
                  Continue to details
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </button>
                <p className="cart__paynote">
                  <Wallet size={14} strokeWidth={1.9} aria-hidden="true" />
                  Payment is made at pickup.
                </p>
              </div>
            </>
          ))}

        {step === 'checkout' && (
          <form className="cart__form" onSubmit={handleSubmit} noValidate>
            <div className="cart__body">
              <button
                type="button"
                className="cart__back"
                onClick={() => setStep('cart')}
              >
                <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
                Back to cart
              </button>

              <div className="cart-recap">
                <ul className="cart-recap__list" aria-label="Order summary">
                  {items.map((item) => (
                    <li key={item.id}>
                      <span>
                        <b>
                          {item.qty}×
                        </b>{' '}
                        {item.name}
                      </span>
                      <span>{formatDollar(item.price * item.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="cart-recap__total">
                  <span>Subtotal</span>
                  <strong>{formatDollar(subtotal)}</strong>
                </div>
              </div>

              <div className="cart-fields">
                <div className="field">
                  <label htmlFor="order-name">Full name</label>
                  <input
                    id="order-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Name for the order"
                    value={values.name}
                    onChange={handleChange}
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? 'order-name-error' : undefined}
                  />
                  {errors.name && (
                    <span className="field__error" id="order-name-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="order-phone">WhatsApp number</label>
                  <input
                    id="order-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="0812 3456 7890"
                    value={values.phone}
                    onChange={handleChange}
                    aria-invalid={errors.phone ? 'true' : undefined}
                    aria-describedby={errors.phone ? 'order-phone-error' : undefined}
                  />
                  {errors.phone && (
                    <span className="field__error" id="order-phone-error">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <fieldset
                  className="pickup"
                  aria-describedby={errors.pickup ? 'order-pickup-error' : undefined}
                >
                  <legend>Pickup plan</legend>
                  <div className="pickup__options">
                    {PICKUP_OPTIONS.map((option, index) => {
                      const selected = values.pickup === option.value
                      return (
                        <label
                          key={option.value}
                          className={`pickup__option ${selected ? 'is-selected' : ''}`}
                        >
                          <input
                            id={index === 0 ? 'order-pickup-first' : undefined}
                            type="radio"
                            name="pickup"
                            value={option.value}
                            checked={selected}
                            onChange={handleChange}
                            aria-invalid={errors.pickup ? 'true' : undefined}
                            aria-describedby={
                              errors.pickup ? 'order-pickup-error' : undefined
                            }
                          />
                          <span className="pickup__dot" aria-hidden="true" />
                          <span className="pickup__text">
                            <strong>{option.title}</strong>
                            <small>{option.detail}</small>
                          </span>
                        </label>
                      )
                    })}
                  </div>
                  {errors.pickup && (
                    <span className="field__error" id="order-pickup-error">
                      {errors.pickup}
                    </span>
                  )}
                </fieldset>

                <div className="field">
                  <label htmlFor="order-notes">
                    Notes <span className="field__optional">(optional)</span>
                  </label>
                  <textarea
                    id="order-notes"
                    name="notes"
                    rows="3"
                    maxLength={200}
                    placeholder="Example: Senja Latte hot, no sugar."
                    value={values.notes}
                    onChange={handleChange}
                    aria-invalid={errors.notes ? 'true' : undefined}
                    aria-describedby={errors.notes ? 'order-notes-error' : undefined}
                  />
                  <div className="field__meta">
                    {errors.notes ? (
                      <span className="field__error" id="order-notes-error">
                        {errors.notes}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="field__count">{values.notes.length}/200</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="cart__foot">
              <div className="cart__total">
                <span>
                  Total <small>{count} item{count === 1 ? '' : 's'}</small>
                </span>
                <strong>{formatDollar(subtotal)}</strong>
              </div>
              <button type="submit" className="btn btn--dark cart__primary">
                Place order
                <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </button>
              <p className="cart__paynote">
                <Wallet size={14} strokeWidth={1.9} aria-hidden="true" />
                Pay in store when you pick up your order.
              </p>
            </div>
          </form>
        )}

        {step === 'success' && placedOrder && (
          <>
            <div className="cart__body">
              <div className="cart-success">
                <span className="cart-success__badge">
                  <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                  Order received
                </span>
                <h3
                  ref={successTitleRef}
                  id="cart-success-title"
                  className="cart-success__title"
                  tabIndex={-1}
                >
                  Thank you, <em>{placedOrder.name}</em>.
                </h3>
                <p className="cart-success__desc">
                  Your order has been noted. Show this order number when you pick
                  it up in store.
                </p>

                <div className="cart-receipt">
                  <div className="cart-receipt__head">
                    <span>Order number</span>
                    <strong>{placedOrder.code}</strong>
                  </div>
                  <ul className="cart-receipt__items" aria-label="Order details">
                    {placedOrder.items.map((item) => (
                      <li key={item.id}>
                        <span>
                          <b>{item.qty}×</b> {item.name}
                        </span>
                        <span>{formatDollar(item.price * item.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="cart-receipt__row">
                    <span>Pickup plan</span>
                    <strong>{placedOrder.pickupLabel}</strong>
                  </div>
                  {placedOrder.notes && (
                    <div className="cart-receipt__row">
                      <span>Notes</span>
                      <strong>{placedOrder.notes}</strong>
                    </div>
                  )}
                  <div className="cart-receipt__total">
                    <span>Total due in store</span>
                    <strong>{formatDollar(placedOrder.total)}</strong>
                  </div>
                </div>

                <p className="cart-success__meta">
                  <MapPin size={15} strokeWidth={1.9} aria-hidden="true" />
                  <span>{SITE.address}</span>
                </p>
              </div>
            </div>

            <div className="cart__foot">
              <button
                type="button"
                className="btn btn--dark cart__primary"
                onClick={closeCart}
              >
                Done
                <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

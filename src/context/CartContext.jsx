import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

export const CART_STORAGE_KEY = 'senja-kopi-cart'
export const ORDERS_STORAGE_KEY = 'senja-kopi-orders'
export const MAX_QTY = 20

const CartContext = createContext(null)

function clampQty(value) {
  const qty = Math.floor(Number(value) || 0)
  return Math.min(MAX_QTY, Math.max(1, qty))
}

// Sanitize localStorage data so the cart stays safe even if edited manually.
function sanitizeItems(value) {
  if (!Array.isArray(value)) return []

  const merged = new Map()
  for (const raw of value) {
    if (!raw || typeof raw.id !== 'string' || typeof raw.name !== 'string') continue
    const price = Number(raw.price)
    if (!Number.isFinite(price) || price <= 0) continue

    const qty = clampQty(raw.qty)
    if (merged.has(raw.id)) {
      const existing = merged.get(raw.id)
      existing.qty = Math.min(MAX_QTY, existing.qty + qty)
    } else {
      merged.set(raw.id, { id: raw.id, name: raw.name, price, qty })
    }
  }
  return [...merged.values()]
}

function readItems() {
  if (typeof window === 'undefined') return []
  try {
    return sanitizeItems(JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]'))
  } catch {
    return []
  }
}

function readOrders() {
  if (typeof window === 'undefined') return []
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ORDERS_STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readItems)
  const [isOpen, setIsOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Local storage may be blocked by the browser — the cart still works
      // while the page is open.
    }
  }, [items])

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const count = useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items])
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items],
  )

  const addItem = useCallback(
    (item) => {
      const existing = items.find((entry) => entry.id === item.id)
      if (existing && existing.qty >= MAX_QTY) {
        setAnnouncement(`${item.name} has reached the limit of ${MAX_QTY} servings.`)
        return
      }

      const nextItems = existing
        ? items.map((entry) =>
            entry.id === item.id ? { ...entry, qty: entry.qty + 1 } : entry,
          )
        : [...items, { id: item.id, name: item.name, price: Number(item.price), qty: 1 }]

      setItems(nextItems)
      setAnnouncement(
        `${item.name} added to cart. Now ${count + 1} item${count + 1 === 1 ? '' : 's'} in cart.`,
      )
    },
    [items, count],
  )

  const increment = useCallback((id) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, qty: Math.min(MAX_QTY, item.qty + 1) } : item,
      ),
    )
  }, [])

  const decrement = useCallback((id) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, qty: Math.max(1, item.qty - 1) } : item,
      ),
    )
  }, [])

  const removeItem = useCallback(
    (id) => {
      const target = items.find((item) => item.id === id)
      setItems(items.filter((item) => item.id !== id))
      if (target) setAnnouncement(`${target.name} removed from cart.`)
    },
    [items],
  )

  const placeOrder = useCallback(
    (details) => {
      const orders = readOrders()
      const order = {
        code: `SK-${String(orders.length + 1).padStart(4, '0')}`,
        name: details.name,
        phone: details.phone,
        pickup: details.pickup,
        pickupLabel: details.pickupLabel,
        notes: details.notes,
        items: items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
        count,
        total: subtotal,
        createdAt: new Date().toISOString(),
      }

      try {
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([...orders, order]))
      } catch {
        // Still show the receipt even if local storage is unavailable.
      }

      setItems([])
      setAnnouncement(`Order ${order.code} placed successfully.`)
      return order
    },
    [items, count, subtotal],
  )

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      isOpen,
      announcement,
      addItem,
      increment,
      decrement,
      removeItem,
      placeOrder,
      openCart,
      closeCart,
    }),
    [
      items,
      count,
      subtotal,
      isOpen,
      announcement,
      addItem,
      increment,
      decrement,
      removeItem,
      placeOrder,
      openCart,
      closeCart,
    ],
  )

  return (
    <CartContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

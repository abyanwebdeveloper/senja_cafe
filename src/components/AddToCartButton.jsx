import { useEffect, useRef, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { priceToDollars } from '../data/menu.js'

export default function AddToCartButton({
  item,
  className = '',
  label = 'Add to cart',
}) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const handleClick = () => {
    addItem({
      id: item.id,
      name: item.name,
      price: priceToDollars(item.price),
    })

    setAdded(true)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <button
      type="button"
      className={`${className} ${added ? 'is-added' : ''}`.trim()}
      aria-label={
        added
          ? `${item.name} added to cart`
          : `Add ${item.name} to cart`
      }
      onClick={handleClick}
    >
      {added ? (
        <Check size={15} strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
      )}
      <span>{added ? 'Added' : label}</span>
    </button>
  )
}

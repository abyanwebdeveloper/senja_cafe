import { useCallback, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { signatures } from '../data/menu.js'
import AddToCartButton from './AddToCartButton.jsx'
import MenuModal from './MenuModal.jsx'
import Reveal from './Reveal.jsx'

export default function MenuSection() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <section
      className="section menu-section grain"
      id="kopi"
      aria-labelledby="menu-title"
    >
      <div className="container">
        <div className="menu-section__head">
          <div className="menu-section__heading">
            <Reveal className="section-label section-label--light">
              <span className="section-label__no">02</span>
              <span className="section-label__line" aria-hidden="true" />
              <span>Signature</span>
            </Reveal>
            <Reveal
              as="h2"
              id="menu-title"
              className="display menu-section__title"
              delay={80}
            >
              Three cups for
              <br />
              <em>one sunset.</em>
            </Reveal>
          </div>

          <Reveal className="menu-section__aside" delay={160}>
            <p>
              We do not want to make a long menu. These three creations are how we
              tell the story of sunset — each brewed from selected Indonesian
              beans, with a distinct character.
            </p>
            <button
              type="button"
              className="btn btn--outline-light"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
            >
              View full menu
              <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </Reveal>
        </div>

        <div className="menu-grid">
          {signatures.map((item, index) => (
            <Reveal
              as="article"
              className="menu-card"
              key={item.name}
              delay={index * 110}
            >
              <div className="menu-card__media">
                <img
                  src={item.image}
                  width="900"
                  height="900"
                  loading="lazy"
                  decoding="async"
                  alt={item.imageAlt}
                />
                <span className="menu-card__no" aria-hidden="true">
                  {item.no}
                </span>
                <span className="menu-card__tag">{item.tag}</span>
              </div>

              <div className="menu-card__body">
                <div className="menu-card__row">
                  <h3>{item.name}</h3>
                  <span
                    className="menu-card__price"
                    aria-label={`${item.price.replace('K', '')} US dollars`}
                  >
                    <small>$</small>{item.price.replace('K', '')}
                  </span>
                </div>
                <p className="menu-card__desc">{item.description}</p>
                <ul className="menu-card__notes" aria-label="Tasting notes">
                  {item.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                <AddToCartButton item={item} className="menu-card__add" />
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="menu-section__foot">
          <span>Prices in US dollars</span>
          <span aria-hidden="true">·</span>
          <span>All signatures are available hot or iced</span>
        </Reveal>
      </div>

      <MenuModal open={menuOpen} onClose={closeMenu} />
    </section>
  )
}

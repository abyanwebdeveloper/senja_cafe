import { Asterisk } from './Icons.jsx'

const ITEMS = [
  'Indonesian Single Origin',
  'Manual Brew',
  'Slow Bar',
  'Golden Hour',
  'Homemade Pastry',
  'Sunset Atmosphere',
]

function MarqueeGroup({ hidden = false }) {
  return (
    <div className="marquee__group" aria-hidden={hidden || undefined}>
      {ITEMS.map((item, index) => (
        <span className="marquee__item" key={item}>
          <span className={index % 2 === 1 ? 'marquee__text is-italic' : 'marquee__text'}>
            {item}
          </span>
          <Asterisk className="marquee__star" />
        </span>
      ))}
    </div>
  )
}

export default function Marquee() {
  return (
    <div className="marquee" role="region" aria-label="Why Senja Cafe">
      <div className="marquee__track">
        <MarqueeGroup />
        <MarqueeGroup hidden />
      </div>
    </div>
  )
}

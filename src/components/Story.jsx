import { Sun } from 'lucide-react'
import interior from '../assets/interior.webp'
import roaster from '../assets/roaster.webp'
import Reveal from './Reveal.jsx'

const STATS = [
  {
    value: '100%',
    label: 'Single origin coffee beans from Indonesian farmers',
  },
  {
    value: '16.30',
    label: 'The best golden hour to stop by',
  },
  {
    value: '01',
    label: 'A small cafe designed for slowing down',
  },
]

export default function Story() {
  return (
    <section className="section story" id="cerita" aria-labelledby="story-title">
      <div className="container">
        <div className="story__head">
          <Reveal className="section-label">
            <span className="section-label__no">01</span>
            <span className="section-label__line" aria-hidden="true" />
            <span>Our story</span>
          </Reveal>
          <Reveal as="h2" id="story-title" className="display story__title" delay={80}>
            We believe a cup of coffee feels warmer when{' '}
            <em>the sun begins to set.</em>
          </Reveal>
        </div>

        <div className="story__grid">
          <Reveal className="story__media">
            <figure className="story__figure story__figure--main">
              <img
                src={interior}
                width="1600"
                height="1300"
                loading="lazy"
                decoding="async"
                alt="Coffee shop atmosphere with warm pendant lights and wooden tables"
              />
              <figcaption>The main room, during golden hour</figcaption>
            </figure>

            <figure className="story__figure story__figure--small">
              <img
                src={roaster}
                width="900"
                height="1100"
                loading="lazy"
                decoding="async"
                alt="Freshly roasted coffee beans in a roaster"
              />
            </figure>

            <div className="story__stamp" aria-hidden="true">
              <Sun size={22} strokeWidth={1.6} />
              <span>
                take it
                <br />
                slow.
              </span>
            </div>
          </Reveal>

          <Reveal className="story__copy" delay={120}>
            <p className="story__lead">
              Senja Cafe was born from a simple habit: pausing for a moment before
              the day truly ends.
            </p>
            <p>
              We wanted to create a small space where coffee is not drunk in a
              hurry. Every cup is brewed from beans selected from Indonesian
              farmers, roasted in small batches, and crafted slowly by our
              baristas.
            </p>
            <p>
              Here, the music is soft, the lights are warm, and the west windows are
              left wide open — so you can enjoy the sunset without having to rush
              home.
            </p>

            <dl className="story__stats">
              {STATS.map((stat) => (
                <div className="story__stat" key={stat.value}>
                  <dt>{stat.value}</dt>
                  <dd>{stat.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

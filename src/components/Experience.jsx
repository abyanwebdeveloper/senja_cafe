import { BookOpen, Plug, Sunset, Wifi } from 'lucide-react'
import hall from '../assets/interior-hall.webp'
import pour from '../assets/pour.webp'
import sunset from '../assets/sunset.webp'
import Reveal from './Reveal.jsx'

const FACILITIES = [
  { icon: Wifi, label: 'Fast Wi-Fi throughout the room' },
  { icon: Plug, label: 'Power outlets at every table' },
  { icon: BookOpen, label: 'A quiet reading corner' },
]

export default function Experience() {
  return (
    <section className="section space" id="ruang" aria-labelledby="space-title">
      <div className="container">
        <div className="space__head">
          <div>
            <Reveal className="section-label">
              <span className="section-label__no">03</span>
              <span className="section-label__line" aria-hidden="true" />
              <span>Space &amp; atmosphere</span>
            </Reveal>
            <Reveal as="h2" id="space-title" className="display space__title" delay={80}>
              A place to come home <em>before going home.</em>
            </Reveal>
          </div>
          <Reveal as="p" className="space__intro" delay={160}>
            We designed Senja Cafe like our own living room: warm, calm,
            and uncomplicated. Come alone or with someone — there is always a
            corner waiting for you.
          </Reveal>
        </div>

        <div className="space__grid">
          <Reveal as="figure" className="space__cell space__cell--interior">
            <img
              src={hall}
              width="1600"
              height="1000"
              loading="lazy"
              decoding="async"
              alt="Senja Cafe main room with a long wooden table, pendant lights, and a warm atmosphere"
            />
            <figcaption className="space__caption">
              <span className="space__caption-kicker">The main room</span>
              <span className="space__caption-text">
                Wooden tables, warm lights, and chairs you will not want to leave.
              </span>
            </figcaption>
          </Reveal>

          <Reveal as="figure" className="space__cell space__cell--pour" delay={80}>
            <img
              src={pour}
              width="900"
              height="1100"
              loading="lazy"
              decoding="async"
              alt="A barista pouring milk into a cup to create latte art"
            />
            <figcaption className="space__caption">
              <span className="space__caption-kicker">Slow bar</span>
            </figcaption>
          </Reveal>

          <Reveal className="space__note" delay={140}>
            <div className="space__note-head">
              <span className="space__note-icon" aria-hidden="true">
                <Sunset size={20} strokeWidth={1.8} />
              </span>
              <p className="space__note-title">Golden hour, every day.</p>
            </div>
            <p className="space__note-text">
              In the late afternoon, light from the west windows makes the room feel
              warmer. That is our favorite time of day.
            </p>
            <ul className="space__facilities">
              {FACILITIES.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal as="figure" className="space__cell space__cell--sunset" delay={120}>
            <img
              src={sunset}
              width="2000"
              height="1200"
              loading="lazy"
              decoding="async"
              alt="An orange sunset behind rolling hills"
            />
            <figcaption className="space__caption">
              <span className="space__caption-kicker">The sunset, out there</span>
            </figcaption>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

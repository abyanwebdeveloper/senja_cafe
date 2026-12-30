import { useState } from 'react'
import { ArrowRight, Check, Sun } from 'lucide-react'
import sunset from '../assets/sunset.webp'
import useCountdown from '../hooks/useCountdown.js'
import {
  OPENING_DATE,
  OPENING_DATE_LABEL,
  OPENING_TICKET_DATE,
  OPENING_TIME_LABEL,
} from '../data/site.js'
import Reveal from './Reveal.jsx'
import { Asterisk } from './Icons.jsx'

const STORAGE_KEY = 'senja-kopi-waitlist'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const PERKS = ['First pour', 'Soft music', 'A Senja Latte for the first 100 guests']

function readEntries() {
  if (typeof window === 'undefined') return []
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter((entry) => entry && typeof entry.email === 'string')
  } catch {
    return []
  }
}

function validate(values) {
  const errors = {}
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter a name with at least 2 characters.'
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  return errors
}

function WaitlistSuccess({ entry, onReset }) {
  return (
    <aside
      className="waitlist waitlist--success"
      role="status"
      aria-live="polite"
      aria-labelledby="waitlist-success-title"
    >
      <span className="waitlist__badge">
        <Check size={15} strokeWidth={2.2} aria-hidden="true" />
        You are on the waitlist
      </span>

      <h3 id="waitlist-success-title" className="waitlist__title">
        See you at <em>sunset.</em>
      </h3>

      <p className="waitlist__desc">
        {entry.alreadyRegistered
          ? 'This email is already registered. See you at the soft opening!'
          : `Thank you, ${entry.name}. We will send your soft opening invitation to `}
        {!entry.alreadyRegistered && <strong>{entry.email}</strong>}
        {!entry.alreadyRegistered && '.'}
      </p>

      <div className="waitlist__ticket">
        <div className="waitlist__ticket-head">
          <span>Waitlist invitation</span>
          <span>No. {entry.queue}</span>
        </div>

        <p className="waitlist__ticket-title">
          Senja Cafe <em>Soft Opening</em>
        </p>

        <div className="waitlist__ticket-grid">
          <div>
            <small>Date</small>
            <strong>{OPENING_TICKET_DATE}</strong>
          </div>
          <div>
            <small>Time</small>
            <strong>{OPENING_TIME_LABEL}</strong>
          </div>
          <div>
            <small>Guest</small>
            <strong>{entry.name}</strong>
          </div>
        </div>

        <div className="waitlist__ticket-foot">
          <span>Kebayoran Baru, South Jakarta</span>
          <span>Keep this ticket safe.</span>
        </div>
      </div>

      <button type="button" className="waitlist__reset" onClick={onReset}>
        Register with another email
        <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
      </button>
    </aside>
  )
}

export default function Opening() {
  const countdown = useCountdown(OPENING_DATE)
  const [saved] = useState(readEntries)
  const [entries, setEntries] = useState(saved)
  const [registered, setRegistered] = useState(
    saved.length ? saved[saved.length - 1] : null,
  )
  const [values, setValues] = useState({ name: '', email: '' })
  const [errors, setErrors] = useState({})

  const countdownUnits = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ]

  const countdownLabel = countdown.isOpen
    ? 'Senja Cafe has opened its doors'
    : 'Counting down to soft opening'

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

    if (Object.keys(nextErrors).length > 0) {
      document
        .getElementById(nextErrors.name ? 'waitlist-name' : 'waitlist-email')
        ?.focus()
      return
    }

    const email = values.email.trim().toLowerCase()
    const name = values.name.trim().replace(/\s+/g, ' ')
    const existing = entries.find(
      (entry) => entry.email.toLowerCase() === email,
    )

    if (existing) {
      setRegistered({ ...existing, alreadyRegistered: true })
      return
    }

    const entry = {
      name,
      email,
      queue: String(entries.length + 1).padStart(3, '0'),
      createdAt: new Date().toISOString(),
    }
    const updated = [...entries, entry]

    setEntries(updated)
    setRegistered(entry)
    setValues({ name: '', email: '' })

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // Local storage may be blocked by the browser — registration is still
      // displayed on this page.
    }
  }

  const handleReset = () => {
    setRegistered(null)
    setErrors({})
    setValues({ name: '', email: '' })
  }

  return (
    <section
      className="opening grain"
      id="pembukaan"
      aria-labelledby="opening-title"
    >
      <div className="opening__bg" aria-hidden="true">
        <img
          src={sunset}
          width="2000"
          height="1200"
          loading="lazy"
          decoding="async"
          alt=""
        />
      </div>

      <div className="container opening__inner">
        <div className="opening__copy">
          <Reveal className="section-label section-label--light">
            <span className="section-label__no">04</span>
            <span className="section-label__line" aria-hidden="true" />
            <span>Opening</span>
          </Reveal>

          <Reveal
            as="h2"
            id="opening-title"
            className="display opening__title"
            delay={80}
          >
            Be our first guest
            <br />
            at <em>our sunset.</em>
          </Reveal>

          <Reveal as="p" className="opening__lead" delay={140}>
            We open our doors on{' '}
            <strong>
              {OPENING_DATE_LABEL}, {OPENING_TIME_LABEL}
            </strong>{' '}
            — right as the sky turns orange. Spend your first afternoon with us:
            a first pour, soft music, and a table already waiting for you.
          </Reveal>

          <Reveal className="opening__countdown-wrap" delay={200}>
            <p className="opening__countdown-label" id="countdown-label">
              {countdownLabel}
            </p>
            <div
              className="countdown"
              role="timer"
              aria-label={
                countdown.isOpen
                  ? 'Senja Cafe has opened its doors'
                  : `${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds until soft opening`
              }
            >
              {countdownUnits.map((unit) => (
                <div className="countdown__item" key={unit.label}>
                  <span className="countdown__value" aria-hidden="true">
                    {String(Math.max(0, unit.value)).padStart(2, '0')}
                  </span>
                  <span className="countdown__label" aria-hidden="true">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            {countdown.isOpen && (
              <p className="opening__open-note">
                Our doors are open. Come and enjoy the sunset today.
              </p>
            )}
          </Reveal>

          <Reveal as="ul" className="opening__perks" delay={260}>
            {PERKS.map((perk) => (
              <li key={perk}>
                <Asterisk className="opening__perk-icon" />
                <span>{perk}</span>
              </li>
            ))}
          </Reveal>
        </div>

        <Reveal className="waitlist-wrap" delay={180}>
          {registered ? (
            <WaitlistSuccess entry={registered} onReset={handleReset} />
          ) : (
            <aside className="waitlist" aria-labelledby="waitlist-title">
              <span className="waitlist__badge">
                <Sun size={15} strokeWidth={2} aria-hidden="true" />
                Opening waitlist
              </span>

              <h3 id="waitlist-title" className="waitlist__title">
                Save <em>your seat.</em>
              </h3>

              <p className="waitlist__desc">
                Register for free to get a soft opening invitation. The first 100
                guests also get a Senja Latte on us.
              </p>

              <form className="waitlist__form" onSubmit={handleSubmit} noValidate>
                <div className="field">
                  <label htmlFor="waitlist-name">Nickname</label>
                  <input
                    id="waitlist-name"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    autoComplete="given-name"
                    value={values.name}
                    onChange={handleChange}
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? 'waitlist-name-error' : undefined}
                  />
                  {errors.name && (
                    <span className="field__error" id="waitlist-name-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="waitlist-email">Email</label>
                  <input
                    id="waitlist-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    placeholder="name@email.com"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    aria-invalid={errors.email ? 'true' : undefined}
                    aria-describedby={errors.email ? 'waitlist-email-error' : undefined}
                  />
                  {errors.email && (
                    <span className="field__error" id="waitlist-email-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <button type="submit" className="btn btn--dark waitlist__submit">
                  Join the waitlist
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </button>
              </form>

              <p className="waitlist__privacy">
                <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                No spam. We only email you as the opening approaches.
              </p>
            </aside>
          )}
        </Reveal>
      </div>
    </section>
  )
}

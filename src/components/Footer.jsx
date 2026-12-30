import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react'
import Brand from './Brand.jsx'
import { InstagramIcon } from './Icons.jsx'
import { HOURS_SUMMARY, NAV_LINKS, SITE } from '../data/site.js'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer grain">
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand-col">
            <Brand className="footer__brand" />
            <p className="footer__tagline">
              Coffee, sunset, and an unfinished story.
            </p>
            <a className="footer__email" href={`mailto:${SITE.email}`}>
              {SITE.email}
              <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>

          <div className="footer__cols">
            <div className="footer__col">
              <h3>Explore</h3>
              <ul>
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
                <li>
                  <a href="#pembukaan">Join the waitlist</a>
                </li>
              </ul>
            </div>

            <div className="footer__col">
              <h3>Connect</h3>
              <ul>
                <li>
                  <a href={SITE.instagramUrl} target="_blank" rel="noreferrer">
                    <InstagramIcon size={16} />
                    {SITE.instagram}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${SITE.email}`}>
                    <Mail size={16} strokeWidth={1.8} aria-hidden="true" />
                    Email
                  </a>
                </li>
              </ul>
            </div>

            <div className="footer__col footer__col--address">
              <h3>Visit</h3>
              <p>
                {SITE.addressLines.map((line, index) => (
                  <span key={line}>
                    {line}
                    {index < SITE.addressLines.length - 1 && <br />}
                  </span>
                ))}
              </p>
              <p className="footer__hours">
                {HOURS_SUMMARY.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </p>
            </div>
          </div>
        </div>

        <div className="footer__wordmark" aria-hidden="true">
          senja<span>.</span>
        </div>

        <div className="footer__bottom">
          <span>© {year} {SITE.fullName}. All rights reserved.</span>
          <span className="footer__made">Made with coffee &amp; afternoon light.</span>
          <a href="#beranda" className="footer__top-link">
            Back to top
            <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}

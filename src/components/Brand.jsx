import logoIcon from '../assets/brand/senja-cafe-icon.png'
import logoTitle from '../assets/brand/senja-cafe-title.png'
import logoTagline from '../assets/brand/senja-cafe-tagline.png'

/**
 * Senja Cafe by Tya's Kitchen logo.
 * The PNG files come from the official logo provided, with the background made
 * transparent and the title text adapted to cream so it reads on dark backgrounds.
 */
export default function Brand({ className = '', ...rest }) {
  return (
    <a
      href="#beranda"
      className={`brand ${className}`.trim()}
      aria-label="Senja Cafe by Tya's Kitchen — back to home"
      {...rest}
    >
      <img
        className="brand__mark"
        src={logoIcon}
        alt=""
        width="163"
        height="123"
        aria-hidden="true"
      />
      <span className="brand__lockup" aria-hidden="true">
        <img
          className="brand__name"
          src={logoTitle}
          alt=""
          width="304"
          height="51"
        />
        <img
          className="brand__tagline"
          src={logoTagline}
          alt=""
          width="202"
          height="20"
        />
      </span>
    </a>
  )
}

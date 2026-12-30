export function Asterisk({ className = '', ...rest }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      {...rest}
    >
      <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" />
    </svg>
  )
}

export function InstagramIcon({ size = 18, className = '', ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function SunSeal({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <path
          id="sealCircle"
          d="M80,80 m-60,0 a60,60 0 1,1 120,0 a60,60 0 1,1 -120,0"
        />
      </defs>
      <circle cx="80" cy="80" r="78" fill="rgba(24,14,13,0.78)" />
      <circle
        cx="80"
        cy="80"
        r="78"
        fill="none"
        stroke="rgba(248,236,222,0.22)"
        strokeWidth="1"
      />
      <text
        fill="#f8ecde"
        fontFamily="'Plus Jakarta Sans Variable', sans-serif"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="2.1"
      >
        <textPath href="#sealCircle" startOffset="0">
          COMING SOON • SENJA KOPI • 2027 •
        </textPath>
      </text>
      <g
        fill="none"
        stroke="#e9a15b"
        strokeWidth="1.7"
        strokeLinecap="round"
        transform="translate(80 80)"
      >
        <circle cx="0" cy="0" r="8" fill="#e9a15b" stroke="none" />
        <path d="M0-17v5M0 12v5M-17 0h5M12 0h5M-12-12l3.5 3.5M8.5 8.5 12 12M12-12 8.5-8.5M-8.5 8.5-12 12" />
        <path d="M-22 24c8-4 15-4 22 0 7 4 14 4 22 0" />
      </g>
    </svg>
  )
}

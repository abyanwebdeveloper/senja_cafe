import { ArrowUpRight, MapPin } from 'lucide-react'
import { SITE } from '../data/site.js'

/**
 * Illustrative map of the Kebayoran Baru area. Deliberately built as a local
 * SVG (not a third-party iframe) so it is light, private, still displays
 * offline, and matches the sunset palette. The "Get directions" link points
 * to the real Google Maps.
 */
export default function VisitMap() {
  return (
    <>
      <svg
        className="visit__map-art"
        viewBox="0 0 720 520"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-labelledby="visit-map-title visit-map-desc"
      >
        <title id="visit-map-title">Illustrative map of Senja Cafe's location</title>
        <desc id="visit-map-desc">
          An illustrated map of the Kebayoran Baru area with a Senja Cafe marker on
          Jl. Senja Raya, near Ayodia Park.
        </desc>

        <defs>
          <radialGradient id="visit-map-glow" cx="50%" cy="44%" r="55%">
            <stop offset="0" stopColor="#f6b36d" stopOpacity="0.34" />
            <stop offset="0.55" stopColor="#f6b36d" stopOpacity="0.08" />
            <stop offset="1" stopColor="#f6b36d" stopOpacity="0" />
          </radialGradient>
          <pattern id="visit-map-grain" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="3" r="0.6" fill="#8d6b4f" opacity="0.12" />
            <circle cx="9" cy="10" r="0.5" fill="#8d6b4f" opacity="0.09" />
          </pattern>
          <filter id="visit-pin-shadow" x="-60%" y="-40%" width="220%" height="200%">
            <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#1a110f" floodOpacity="0.38" />
          </filter>
          <filter id="visit-tag-shadow" x="-30%" y="-40%" width="160%" height="200%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#1a110f" floodOpacity="0.28" />
          </filter>
        </defs>

        <rect width="720" height="520" fill="#e9d9c3" />

        <g transform="rotate(-12 360 260)">
          {/* City blocks */}
          <g>
            <rect x="-104" y="96" width="206" height="132" rx="10" fill="#e2cfb5" />
            <rect x="142" y="96" width="196" height="132" rx="10" fill="#dfcbb0" />
            <rect x="382" y="96" width="186" height="132" rx="14" fill="#cfd6b4" />
            <rect x="612" y="96" width="230" height="132" rx="10" fill="#e3d1b8" />

            <rect x="-104" y="272" width="206" height="126" rx="10" fill="#dfccb2" />
            <rect x="142" y="272" width="196" height="126" rx="10" fill="#e4d2ba" />
            <rect x="382" y="272" width="186" height="126" rx="10" fill="#decaaf" />
            <rect x="612" y="272" width="230" height="126" rx="10" fill="#e4d3bc" />

            <rect x="-104" y="442" width="206" height="220" rx="10" fill="#e3d1b8" />
            <rect x="142" y="442" width="196" height="220" rx="10" fill="#dfccb2" />
            <rect x="382" y="442" width="186" height="220" rx="10" fill="#e2cfb5" />
            <rect x="612" y="442" width="230" height="220" rx="10" fill="#decaaf" />
          </g>

          {/* Subtle building footprints */}
          <g fill="#cfb99c" opacity="0.55">
            <rect x="-78" y="124" width="52" height="34" rx="4" />
            <rect x="-10" y="124" width="76" height="34" rx="4" />
            <rect x="-78" y="174" width="70" height="30" rx="4" />
            <rect x="8" y="174" width="58" height="30" rx="4" />
            <rect x="166" y="300" width="58" height="32" rx="4" />
            <rect x="240" y="300" width="74" height="32" rx="4" />
            <rect x="166" y="348" width="92" height="26" rx="4" />
            <rect x="274" y="348" width="40" height="26" rx="4" />
            <rect x="406" y="300" width="60" height="30" rx="4" />
            <rect x="482" y="300" width="62" height="30" rx="4" />
            <rect x="406" y="346" width="86" height="28" rx="4" />
            <rect x="636" y="300" width="80" height="34" rx="4" />
            <rect x="732" y="300" width="60" height="34" rx="4" />
          </g>

          {/* Ayodia Park */}
          <g>
            <circle cx="424" cy="132" r="15" fill="#bcc59d" />
            <circle cx="450" cy="121" r="10" fill="#c3cba6" />
            <circle cx="520" cy="150" r="18" fill="#bcc59d" />
            <circle cx="543" cy="176" r="11" fill="#c3cba6" />
            <circle cx="405" cy="186" r="9" fill="#c3cba6" />
            <circle cx="482" cy="196" r="12" fill="#bcc59d" />
            <path
              d="M392 176c36-30 92-26 132-8 24 11 38 30 30 48"
              fill="none"
              stroke="#f4ecdc"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="1 9"
              opacity="0.9"
            />
            <text
              x="474"
              y="118"
              textAnchor="middle"
              fill="#77815d"
              fontSize="10"
              fontWeight="700"
              letterSpacing="1.8"
            >
              AYODIA PARK
            </text>
          </g>

          {/* Small river */}
          <path
            d="M-200 566c150-34 250-12 360 8s236 6 392-34 300-26 468 12"
            fill="none"
            stroke="#d9c5ab"
            strokeWidth="30"
            strokeLinecap="round"
          />
          <path
            d="M-200 566c150-34 250-12 360 8s236 6 392-34 300-26 468 12"
            fill="none"
            stroke="#b9cfd1"
            strokeWidth="20"
            strokeLinecap="round"
          />

          {/* Road network */}
          <g fill="none" strokeLinecap="round">
            <g stroke="#d3bea4">
              <path d="M-260 250H1040" strokeWidth="36" />
              <path d="M-260 70H1040" strokeWidth="24" />
              <path d="M-260 422H1040" strokeWidth="24" />
              <path d="M-260 618H1040" strokeWidth="22" />
              <path d="M-120-220V900" strokeWidth="26" />
              <path d="M120-220V900" strokeWidth="22" />
              <path d="M360-220V900" strokeWidth="24" />
              <path d="M590-220V900" strokeWidth="22" />
              <path d="M820-220V900" strokeWidth="24" />
            </g>
            <g stroke="#faf3e8">
              <path d="M-260 250H1040" strokeWidth="28" />
              <path d="M-260 70H1040" strokeWidth="17" />
              <path d="M-260 422H1040" strokeWidth="17" />
              <path d="M-260 618H1040" strokeWidth="15" />
              <path d="M-120-220V900" strokeWidth="19" />
              <path d="M120-220V900" strokeWidth="15" />
              <path d="M360-220V900" strokeWidth="17" />
              <path d="M590-220V900" strokeWidth="15" />
              <path d="M820-220V900" strokeWidth="17" />
            </g>
          </g>

          {/* Street names */}
          <g
            fill="#9a8068"
            fontSize="10"
            fontWeight="700"
            letterSpacing="2"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            <text x="120" y="254" textAnchor="middle">
              KEBAYORAN BARU
            </text>
            <text x="470" y="246" textAnchor="middle" fontSize="9.5">
              JL. SENJA RAYA
            </text>
            <text x="470" y="262" textAnchor="middle" fontSize="8" fontWeight="600" fill="#b09a83">
              ← Blok M · Senayan →
            </text>
            <text transform="translate(596 356) rotate(-90)" textAnchor="middle" style={{ letterSpacing: '2.4px' }}>
              JL. MELAWAI RAYA
            </text>
            <text transform="translate(126 150) rotate(-90)" textAnchor="middle" style={{ letterSpacing: '2.4px' }}>
              JL. WIJAYA
            </text>
            <text x="-40" y="66" textAnchor="middle" style={{ letterSpacing: '2.4px' }}>
              JL. TRUNOJOYO
            </text>
            <text x="710" y="66" textAnchor="middle" style={{ letterSpacing: '2.4px' }}>
              JL. KYAI MAJA
            </text>
            <text x="250" y="418" textAnchor="middle" style={{ letterSpacing: '2.4px' }}>
              JL. SISINGAMANGARAJA
            </text>
            <text x="500" y="614" textAnchor="middle" style={{ letterSpacing: '2.4px' }}>
              JL. PAKUBUWONO
            </text>
          </g>
        </g>

        <rect width="720" height="520" fill="url(#visit-map-grain)" />
        <rect width="720" height="520" fill="url(#visit-map-glow)" />

        {/* Location marker */}
        <g>
          <circle className="visit__pin-pulse" cx="360" cy="205" r="30" fill="none" stroke="#e9703f" strokeWidth="2.5" />
          <circle cx="360" cy="205" r="46" fill="#f6b36d" opacity="0.16" />
          <path
            d="M360 252c-4-12-28-24-28-47a28 28 0 1 1 56 0c0 23-24 35-28 47z"
            fill="#1a110f"
            stroke="#fbf4e9"
            strokeWidth="3.5"
            strokeLinejoin="round"
            filter="url(#visit-pin-shadow)"
          />
          <circle cx="360" cy="205" r="12.5" fill="#f6b36d" />
          <path d="M353 207a7 7 0 0 1 14 0z" fill="#1a110f" />
          <path d="M351.5 209.5h17" stroke="#1a110f" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Marker label */}
        <g filter="url(#visit-tag-shadow)">
          <rect x="402" y="186" width="116" height="36" rx="18" fill="#1a110f" />
          <circle cx="422" cy="204" r="4.5" fill="#f6b36d" />
          <text
            x="434"
            y="208.5"
            fill="#fbf4e9"
            fontSize="13"
            fontWeight="700"
            letterSpacing="0.2"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            Senja Cafe
          </text>
        </g>
      </svg>

      <span className="visit__map-note" aria-hidden="true">
        Illustrative map
      </span>

      <a
        className="visit__map-link"
        href={SITE.mapsUrl}
        target="_blank"
        rel="noreferrer"
      >
        <MapPin size={14} strokeWidth={2} aria-hidden="true" />
        Get directions
        <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
      </a>

      <div className="visit__map-card">
        <span className="visit__map-kicker">
          <MapPin size={14} strokeWidth={2} aria-hidden="true" />
          Our location
        </span>
        <strong>{SITE.name}</strong>
        <span>Jl. Senja Raya No. 17, Kebayoran Baru</span>
      </div>
    </>
  )
}

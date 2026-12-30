export const NAV_LINKS = [
  { label: 'Story', href: '#cerita' },
  { label: 'Coffee', href: '#kopi' },
  { label: 'Space', href: '#ruang' },
  { label: 'Visit', href: '#kunjungan' },
]

// Change this date to match your cafe's opening schedule.
export const OPENING_DATE = new Date('2027-01-17T16:00:00+07:00')
export const OPENING_DATE_LABEL = 'Sunday, January 17, 2027'
export const OPENING_TIME_LABEL = '4:00 PM WIB'
// Short format for the invitation ticket on the waitlist success card.
export const OPENING_TICKET_DATE = '17.01.2027'

// Opening hours (used in the Visit section and the footer summary).
export const HOURS = [
  { days: 'Monday — Thursday', time: '10:00 AM — 10:00 PM' },
  { days: 'Friday', time: '10:00 AM — 11:00 PM' },
  { days: 'Saturday — Sunday', time: '9:00 AM — 11:00 PM' },
]

// Opening hours summary for the footer — one line per group.
export const HOURS_SUMMARY = [
  'Mon–Thu · 10 AM–10 PM',
  'Fri · 10 AM–11 PM',
  'Sat–Sun · 9 AM–11 PM',
]

// Pickup plan options in the cart.
export const PICKUP_OPTIONS = [
  {
    value: 'pembukaan',
    title: 'Opening day',
    detail: `${OPENING_DATE_LABEL} · ${OPENING_TIME_LABEL}`,
    receipt: `Soft opening · ${OPENING_TICKET_DATE}, ${OPENING_TIME_LABEL}`,
  },
  {
    value: 'setelah-pembukaan',
    title: 'After opening',
    detail: 'From January 18, 2027 · during opening hours',
    receipt: 'After opening · from January 18, 2027',
  },
]

export const SITE = {
  name: 'Senja Cafe',
  fullName: "Senja Cafe by Tya's Kitchen",
  city: 'South Jakarta',
  instagram: '@senjacafe.id',
  instagramUrl: 'https://www.instagram.com/senjacafe.id',
  email: 'halo@senjacafe.id',
  address: 'Jl. Senja Raya No. 17, Kebayoran Baru, South Jakarta 12110',
  addressLines: ['Jl. Senja Raya No. 17', 'Kebayoran Baru', 'South Jakarta 12110'],
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Kebayoran+Baru+Jakarta+Selatan',
}

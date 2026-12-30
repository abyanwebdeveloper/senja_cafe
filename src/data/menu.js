import latte from '../assets/latte.webp'
import icedCoffee from '../assets/iced-coffee.webp'
import blackCoffee from '../assets/black-coffee.webp'

// Prices in the data are written in whole US dollars (e.g. '38' or '38K').
export const priceToDollars = (price) => Number.parseInt(price, 10)

export const signatures = [
  {
    id: 'senja-latte',
    no: '01',
    name: 'Senja Latte',
    price: '38K',
    tag: 'Most loved',
    description:
      'Single origin Gayo espresso meets oat milk, palm sugar, and a pinch of cinnamon. Warm and gentle, like a hug as the sun begins to set.',
    notes: ['Gayo', 'Oat Milk', 'Palm Sugar'],
    image: latte,
    imageAlt: 'Latte art on a golden-brown cup of coffee',
  },
  {
    id: 'langit-jingga',
    no: '02',
    name: 'Langit Jingga',
    price: '42K',
    tag: 'Refreshing',
    description:
      '16-hour cold brew with mandarin juice, tonic, and rosemary. Sparkling and fresh with a clean bitter finish.',
    notes: ['Cold Brew', 'Citrus', 'Rosemary'],
    image: icedCoffee,
    imageAlt: 'Iced milk coffee in a glass with a warm bokeh background',
  },
  {
    id: 'rembulan',
    no: '03',
    name: 'Rembulan',
    price: '40K',
    tag: 'Single Origin',
    description:
      'V60 manual brew with notes of pandan and young coconut. Light, fragrant, and soothing — made to be savored slowly until the sky turns dark.',
    notes: ['V60', 'Pandan', 'Coconut'],
    image: blackCoffee,
    imageAlt: 'A cup of black coffee seen from above on a marble table with green leaves',
  },
]

// `id` is used as the cart key. The signature names in the first category
// must match `signatures` above so items merge correctly.
export const menuCategories = [
  {
    id: 'signature',
    label: 'Signature',
    note: 'Senja Cafe originals — crafted to keep you company through golden hour.',
    items: [
      {
        id: 'senja-latte',
        name: 'Senja Latte',
        desc: 'Gayo espresso, oat milk, palm sugar, cinnamon',
        price: '38',
      },
      {
        id: 'langit-jingga',
        name: 'Langit Jingga',
        desc: '16-hour cold brew, mandarin, tonic, rosemary',
        price: '42',
      },
      {
        id: 'rembulan',
        name: 'Rembulan',
        desc: 'V60 single origin, pandan, young coconut',
        price: '40',
      },
      {
        id: 'bulan-sabit',
        name: 'Bulan Sabit',
        desc: 'Cappuccino, 70% dark chocolate, sea salt',
        price: '36',
      },
    ],
  },
  {
    id: 'kopi',
    label: 'Coffee',
    note: 'Indonesian single origin beans, roasted in small batches.',
    items: [
      { id: 'espresso', name: 'Espresso', desc: 'Double shot, 18 grams, Gayo', price: '28' },
      { id: 'americano', name: 'Americano', desc: 'Espresso, hot or cold water', price: '32' },
      { id: 'kopi-susu-senja', name: 'Senja Milk Coffee', desc: 'Espresso, fresh milk, palm sugar', price: '34' },
      { id: 'cappuccino', name: 'Cappuccino', desc: 'Espresso, steamed milk, soft foam', price: '36' },
      { id: 'flat-white', name: 'Flat White', desc: 'Double ristretto, microfoam', price: '38' },
      { id: 'v60-single-origin', name: 'V60 Single Origin', desc: "Ask the barista for today's beans", price: '40' },
      { id: 'cold-brew-16-jam', name: '16-Hour Cold Brew', desc: 'Cold steeped, low acidity', price: '36' },
      { id: 'affogato', name: 'Affogato', desc: 'Vanilla bean, hot espresso', price: '42' },
    ],
  },
  {
    id: 'non-kopi',
    label: 'Non-Coffee',
    note: 'For those who come for the sunset, not just the caffeine.',
    items: [
      { id: 'cokelat-senja', name: 'Senja Chocolate', desc: '70% dark chocolate, milk of your choice', price: '36' },
      { id: 'matcha-awan', name: 'Cloud Matcha', desc: 'Ceremonial matcha, oat milk', price: '38' },
      { id: 'teh-serai-madu', name: 'Honey Lemongrass Tea', desc: 'Fresh lemongrass, wildflower honey', price: '32' },
      { id: 'lemon-rosemary-fizz', name: 'Lemon Rosemary Fizz', desc: 'Lemon, rosemary, soda', price: '32' },
    ],
  },
  {
    id: 'pendamping',
    label: 'Bites',
    note: 'Baked fresh every morning, gone before the sunset ends.',
    items: [
      { id: 'butter-croissant', name: 'Butter Croissant', desc: 'Layered, flaky, French butter', price: '28' },
      { id: 'pain-au-chocolat', name: 'Pain au Chocolat', desc: 'Croissant, dark chocolate batons', price: '32' },
      { id: 'banana-bread', name: 'Banana Bread', desc: 'Ripe banana, walnuts, honey', price: '30' },
      { id: 'basque-cheesecake', name: 'Basque Cheesecake', desc: 'Caramelized top, soft center', price: '42' },
    ],
  },
]

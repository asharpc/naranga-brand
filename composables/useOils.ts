export type BottleShape = 'jerry' | 'tall' | 'capsule'
export const SHAPE_LABEL: Record<BottleShape, string> = {
  jerry: 'Handle jar',
  tall: 'Glass bottle',
  capsule: 'Skin & body bottle'
}

export interface Oil {
  id: string
  name: string
  short: string
  tag: string
  color: string
  liquid: [string, string]
  sub: string
  base: number // price per litre (₹) — placeholder, edit freely
  bg: string
  desc: string
  uses: [title: string, text: string, img: string][]
  /** bottle styles the customer can pick from (first = default) */
  shapes: BottleShape[]
}

export const SIZES = [1, 2, 3, 4, 5] as const
export const DISCOUNT: Record<number, number> = { 1: 0, 2: 0.05, 3: 0.08, 4: 0.1, 5: 0.15 }
export const FREE_DELIVERY = 999

/** Unsplash image URL from a photo id */
export const img = (id: string, w = 1000) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=85&auto=format&fit=crop`

export const OILS: Oil[] = [
  {
    id: 'pure', shapes: ['jerry', 'tall'], name: 'Pure Coconut Oil', short: 'PURE', tag: 'best seller', color: '#2c6e4f',
    liquid: ['#f6dc84', '#e9b949'], sub: 'Wood-pressed from sun-dried copra', base: 299,
    bg: '1560769680-ba2f3767c785',
    desc: 'Our signature oil. Slow wood-pressed from sun-dried copra and naturally filtered — golden, aromatic and perfect for Kerala-style cooking.',
    uses: [
      ['Everyday cooking', 'Tadka, thoran, fish fry and appam.', '1759749597775-86547ca37b53'],
      ['Deep frying', 'High smoke point for crisp chips.', '1768689033119-c3ac1e437d20'],
      ['Hair care', 'A warm Sunday oil massage.', '1581453883350-288b2c19bea8'],
      ['Family pack', 'Save 15% on the 5 litre.', '1603779046675-2eccbab9b982']
    ]
  },
  {
    id: 'virgin', shapes: ['capsule'], name: 'Virgin Coconut Oil', short: 'VIRGIN', tag: 'cold pressed', color: '#c2456b',
    liquid: ['#fffdf5', '#efe9d6'], sub: 'Cold-pressed from fresh coconut milk', base: 549,
    bg: '1580984969071-a8da5656c2fb',
    desc: 'Pressed from fresh coconut milk without heat. Water-clear, delicate and rich in natural lauric acid — for skin, hair, baby care and raw food.',
    uses: [
      ['Skin & baby care', 'Light, non-sticky moisture.', '1581453883350-288b2c19bea8'],
      ['Hair serum', 'Shine without heaviness.', '1597636319015-1fce74db8798'],
      ['Oil pulling', 'A morning wellness ritual.', '1621958180509-74e9a29b3758'],
      ['Smoothies & raw', 'Blend into bowls & coffee.', '1588413333412-82148535db53']
    ]
  },
  {
    id: 'allpurpose', shapes: ['jerry', 'tall'], name: 'Pre-Scalded All-Purpose Oil', short: 'ALL PURPOSE', tag: 'everyday value', color: '#c9822b',
    liquid: ['#efb955', '#cf8a22'], sub: 'Pre-scalded for frying, cooking & lamps', base: 249,
    bg: '1553787434-dd9eb4ea4d0b',
    desc: 'Gently pre-scalded for a longer shelf life and a deeper, toasty aroma. One oil for the stove, the fryer and the evening nilavilakku.',
    uses: [
      ['Frying & snacks', 'Banana chips, murukku, pakoda.', '1760445529865-1311cf88ef45'],
      ['Pooja & lamps', 'Clean, steady, smoke-free flame.', '1474979266404-7eaacbcd87c5'],
      ['Restaurants', 'Consistent in every 5L can.', '1759749597775-86547ca37b53'],
      ['Long shelf life', 'Stays fresh for months.', '1602928298849-325cec8771c0']
    ]
  },
  {
    id: 'coconut', shapes: ['tall', 'jerry'], name: 'Coconut Oil', short: 'COCONUT', tag: 'classic', color: '#7a5230',
    liquid: ['#f3d16f', '#ddb043'], sub: 'The traditional oil for hair, skin & kitchen', base: 269,
    bg: '1785627744349-ab41fffd5074',
    desc: 'The classic multipurpose coconut oil every Indian home grew up with. Honest, unblended and freezes snow-white in winter.',
    uses: [
      ['Hair oiling', 'Roots to tips, the old way.', '1581453883350-288b2c19bea8'],
      ['Cooking', 'Everyday curries & stir-fry.', '1760445529865-1311cf88ef45'],
      ['Body massage', 'Ayurvedic abhyanga.', '1621958180509-74e9a29b3758'],
      ['Gifting', 'Beautiful in any home.', '1560769680-ba2f3767c785']
    ]
  }
]

export const price = (o: Oil, s: number) => Math.round((o.base * s * (1 - DISCOUNT[s])) / 10) * 10 - 1
export const mrp = (o: Oil, s: number) => Math.round((o.base * s * 1.2) / 10) * 10 - 1
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const oilById = (id: string) => OILS.find(o => o.id === id)!

export type GarmentSilhouette = 'coat' | 'overshirt' | 'trouser' | 'tee'

export type Product = {
  id: string
  slug: string
  name: string
  category: string
  price: number
  description: string
  material: string
  fit: string
  care: string
  stock: number
  sizes: string[]
  availableSizes: string[]
  featured?: boolean
  tone: string
  accent: string
  color: string
  colorHex: string
  modelNote: string
  deliveryEstimate: string
  highlights: string[]
  silhouette: GarmentSilhouette
}

export const FREE_SHIPPING_THRESHOLD = 15000
export const STANDARD_SHIPPING_FEE = 490
export const CAPSULE_LAUNCH_DATE = '2026-12-20T18:00:00+05:30'

export const calculateShipping = (subtotal: number) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE

export const isLightTone = (tone: string) => tone.includes('tone-bone')

export const products: Product[] = [
  {
    id: 'monolith-coat',
    slug: 'monolith-double-breasted-coat',
    name: 'Monolith Double-Breasted Coat',
    category: 'Outerwear',
    price: 38900,
    description: 'A severe, considered silhouette with a softened shoulder and architectural volume.',
    material: '480 GSM Italian wool blend',
    fit: 'Relaxed structured fit',
    care: 'Dry clean only',
    stock: 38,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    availableSizes: ['S', 'M', 'L', 'XL'],
    featured: true,
    tone: 'tone-stone',
    accent: 'gold',
    color: 'Stone Melange',
    colorHex: '#74716a',
    modelNote: 'Model is 186 cm / 6\'1" and wears size M.',
    deliveryEstimate: 'Dispatches within 24 hrs · 2–4 business days',
    highlights: [
      'Half-canvas chest construction for clean drape',
      'Custom brushed solid brass and horn buttons',
      'Bemberg cupro lining with dual interior welt pockets',
    ],
    silhouette: 'coat',
  },
  {
    id: 'axis-shirt',
    slug: 'axis-overshirt',
    name: 'Axis Overshirt',
    category: 'Shirting',
    price: 14900,
    description: 'A precise everyday layer cut from dense cotton with a concealed placket.',
    material: '360 GSM brushed cotton',
    fit: 'Boxy regular fit',
    care: 'Cold wash, line dry',
    stock: 72,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    availableSizes: ['S', 'M', 'L', 'XL', 'XXL'],
    tone: 'tone-graphite',
    accent: 'silver',
    color: 'Graphite Slate',
    colorHex: '#3e403e',
    modelNote: 'Model is 183 cm / 6\'0" and wears size M.',
    deliveryEstimate: 'Dispatches within 24 hrs · 2–4 business days',
    highlights: [
      'Concealed front placket with mother-of-pearl buttons',
      'Twin architectural chest pockets with bartack reinforcement',
      'Single-needle French seams throughout',
    ],
    silhouette: 'overshirt',
  },
  {
    id: 'vector-trouser',
    slug: 'vector-pleated-trouser',
    name: 'Vector Pleated Trouser',
    category: 'Trousers',
    price: 18500,
    description: 'A high-waisted trouser defined by a deep front pleat and a clean architectural break.',
    material: 'Technical wool twill',
    fit: 'High-rise, wide leg',
    care: 'Dry clean only',
    stock: 24,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    availableSizes: ['XS', 'S', 'M', 'L'],
    tone: 'tone-ink',
    accent: 'gold',
    color: 'Carbon Ink',
    colorHex: '#232422',
    modelNote: 'Model is 185 cm / 6\'1" (78 cm waist) and wears size M.',
    deliveryEstimate: 'Dispatches within 24 hrs · 2–4 business days',
    highlights: [
      'Double inverted front pleats for fluid movement',
      'Extended waistband tab with solid brass hook closure',
      '3 cm blind-stitched hem allowance for tailoring adjustments',
    ],
    silhouette: 'trouser',
  },
  {
    id: 'calibrated-tee',
    slug: 'calibrated-heavyweight-tee',
    name: 'Calibrated Heavyweight Tee',
    category: 'Essentials',
    price: 6900,
    description: 'The essential base layer. Dense, dry, and intentionally oversized.',
    material: '280 GSM organic cotton',
    fit: 'Oversized fit',
    care: 'Machine wash cold',
    stock: 150,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    tone: 'tone-bone',
    accent: 'silver',
    color: 'Chalk Bone',
    colorHex: '#ded8ca',
    modelNote: 'Model is 184 cm / 6\'0" and wears size M for a relaxed drape.',
    deliveryEstimate: 'Dispatches within 24 hrs · 2–4 business days',
    highlights: [
      'Combed 280 GSM ring-spun organic jersey, pre-shrunk',
      'High-density 2.5 cm ribbed collar that holds its shape',
      'Dropped shoulder with reinforced chain-stitch back neck tape',
    ],
    silhouette: 'tee',
  },
]

export const pillars = [
  {
    number: '01',
    title: 'The Cutting Table',
    detail: 'Proportion is the first material. Every line is drafted, tested, and reduced until only the necessary remains.',
    meta: 'PATTERN / 0.5 MM TOLERANCE',
    tone: 'tone-cut',
  },
  {
    number: '02',
    title: 'The Textile',
    detail: 'Dense, tactile cloths chosen for how they hold a form, age with intention, and move through a city.',
    meta: 'TEXTILE / 480 GSM',
    tone: 'tone-textile',
  },
  {
    number: '03',
    title: 'The Hardware',
    detail: 'Solid brass and considered closures act as quiet punctuation across each numbered piece.',
    meta: 'HARDWARE / SOLID BRASS',
    tone: 'tone-hardware',
  },
  {
    number: '04',
    title: 'The Finish',
    detail: 'The final millimeter is where a garment becomes a CALIBRATE garment.',
    meta: 'FINISH / HAND INSPECTED',
    tone: 'tone-finish',
  },
]

export const lookbook = [
  {
    label: 'LOOK 01',
    title: 'Monolith / 01',
    tone: 'tone-stone tall',
    productSlug: 'monolith-double-breasted-coat',
    caption: '480 GSM Italian wool coat layered over heavyweight bone jersey.',
    silhouette: 'coat' as GarmentSilhouette,
  },
  {
    label: 'LOOK 02',
    title: 'Axis / 02',
    tone: 'tone-graphite wide',
    productSlug: 'axis-overshirt',
    caption: 'Brushed 360 GSM overshirt with concealed placket and structured cuff.',
    silhouette: 'overshirt' as GarmentSilhouette,
  },
  {
    label: 'LOOK 03',
    title: 'Vector / 03',
    tone: 'tone-ink',
    productSlug: 'vector-pleated-trouser',
    caption: 'High-rise pleated wool twill trouser cut for an unbroken vertical line.',
    silhouette: 'trouser' as GarmentSilhouette,
  },
  {
    label: 'LOOK 04',
    title: 'The Measure / 04',
    tone: 'tone-bone tall',
    productSlug: 'calibrated-heavyweight-tee',
    caption: 'Dry-hand 280 GSM organic cotton jersey engineered for daily structure.',
    silhouette: 'tee' as GarmentSilhouette,
  },
  {
    label: 'LOOK 05',
    title: 'Afterlight / 05',
    tone: 'tone-cut wide',
    productSlug: 'monolith-double-breasted-coat',
    caption: 'Full tonal system pairing stone outerwear with carbon tailored twill.',
    silhouette: 'coat' as GarmentSilhouette,
  },
]

export const sizeGuideData = {
  tops: [
    { size: 'XS', chestCm: 98, shoulderCm: 44, lengthCm: 67 },
    { size: 'S', chestCm: 104, shoulderCm: 46, lengthCm: 69 },
    { size: 'M', chestCm: 110, shoulderCm: 48, lengthCm: 71 },
    { size: 'L', chestCm: 116, shoulderCm: 50, lengthCm: 73 },
    { size: 'XL', chestCm: 122, shoulderCm: 52, lengthCm: 75 },
    { size: 'XXL', chestCm: 128, shoulderCm: 54, lengthCm: 77 },
  ],
  trousers: [
    { size: 'XS', waistCm: 72, hipCm: 96, inseamCm: 78 },
    { size: 'S', waistCm: 77, hipCm: 101, inseamCm: 79 },
    { size: 'M', waistCm: 82, hipCm: 106, inseamCm: 80 },
    { size: 'L', waistCm: 87, hipCm: 111, inseamCm: 81 },
    { size: 'XL', waistCm: 92, hipCm: 116, inseamCm: 82 },
  ],
}

export type InfoTopic = 'shipping' | 'returns' | 'privacy' | 'contact'

export const infoPages: Record<
  InfoTopic,
  { eyebrow: string; title: string; lead: string; sections: { heading: string; body: string }[] }
> = {
  shipping: {
    eyebrow: 'Client Care / 01',
    title: 'Shipping & dispatch.',
    lead: 'Every CALIBRATE garment is inspected by hand, steamed, and packed in breathable archival cotton bags.',
    sections: [
      {
        heading: 'Rates & complimentary threshold',
        body: 'Orders of ₹15,000 or more qualify for complimentary express courier delivery across India. Orders below ₹15,000 carry a flat ₹490 insured shipping fee.',
      },
      {
        heading: 'Dispatch & transit times',
        body: 'In-stock pieces dispatch within 24 business hours from our Bengaluru atelier. Metro deliveries arrive in 2–3 business days; rest of India in 3–5 business days.',
      },
      {
        heading: 'Order tracking',
        body: 'You will receive an email and SMS tracking link as soon as your parcel leaves the studio.',
      },
    ],
  },
  returns: {
    eyebrow: 'Client Care / 02',
    title: 'Returns & exchanges.',
    lead: 'Fit matters. If a silhouette or size is not quite right, we offer straightforward returns and complimentary size exchanges.',
    sections: [
      {
        heading: '14-day return window',
        body: 'Unworn, unwashed garments with original woven tags and garment bag intact may be returned or exchanged within 14 days of delivery.',
      },
      {
        heading: 'Complimentary size exchanges',
        body: 'Need the next size up or down? We arrange doorstep pickup and dispatch your replacement size at no extra shipping cost.',
      },
      {
        heading: 'Refund timeline',
        body: 'Refunds are processed to your original payment method within 3–5 business days after atelier inspection.',
      },
    ],
  },
  privacy: {
    eyebrow: 'Client Care / 03',
    title: 'Privacy policy.',
    lead: 'We collect only the details required to fulfill your order and provide requested private dispatch updates.',
    sections: [
      {
        heading: 'Data collected',
        body: 'Contact details, shipping addresses, and order preferences are stored solely for fulfillment, sizing assistance, and customer support.',
      },
      {
        heading: 'Local browser storage',
        body: 'Your shopping bag and theme preference are saved locally in your browser so your selections stay intact across visits.',
      },
      {
        heading: 'Your rights',
        body: 'You may unsubscribe from Private Dispatch emails at any time or request deletion of your client record by writing to atelier@calibrateclothing.com.',
      },
    ],
  },
  contact: {
    eyebrow: 'Client Care / 04',
    title: 'Contact the atelier.',
    lead: 'Questions about garment measurements, fabric care, or an active order? Our pattern & client care team replies within one business day.',
    sections: [
      {
        heading: 'Atelier & Fitting Studio',
        body: 'CALIBRATE Atelier · 12th Main, Indiranagar, Bengaluru 560038 · Open Tuesday–Sunday, 11:00–19:30 IST.',
      },
      {
        heading: 'Direct channels',
        body: 'Client care: atelier@calibrateclothing.com · Sizing & private appointments: +91 80 4120 8890.',
      },
    ],
  },
}

export const money = (value: number) => `₹${value.toLocaleString('en-IN')}`

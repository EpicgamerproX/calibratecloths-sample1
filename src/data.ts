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
}

export const products: Product[] = [
  {
    id: 'monolith-coat', slug: 'monolith-double-breasted-coat', name: 'Monolith Double-Breasted Coat', category: 'Outerwear', price: 38900,
    description: 'A severe, considered silhouette with a softened shoulder and architectural volume.', material: '480 GSM Italian wool blend', fit: 'Relaxed structured fit', care: 'Dry clean only', stock: 38,
    sizes: ['XS', 'S', 'M', 'L', 'XL'], availableSizes: ['S', 'M', 'L', 'XL'], featured: true, tone: 'tone-stone', accent: 'gold',
  },
  {
    id: 'axis-shirt', slug: 'axis-overshirt', name: 'Axis Overshirt', category: 'Shirting', price: 14900,
    description: 'A precise everyday layer cut from dense cotton with a concealed placket.', material: '360 GSM brushed cotton', fit: 'Boxy regular fit', care: 'Cold wash, line dry', stock: 72,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], availableSizes: ['S', 'M', 'L', 'XL', 'XXL'], tone: 'tone-graphite', accent: 'silver',
  },
  {
    id: 'vector-trouser', slug: 'vector-pleated-trouser', name: 'Vector Pleated Trouser', category: 'Trousers', price: 18500,
    description: 'A high-waisted trouser defined by a deep front pleat and a clean architectural break.', material: 'Technical wool twill', fit: 'High-rise, wide leg', care: 'Dry clean only', stock: 24,
    sizes: ['XS', 'S', 'M', 'L', 'XL'], availableSizes: ['XS', 'S', 'M', 'L'], tone: 'tone-ink', accent: 'gold',
  },
  {
    id: 'calibrated-tee', slug: 'calibrated-heavyweight-tee', name: 'Calibrated Heavyweight Tee', category: 'Essentials', price: 6900,
    description: 'The essential base layer. Dense, dry, and intentionally oversized.', material: '280 GSM organic cotton', fit: 'Oversized fit', care: 'Machine wash cold', stock: 150,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], availableSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], tone: 'tone-bone', accent: 'silver',
  },
]

export const pillars = [
  { number: '01', title: 'The Cutting Table', detail: 'Proportion is the first material. Every line is drafted, tested, and reduced until only the necessary remains.', meta: 'PATTERN / 0.5 MM TOLERANCE', tone: 'tone-cut' },
  { number: '02', title: 'The Textile', detail: 'Dense, tactile cloths chosen for how they hold a form, age with intention, and move through a city.', meta: 'TEXTILE / 480 GSM', tone: 'tone-textile' },
  { number: '03', title: 'The Hardware', detail: 'Solid brass and considered closures act as quiet punctuation across each numbered piece.', meta: 'HARDWARE / SOLID BRASS', tone: 'tone-hardware' },
  { number: '04', title: 'The Finish', detail: 'The final millimeter is where a garment becomes a CALIBRATE garment.', meta: 'FINISH / HAND INSPECTED', tone: 'tone-finish' },
]

export const lookbook = [
  { label: 'LOOK 01', title: 'Monolith / 01', tone: 'tone-stone tall' },
  { label: 'LOOK 02', title: 'Axis / 02', tone: 'tone-graphite wide' },
  { label: 'LOOK 03', title: 'Vector / 03', tone: 'tone-ink' },
  { label: 'LOOK 04', title: 'The Measure / 04', tone: 'tone-bone tall' },
  { label: 'LOOK 05', title: 'Afterlight / 05', tone: 'tone-cut wide' },
]

export const money = (value: number) => `₹${value.toLocaleString('en-IN')}`

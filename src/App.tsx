import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Menu,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Ruler,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import {
  CAPSULE_LAUNCH_DATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  calculateShipping,
  infoPages,
  isLightTone,
  lookbook,
  money,
  pillars,
  products,
  type InfoTopic,
  type Product,
} from './data'
import { GarmentVisual } from './components/GarmentVisual'
import { CampaignModal, SearchModal, SizeGuideModal, useDialogBehavior } from './components/Modals'

type CartItem = { product: Product; size: string; quantity: number }

type CartContextValue = {
  items: CartItem[]
  totalCount: number
  subtotal: number
  shipping: number
  total: number
  add: (product: Product, size: string, options?: { openDrawer?: boolean }) => { ok: boolean; reason?: string }
  change: (id: string, size: string, quantity: number) => void
  remove: (id: string, size: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const useCart = () => useContext(CartContext)!

function loadInitialCart(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem('calibrate-cart') || '[]')
    if (!Array.isArray(raw)) return []
    const validated: CartItem[] = []
    for (const entry of raw) {
      if (!entry || typeof entry !== 'object') continue
      const productId = entry?.product?.id
      const size = typeof entry?.size === 'string' ? entry.size : ''
      const qty = Number(entry?.quantity)
      const matched = products.find(p => p.id === productId)
      if (!matched || !matched.availableSizes.includes(size) || !Number.isFinite(qty) || qty < 1) {
        continue
      }
      validated.push({
        product: matched,
        size,
        quantity: Math.min(Math.floor(qty), matched.stock),
      })
    }
    return validated
  } catch {
    return []
  }
}

function loadInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem('calibrate-theme')
    return saved === 'dark' || saved === 'light' ? saved : 'light'
  } catch {
    return 'light'
  }
}

function App() {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart)
  const [bagOpen, setBagOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(loadInitialTheme)

  useEffect(() => {
    try {
      localStorage.setItem('calibrate-cart', JSON.stringify(items))
    } catch {
      // Ignore storage quota errors
    }
  }, [items])

  useEffect(() => {
    try {
      localStorage.setItem('calibrate-theme', theme)
    } catch {
      // Ignore storage quota errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#080808' : '#fbfaf7')
    }
  }, [theme])

  const add = useCallback(
    (product: Product, size: string, options: { openDrawer?: boolean } = { openDrawer: true }) => {
      if (!product.availableSizes.includes(size) || product.stock < 1) {
        return { ok: false, reason: 'Selected size is currently unavailable.' }
      }
      const existing = items.find(item => item.product.id === product.id && item.size === size)
      if (existing && existing.quantity >= product.stock) {
        if (options.openDrawer !== false) setBagOpen(true)
        return { ok: false, reason: `Maximum available stock (${product.stock}) reached in your bag.` }
      }
      setItems(current => {
        const found = current.find(item => item.product.id === product.id && item.size === size)
        if (found) {
          return current.map(item =>
            item === found ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item,
          )
        }
        return [...current, { product, size, quantity: 1 }]
      })
      if (options.openDrawer !== false) setBagOpen(true)
      return { ok: true }
    },
    [items],
  )

  const change = useCallback((id: string, size: string, quantity: number) => {
    setItems(current => {
      if (quantity < 1) {
        return current.filter(item => !(item.product.id === id && item.size === size))
      }
      return current.map(item => {
        if (item.product.id === id && item.size === size) {
          return { ...item, quantity: Math.min(quantity, item.product.stock) }
        }
        return item
      })
    })
  }, [])

  const remove = useCallback((id: string, size: string) => {
    setItems(current => current.filter(item => !(item.product.id === id && item.size === size)))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [items])
  const shipping = useMemo(() => calculateShipping(subtotal), [subtotal])
  const total = subtotal + shipping

  return (
    <CartContext.Provider value={{ items, totalCount, subtotal, shipping, total, add, change, remove, clearCart }}>
      <div className="app-shell" data-theme={theme}>
        <ScrollManager />
        <Header
          theme={theme}
          onToggleTheme={() => setTheme(current => (current === 'dark' ? 'light' : 'dark'))}
          onBag={() => setBagOpen(true)}
          onSearch={() => setSearchOpen(true)}
        />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/craft" element={<CraftPage />} />
            <Route path="/lookbook" element={<LookbookPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/info/:topic" element={<InfoPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
        <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    </CartContext.Provider>
  )
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1)
      const timer = setTimeout(() => {
        const element = document.getElementById(targetId)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 40)
      return () => clearTimeout(timer)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function Header({
  onBag,
  onSearch,
  theme,
  onToggleTheme,
}: {
  onBag: () => void
  onSearch: () => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}) {
  const [menu, setMenu] = useState(false)
  const { totalCount } = useCart()
  useDialogBehavior(menu, () => setMenu(false))

  return (
    <>
      <header className="site-header">
        <Link className="wordmark" to="/">
          CALIBRATE
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <NavLink to="/collection">Shop</NavLink>
          <NavLink to="/craft">Our story</NavLink>
          <NavLink to="/lookbook">Lookbook</NavLink>
          <Link to="/#about">About</Link>
        </nav>
        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <button className="search-trigger" onClick={onSearch} aria-label="Open search">
            <Search size={16} />
            <span>Search</span>
          </button>
          <button onClick={onBag} aria-label={`Open bag with ${totalCount} items`}>
            <ShoppingBag size={16} />
            <span>Bag ({totalCount})</span>
          </button>
          <button className="mobile-menu-button" onClick={() => setMenu(true)} aria-label="Open menu">
            <Menu size={18} />
          </button>
        </div>
      </header>

      {menu && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button className="close-button" onClick={() => setMenu(false)} aria-label="Close menu">
            <X />
          </button>
          <span className="eyebrow">CALIBRATE / MENU</span>
          <div className="mobile-utility-row">
            <button
              className="mobile-theme-toggle"
              onClick={() => {
                setMenu(false)
                onSearch()
              }}
            >
              <Search size={16} /> Search garments
            </button>
            <button className="mobile-theme-toggle" onClick={onToggleTheme}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} {theme === 'dark' ? 'Light' : 'Dark'} mode
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            <Link onClick={() => setMenu(false)} to="/collection">
              Shop <ArrowRight />
            </Link>
            <Link onClick={() => setMenu(false)} to="/craft">
              Our story <ArrowRight />
            </Link>
            <Link onClick={() => setMenu(false)} to="/lookbook">
              Lookbook <ArrowRight />
            </Link>
            <Link onClick={() => setMenu(false)} to="/#about">
              About <ArrowRight />
            </Link>
            <Link onClick={() => setMenu(false)} to="/info/contact">
              Contact <ArrowRight />
            </Link>
          </nav>
          <p className="menu-note">Good clothes, thoughtfully made.</p>
        </div>
      )}
    </>
  )
}

function Home() {
  const [pillar, setPillar] = useState(0)
  const [heroIndex, setHeroIndex] = useState(0)
  const [campaignOpen, setCampaignOpen] = useState(false)
  const activeHeroProduct = products[heroIndex]

  const cycleHero = (delta: number) => {
    setHeroIndex(current => (current + delta + products.length) % products.length)
  }

  return (
    <>
      <section className="hero surface-dark">
        <div className={`hero-art ${activeHeroProduct.tone}`}>
          <span className="art-caption">
            FORM / 00{heroIndex + 1} · {activeHeroProduct.color.toUpperCase()}
          </span>
          <div className="hero-garment-backdrop">
            <GarmentVisual silhouette={activeHeroProduct.silhouette} />
          </div>
        </div>
        <div className="hero-copy">
          <span className="eyebrow">Collection 01 · AW26</span>
          <h1>Calibrate</h1>
          <p className="hero-subtitle">Style meets purpose.</p>
          <p className="hero-description">
            Architectural tailoring engineered to the millimeter. Complimentary express shipping on orders over{' '}
            {money(FREE_SHIPPING_THRESHOLD)}.
          </p>
          <div className="button-row">
            <Link className="button button-hero-primary" to="/collection">
              Explore collection <ArrowRight size={15} />
            </Link>
            <button className="text-button hero-secondary-btn" onClick={() => setCampaignOpen(true)}>
              Watch campaign <span>↗</span>
            </button>
          </div>
        </div>
        <div className="hero-controls">
          <Link to={`/product/${activeHeroProduct.slug}`} className="hero-featured-link">
            <span>Featured</span>
            <strong>{activeHeroProduct.name}</strong>
            <small>{money(activeHeroProduct.price)}</small>
          </Link>
          <div className="hero-index">
            <button onClick={() => cycleHero(-1)} aria-label="Previous featured piece">
              <ChevronLeft size={14} />
            </button>
            <span>
              0{heroIndex + 1} <em>/</em> 0{products.length}
            </span>
            <button onClick={() => cycleHero(1)} aria-label="Next featured piece">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </section>

      <section className="manifesto section" id="about">
        <SectionIntro
          number="02 / The Manifesto"
          title={
            <>
              Precision tailored.
              <br />
              <i>Purpose built.</i>
            </>
          }
          text="CALIBRATE makes considered clothing for the spaces between movement and stillness. Each piece is measured, numbered, and made to remain."
        />
        <div className="stats-grid">
          <Stat value="480 GSM" label="Heavyweight textiles" />
          <Stat value="0.5 MM" label="Seam tolerance" />
          <Stat value="14 Days" label="Free size exchanges" />
          <Stat value="Solid brass" label="Signature hardware" />
        </div>
      </section>

      <section className="section collection-preview">
        <SectionIntro
          number="03 / The Monolith"
          title="The first collection."
          text="Four foundational forms. Designed as a system, worn as a signature."
          link="View collection"
          href="/collection"
        />
        <div className="product-grid preview-four-grid">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="craft-band section">
        <div className="craft-text">
          <SectionIntro
            number="04 / World of Calibrate"
            title={
              <>
                The work is
                <br />
                <i>the world.</i>
              </>
            }
            text="Four pillars that hold the collection together: cut, textile, hardware, finish."
            link="Enter the atelier"
            href="/craft"
          />
        </div>
        <div className={`craft-visual surface-dark ${pillars[pillar].tone}`}>
          <span className="craft-meta-tag">{pillars[pillar].meta}</span>
          <span>{pillars[pillar].number}</span>
          <strong>{pillars[pillar].title}</strong>
          <p>{pillars[pillar].detail}</p>
        </div>
        <div className="pillar-tabs">
          {pillars.map((item, index) => (
            <button className={index === pillar ? 'active' : ''} key={item.number} onClick={() => setPillar(index)}>
              <span>{item.number}</span>
              {item.title}
            </button>
          ))}
        </div>
      </section>

      <Countdown />
      <Dispatch />
      <CampaignModal open={campaignOpen} onClose={() => setCampaignOpen(false)} />
    </>
  )
}

function SectionIntro({
  number,
  title,
  text,
  link,
  href,
}: {
  number: string
  title: React.ReactNode
  text?: string
  link?: string
  href?: string
}) {
  return (
    <div className="section-intro">
      <span className="eyebrow">{number}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {link && href && (
        <Link className="text-link" to={href}>
          {link} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function Collection() {
  const [filter, setFilter] = useState('All')
  const [sizeFilter, setSizeFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured')

  const categories = ['All', ...Array.from(new Set(products.map(product => product.category)))]
  const allSizes = ['All', 'XS', 'S', 'M', 'L', 'XL', 'XXL']

  const filtered = useMemo(() => {
    const list = products.filter(product => {
      const catMatch = filter === 'All' || product.category === filter
      const sizeMatch = sizeFilter === 'All' || product.availableSizes.includes(sizeFilter)
      return catMatch && sizeMatch
    })
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    return list
  }, [filter, sizeFilter, sortBy])

  return (
    <div className="page">
      <PageHeading
        eyebrow="Collection 01 / AW26"
        title="The collection."
        text="A measured wardrobe for a changing architecture. Filter by silhouette or available size."
      />
      <div className="filter-bar">
        <div className="filter-categories" role="tablist" aria-label="Filter by category">
          {categories.map(category => (
            <button
              role="tab"
              aria-selected={filter === category}
              className={filter === category ? 'active' : ''}
              onClick={() => setFilter(category)}
              key={category}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="filter-controls">
          <label className="select-field">
            <span>Size</span>
            <select value={sizeFilter} onChange={event => setSizeFilter(event.target.value)} aria-label="Filter by size">
              {allSizes.map(sz => (
                <option key={sz} value={sz}>
                  {sz === 'All' ? 'All sizes' : sz}
                </option>
              ))}
            </select>
          </label>
          <label className="select-field">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={event => setSortBy(event.target.value as 'featured' | 'price-asc' | 'price-desc')}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
          <span className="piece-count">
            {filtered.length} / {products.length} pieces
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-filter">
          <p>No garments currently match those filters.</p>
          <button
            className="button button-outline"
            onClick={() => {
              setFilter('All')
              setSizeFilter('All')
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="product-grid collection-grid">
          {filtered.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}

function PageHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  )
}

function ProductCard({ product }: { product: Product }) {
  const lightSurface = isLightTone(product.tone)
  return (
    <article className="product-card">
      <Link
        to={`/product/${product.slug}`}
        className={`product-art ${product.tone} ${lightSurface ? 'surface-light' : 'surface-dark'}`}
      >
        <span className="art-caption">CAL / {product.id.slice(0, 3).toUpperCase()}</span>
        <GarmentVisual silhouette={product.silhouette} lightSurface={lightSurface} />
        <span className="quick-view">
          View piece <ArrowRight size={14} />
        </span>
      </Link>
      <div className="product-meta">
        <div>
          <span className="eyebrow">{product.category}</span>
          <Link to={`/product/${product.slug}`}>
            <h3>{product.name}</h3>
          </Link>
        </div>
        <strong>{money(product.price)}</strong>
      </div>
      <div className="product-card-sub">
        <span className="color-chip">
          <i style={{ background: product.colorHex }} />
          {product.color}
        </span>
        <span className="stock">
          {product.stock <= 25 ? `Low stock — ${product.stock} left` : `Sizes ${product.availableSizes[0]}–${product.availableSizes[product.availableSizes.length - 1]}`}
        </span>
      </div>
    </article>
  )
}

function ProductPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const product = products.find(item => item.slug === slug)
  const [size, setSize] = useState(product?.availableSizes[0] || '')
  const [zoom, setZoom] = useState(false)
  const [viewMode, setViewMode] = useState<'front' | 'detail'>('front')
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const { add } = useCart()

  useEffect(() => {
    if (product) {
      setSize(product.availableSizes[0] || '')
      setZoom(false)
      setViewMode('front')
      setFeedback(null)
    }
  }, [product])

  if (!product) {
    return (
      <div className="page empty-checkout">
        <Clock3 size={28} />
        <h1>Piece not found.</h1>
        <p className="lead">The garment you are looking for may have moved or sold through.</p>
        <Link className="button button-light" to="/collection">
          Return to collection <ArrowRight size={15} />
        </Link>
      </div>
    )
  }

  const lightSurface = isLightTone(product.tone)
  const related = products.filter(item => item.id !== product.id).slice(0, 3)

  const handleAddToBag = () => {
    const result = add(product, size, { openDrawer: true })
    if (!result.ok && result.reason) {
      setFeedback(result.reason)
    } else {
      setFeedback(null)
    }
  }

  const handleBuyNow = () => {
    const result = add(product, size, { openDrawer: false })
    if (!result.ok && result.reason) {
      setFeedback(result.reason)
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="page product-page">
      <div className="breadcrumb">
        <Link to="/collection">Collection</Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <div className="product-detail">
        <div className="product-gallery-col">
          <div
            className={`product-gallery ${product.tone} ${lightSurface ? 'surface-light' : 'surface-dark'} ${zoom ? 'zoomed' : ''}`}
            onClick={() => setZoom(current => !current)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setZoom(current => !current)
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={zoom ? 'Zoom out garment view' : 'Zoom in garment view'}
          >
            <span className="art-caption">
              CAL / {product.id.toUpperCase()} · {viewMode === 'front' ? 'SILHOUETTE' : 'CONSTRUCTION'}
            </span>
            <div className="gallery-visual-wrap">
              <GarmentVisual silhouette={product.silhouette} mode={viewMode} lightSurface={lightSurface} />
            </div>
            <span className="zoom-icon" aria-hidden="true">
              {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            </span>
          </div>

          <div className="gallery-view-tabs" role="group" aria-label="Garment views">
            <button className={viewMode === 'front' ? 'active' : ''} onClick={() => setViewMode('front')}>
              Silhouette view
            </button>
            <button className={viewMode === 'detail' ? 'active' : ''} onClick={() => setViewMode('detail')}>
              Construction detail
            </button>
          </div>
        </div>

        <div className="product-info">
          <span className="eyebrow">{product.category} / Collection 01</span>
          <h1>{product.name}</h1>
          <div className="price-row">
            <strong className="price">{money(product.price)}</strong>
            <span className="tax-note">Inclusive of all taxes</span>
          </div>
          <p className="lead">{product.description}</p>

          <div className="color-spec-row">
            <span className="color-chip">
              <i style={{ background: product.colorHex }} />
              Colour: <strong>{product.color}</strong>
            </span>
            <span className="stock-pill">
              {product.stock <= 25 ? `Limited — ${product.stock} remaining` : `${product.stock} in stock`}
            </span>
          </div>

          <div className="detail-block">
            <div className="size-header-row">
              <span className="eyebrow">Select size — {size}</span>
              <button className="size-guide" onClick={() => setSizeGuideOpen(true)}>
                <Ruler size={14} /> Size guide
              </button>
            </div>
            <div className="sizes">
              {product.sizes.map(item => {
                const available = product.availableSizes.includes(item)
                return (
                  <button
                    disabled={!available}
                    className={size === item ? 'selected' : ''}
                    onClick={() => {
                      setSize(item)
                      setFeedback(null)
                    }}
                    key={item}
                    title={available ? `Size ${item}` : `Size ${item} sold out`}
                  >
                    {item}
                  </button>
                )
              })}
            </div>
            <p className="model-note">{product.modelNote}</p>
          </div>

          {feedback && <p className="inline-alert">{feedback}</p>}

          <button className="button button-light full-button" onClick={handleAddToBag}>
            Add to bag <ShoppingBag size={15} />
          </button>
          <button className="button button-outline full-button" onClick={handleBuyNow}>
            Buy now <ArrowRight size={15} />
          </button>

          <div className="trust-list">
            <div>
              <Truck size={15} />
              <span>{product.deliveryEstimate}</span>
            </div>
            <div>
              <RotateCcw size={15} />
              <span>Complimentary size exchanges & 14-day returns</span>
            </div>
            <div>
              <ShieldCheck size={15} />
              <span>
                {product.price >= FREE_SHIPPING_THRESHOLD
                  ? 'Qualifies for complimentary express shipping'
                  : `Complimentary express shipping on orders over ${money(FREE_SHIPPING_THRESHOLD)}`}
              </span>
            </div>
          </div>

          <div className="accordions">
            <Accordion title="Material & construction" defaultOpen>
              <p>{product.material}</p>
              <ul className="spec-list">
                {product.highlights.map(point => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </Accordion>
            <Accordion title="Fit & sizing">
              <p>
                {product.fit}. {product.modelNote}
              </p>
            </Accordion>
            <Accordion title="Care instructions">
              <p>{product.care}</p>
            </Accordion>
            <Accordion title="Shipping & returns">
              <p>
                Complimentary express delivery on orders of {money(FREE_SHIPPING_THRESHOLD)} or more (otherwise{' '}
                {money(STANDARD_SHIPPING_FEE)}). Unworn garments with tags intact may be returned or exchanged within 14
                days of receipt.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      <section className="related-section">
        <div className="related-head">
          <span className="eyebrow">System Dressing</span>
          <h2>Complete the look</h2>
        </div>
        <div className="product-grid">
          {related.map(item => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        initialCategory={product.category}
      />
    </div>
  )
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="accordion">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {title}
        <ChevronDown className={open ? 'rotate' : ''} size={16} />
      </button>
      {open && <div className="accordion-body">{children}</div>}
    </div>
  )
}

function CraftPage() {
  const [active, setActive] = useState(0)
  const item = pillars[active]
  return (
    <div className="page">
      <PageHeading
        eyebrow="World of Calibrate / 04"
        title="The work is the world."
        text="A garment is a sequence of decisions. These are the four that matter."
      />
      <div className="craft-page-grid">
        <div className="pillar-list">
          {pillars.map((pillar, index) => (
            <button className={index === active ? 'active' : ''} onClick={() => setActive(index)} key={pillar.number}>
              <span>{pillar.number}</span>
              <strong>{pillar.title}</strong>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
        <div className={`pillar-feature surface-dark ${item.tone}`}>
          <span className="eyebrow">{item.meta}</span>
          <h2>{item.title}</h2>
          <p>{item.detail}</p>
          <Link className="button button-hero-primary craft-cta" to="/collection">
            Explore the garments <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  )
}

function LookbookPage() {
  const [selected, setSelected] = useState<number | null>(null)
  useDialogBehavior(selected !== null, () => setSelected(null))

  const stepLook = (delta: number) => {
    setSelected(current => (current === null ? 0 : (current + delta + lookbook.length) % lookbook.length))
  }

  const activeLook = selected !== null ? lookbook[selected] : null
  const activeLight = activeLook ? isLightTone(activeLook.tone) : false

  return (
    <div className="page">
      <PageHeading
        eyebrow="Archive / Lookbook 01"
        title="The measure."
        text="A visual study in volume, surface, and shadow. Select any look to inspect the featured garment."
      />
      <div className="lookbook-grid">
        {lookbook.map((look, index) => {
          const light = isLightTone(look.tone)
          return (
            <button
              className={`look ${look.tone} ${light ? 'surface-light' : 'surface-dark'}`}
              key={look.label}
              onClick={() => setSelected(index)}
            >
              <span>{look.label}</span>
              <div className="look-visual">
                <GarmentVisual silhouette={look.silhouette} lightSurface={light} compact />
              </div>
              <strong>{look.title}</strong>
            </button>
          )
        })}
      </div>

      {activeLook && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={activeLook.title} onClick={() => setSelected(null)}>
          <button className="close-button" onClick={() => setSelected(null)} aria-label="Close lookbook">
            <X />
          </button>
          <div
            onClick={event => event.stopPropagation()}
            className={`lightbox-art ${activeLook.tone} ${activeLight ? 'surface-light' : 'surface-dark'}`}
          >
            <div className="lightbox-visual">
              <GarmentVisual silhouette={activeLook.silhouette} mode="detail" lightSurface={activeLight} />
            </div>
            <div className="lightbox-copy">
              <span className="eyebrow">{activeLook.label}</span>
              <h2>{activeLook.title}</h2>
              <p>{activeLook.caption}</p>
              <div className="lightbox-actions">
                <Link className="button button-light" to={`/product/${activeLook.productSlug}`}>
                  Shop this piece <ArrowRight size={15} />
                </Link>
                <div className="lightbox-nav">
                  <button onClick={() => stepLook(-1)} aria-label="Previous look">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => stepLook(1)} aria-label="Next look">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Countdown() {
  const targetMs = useMemo(() => new Date(CAPSULE_LAUNCH_DATE).getTime(), [])
  const [left, setLeft] = useState(() => Math.max(0, targetMs - Date.now()))

  useEffect(() => {
    const timer = setInterval(() => {
      setLeft(Math.max(0, targetMs - Date.now()))
    }, 1000)
    return () => clearInterval(timer)
  }, [targetMs])

  const parts = [
    Math.floor(left / 86400000),
    Math.floor(left / 3600000) % 24,
    Math.floor(left / 60000) % 60,
    Math.floor(left / 1000) % 60,
  ]

  return (
    <section className="countdown section">
      <div>
        <span className="eyebrow">Next capsule · Dec 20</span>
        <h2>{left === 0 ? 'Calibration / 02 Live' : 'Calibration / 02'}</h2>
      </div>
      <div className="timer">
        {parts.map((part, index) => (
          <div key={index}>
            <strong>{String(part).padStart(2, '0')}</strong>
            <span>{['Days', 'Hours', 'Minutes', 'Seconds'][index]}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function Dispatch() {
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem('calibrate-dispatch-email') || ''
    } catch {
      return ''
    }
  })
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>(() => {
    try {
      return localStorage.getItem('calibrate-dispatch-email') ? 'success' : 'idle'
    } catch {
      return 'idle'
    }
  })

  useEffect(() => {
    if (state !== 'loading') return
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('calibrate-dispatch-email', email.trim())
      } catch {
        // Ignore storage errors
      }
      setState('success')
    }, 500)
    return () => clearTimeout(timer)
  }, [state, email])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error')
      return
    }
    setState('loading')
  }

  return (
    <section className="dispatch section">
      <div>
        <span className="eyebrow">07 / Private dispatch</span>
        <h2>Be first to know.</h2>
        <p>Early access to numbered releases, campaign films, and private atelier events.</p>
      </div>
      <form onSubmit={submit} noValidate>
        {state === 'success' ? (
          <div className="success-message">
            <Check size={16} />
            <span>You're on the list ({email}).</span>
          </div>
        ) : (
          <>
            <label className="sr-only" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={event => {
                setEmail(event.target.value)
                if (state !== 'idle') setState('idle')
              }}
              placeholder="Enter your email"
            />
            <button className="button button-light" disabled={state === 'loading'}>
              {state === 'loading' ? 'Joining...' : 'Join dispatch'} <ArrowRight size={15} />
            </button>
            {state === 'error' && <small className="error-message">Please enter a valid email address.</small>}
          </>
        )}
      </form>
    </section>
  )
}

function BagDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, totalCount, subtotal, shipping, total, change, remove } = useCart()
  useDialogBehavior(open, onClose)

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const shippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100))

  return (
    <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={onClose}>
      <aside
        className="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        onClick={event => event.stopPropagation()}
      >
        <div className="drawer-head">
          <div>
            <span className="eyebrow">Your bag</span>
            <h2>{totalCount ? `${totalCount} piece${totalCount > 1 ? 's' : ''}` : 'Empty'}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close bag">
            <X />
          </button>
        </div>

        {items.length > 0 && (
          <div className="shipping-meter">
            <p>
              {remainingForFreeShipping === 0
                ? 'Complimentary express shipping unlocked.'
                : `Add ${money(remainingForFreeShipping)} more for complimentary express shipping.`}
            </p>
            <div className="shipping-bar">
              <span style={{ width: `${shippingProgress}%` }} />
            </div>
          </div>
        )}

        {items.length ? (
          <>
            <div className="bag-items">
              {items.map(item => {
                const light = isLightTone(item.product.tone)
                return (
                  <div className="bag-item" key={`${item.product.id}-${item.size}`}>
                    <Link
                      to={`/product/${item.product.slug}`}
                      onClick={onClose}
                      className={`bag-art ${item.product.tone} ${light ? 'surface-light' : 'surface-dark'}`}
                      aria-label={item.product.name}
                    >
                      <GarmentVisual silhouette={item.product.silhouette} lightSurface={light} compact />
                    </Link>
                    <div className="bag-item-info">
                      <Link to={`/product/${item.product.slug}`} onClick={onClose}>
                        <strong>{item.product.name}</strong>
                      </Link>
                      <span>
                        Size {item.size} · {item.product.color}
                      </span>
                      <div className="quantity">
                        <button
                          onClick={() => change(item.product.id, item.size, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          disabled={item.quantity >= item.product.stock}
                          onClick={() => change(item.product.id, item.size, item.quantity + 1)}
                          aria-label="Increase quantity"
                          title={item.quantity >= item.product.stock ? 'Maximum stock reached' : 'Increase quantity'}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    <div>
                      <strong>{money(item.product.price * item.quantity)}</strong>
                      <button className="remove-button" onClick={() => remove(item.product.id, item.size)}>
                        Remove
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="bag-summary">
              <div>
                <span>Subtotal</span>
                <strong>{money(subtotal)}</strong>
              </div>
              <div>
                <span>Express shipping</span>
                <span>{shipping === 0 ? 'Complimentary' : money(shipping)}</span>
              </div>
              <div className="total">
                <span>Estimated total</span>
                <strong>{money(total)}</strong>
              </div>
              <Link onClick={onClose} className="button button-light full-button" to="/checkout">
                Proceed to checkout <ArrowRight size={15} />
              </Link>
              <button className="text-button centered" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          </>
        ) : (
          <div className="empty-bag">
            <ShoppingBag size={28} />
            <p>Your bag is currently empty.</p>
            <Link className="button button-outline" onClick={onClose} to="/collection">
              Explore collection
            </Link>
          </div>
        )}
      </aside>
    </div>
  )
}

type CheckoutFormState = {
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  postalCode: string
  country: string
  paymentMethod: 'card' | 'upi' | 'cod'
  cardNumber: string
  cardExpiry: string
  cardCvc: string
  upiId: string
}

type OrderReceipt = {
  orderNumber: string
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
  customer: CheckoutFormState
}

function Checkout() {
  const { items, subtotal, shipping, total, clearCart } = useCart()
  const [step, setStep] = useState(0)
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null)
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormState, string>>>({})
  const [form, setForm] = useState<CheckoutFormState>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    paymentMethod: 'card',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    upiId: '',
  })

  const steps = ['Contact', 'Delivery', 'Payment', 'Review']

  const updateField = <K extends keyof CheckoutFormState>(key: K, value: CheckoutFormState[K]) => {
    setForm(current => ({ ...current, [key]: value }))
    setErrors(current => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const validateStep = (targetStep: number) => {
    const nextErrors: Partial<Record<keyof CheckoutFormState, string>> = {}
    if (targetStep === 0) {
      if (form.fullName.trim().length < 2) nextErrors.fullName = 'Enter your full name.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.'
      if (form.phone.replace(/\D/g, '').length < 8) nextErrors.phone = 'Enter a valid phone number.'
    } else if (targetStep === 1) {
      if (form.address.trim().length < 5) nextErrors.address = 'Enter your street address.'
      if (form.city.trim().length < 2) nextErrors.city = 'Enter your city.'
      if (form.state.trim().length < 2) nextErrors.state = 'Enter your state or region.'
      if (form.postalCode.trim().length < 4) nextErrors.postalCode = 'Enter a valid postal code.'
      if (form.country.trim().length < 2) nextErrors.country = 'Enter your country.'
    } else if (targetStep === 2) {
      if (form.paymentMethod === 'card') {
        const digits = form.cardNumber.replace(/\s+/g, '')
        if (!/^\d{12,19}$/.test(digits)) nextErrors.cardNumber = 'Enter a 12–19 digit card number.'
        if (!/^\d{2}\s*\/\s*\d{2}$/.test(form.cardExpiry.trim())) nextErrors.cardExpiry = 'Use MM/YY format.'
        if (!/^\d{3,4}$/.test(form.cardCvc.trim())) nextErrors.cardCvc = 'Enter 3 or 4 digit CVC.'
      } else if (form.paymentMethod === 'upi') {
        if (!/^[\w.-]+@[\w.-]+$/.test(form.upiId.trim())) nextErrors.upiId = 'Enter a valid UPI ID (e.g. name@bank).'
      }
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleStepSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!validateStep(step)) return
    if (step < 3) {
      setStep(step + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const orderNumber = `CAL-${Math.floor(100000 + Math.random() * 900000)}`
    setReceipt({
      orderNumber,
      items: [...items],
      subtotal,
      shipping,
      total,
      customer: { ...form },
    })
    clearCart()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!items.length && !receipt) {
    return (
      <div className="page empty-checkout">
        <Clock3 size={28} />
        <h1>Your bag is empty.</h1>
        <p className="lead">Add a piece from the AW26 collection before proceeding to checkout.</p>
        <Link className="button button-light" to="/collection">
          Return to collection <ArrowRight size={15} />
        </Link>
      </div>
    )
  }

  if (receipt) {
    return (
      <div className="page checkout-page">
        <PageHeading
          eyebrow={`Order Confirmed · ${receipt.orderNumber}`}
          title="Thank you for your order."
          text={`A confirmation summary for ${receipt.customer.email} has been prepared below. Estimated delivery: 2–4 business days.`}
        />
        <div className="receipt-card">
          <div className="receipt-grid">
            <div>
              <span className="eyebrow">Shipping to</span>
              <p>
                <strong>{receipt.customer.fullName}</strong>
                <br />
                {receipt.customer.address}
                <br />
                {receipt.customer.city}, {receipt.customer.state} {receipt.customer.postalCode}
                <br />
                {receipt.customer.country} · {receipt.customer.phone}
              </p>
            </div>
            <div>
              <span className="eyebrow">Payment method</span>
              <p>
                {receipt.customer.paymentMethod === 'card'
                  ? `Card ending in ${receipt.customer.cardNumber.replace(/\s+/g, '').slice(-4) || '••••'}`
                  : receipt.customer.paymentMethod === 'upi'
                    ? `UPI (${receipt.customer.upiId})`
                    : 'Cash / Pay on Delivery'}
              </p>
              <span className="eyebrow">Order total</span>
              <p>
                <strong>{money(receipt.total)}</strong> ({receipt.shipping === 0 ? 'Complimentary shipping' : `${money(receipt.shipping)} shipping`})
              </p>
            </div>
          </div>

          <div className="receipt-items">
            <span className="eyebrow">Ordered pieces</span>
            {receipt.items.map(item => (
              <div className="summary-line" key={`${item.product.id}-${item.size}`}>
                <span>
                  {item.product.name} · Size {item.size} × {item.quantity}
                </span>
                <strong>{money(item.product.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <Link className="button button-light" to="/collection">
              Continue shopping <ArrowRight size={15} />
            </Link>
            <Link className="button button-outline" to="/info/shipping">
              Shipping & care guide
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page checkout-page">
      <PageHeading
        eyebrow="Private order / 08"
        title="Complete your order."
        text="Complimentary express shipping on orders over ₹15,000, with 14-day complimentary size exchanges."
      />
      <div className="checkout-steps">
        {steps.map((name, index) => (
          <div className={index <= step ? 'active' : ''} key={name}>
            <span>0{index + 1}</span>
            {name}
          </div>
        ))}
      </div>
      <div className="checkout-form">
        <form className="form-panel" onSubmit={handleStepSubmit} noValidate>
          <span className="eyebrow">
            0{step + 1} / {steps[step]}
          </span>
          <h2>{steps[step]}</h2>

          {step === 0 && (
            <>
              <Field
                label="Full name"
                value={form.fullName}
                onChange={val => updateField('fullName', val)}
                error={errors.fullName}
                placeholder="Aarav Mehta"
              />
              <Field
                label="Email"
                type="email"
                value={form.email}
                onChange={val => updateField('email', val)}
                error={errors.email}
                placeholder="aarav@example.com"
              />
              <Field
                label="Phone"
                type="tel"
                value={form.phone}
                onChange={val => updateField('phone', val)}
                error={errors.phone}
                placeholder="+91 98765 43210"
              />
            </>
          )}

          {step === 1 && (
            <>
              <Field
                label="Street address"
                value={form.address}
                onChange={val => updateField('address', val)}
                error={errors.address}
                placeholder="42 Lavelle Road, Shanthala Nagar"
              />
              <div className="form-row">
                <Field
                  label="City"
                  value={form.city}
                  onChange={val => updateField('city', val)}
                  error={errors.city}
                  placeholder="Bengaluru"
                />
                <Field
                  label="State"
                  value={form.state}
                  onChange={val => updateField('state', val)}
                  error={errors.state}
                  placeholder="Karnataka"
                />
              </div>
              <div className="form-row">
                <Field
                  label="Postal code"
                  value={form.postalCode}
                  onChange={val => updateField('postalCode', val)}
                  error={errors.postalCode}
                  placeholder="560001"
                />
                <Field
                  label="Country"
                  value={form.country}
                  onChange={val => updateField('country', val)}
                  error={errors.country}
                />
              </div>
            </>
          )}

          {step === 2 && (
            <div className="payment-panel">
              <div className="payment-methods" role="radiogroup" aria-label="Payment method">
                <button
                  type="button"
                  className={form.paymentMethod === 'card' ? 'active' : ''}
                  onClick={() => updateField('paymentMethod', 'card')}
                >
                  <strong>Credit / Debit Card</strong>
                  <span>Visa, Mastercard, Amex</span>
                </button>
                <button
                  type="button"
                  className={form.paymentMethod === 'upi' ? 'active' : ''}
                  onClick={() => updateField('paymentMethod', 'upi')}
                >
                  <strong>UPI Instant</strong>
                  <span>GPay, PhonePe, BHIM</span>
                </button>
                <button
                  type="button"
                  className={form.paymentMethod === 'cod' ? 'active' : ''}
                  onClick={() => updateField('paymentMethod', 'cod')}
                >
                  <strong>Pay on Delivery</strong>
                  <span>Card or cash at doorstep</span>
                </button>
              </div>

              {form.paymentMethod === 'card' && (
                <div className="payment-fields">
                  <Field
                    label="Card number"
                    value={form.cardNumber}
                    onChange={val => updateField('cardNumber', val)}
                    error={errors.cardNumber}
                    placeholder="4242 4242 4242 4242"
                  />
                  <div className="form-row">
                    <Field
                      label="Expiry (MM/YY)"
                      value={form.cardExpiry}
                      onChange={val => updateField('cardExpiry', val)}
                      error={errors.cardExpiry}
                      placeholder="09/29"
                    />
                    <Field
                      label="CVC"
                      value={form.cardCvc}
                      onChange={val => updateField('cardCvc', val)}
                      error={errors.cardCvc}
                      placeholder="424"
                    />
                  </div>
                </div>
              )}

              {form.paymentMethod === 'upi' && (
                <div className="payment-fields">
                  <Field
                    label="UPI ID"
                    value={form.upiId}
                    onChange={val => updateField('upiId', val)}
                    error={errors.upiId}
                    placeholder="name@okicici"
                  />
                </div>
              )}

              {form.paymentMethod === 'cod' && (
                <div className="dev-payment">
                  <span>Pay on delivery</span>
                  <p>Settle by UPI, card, or cash upon courier arrival. Inspection seal remains intact until delivery.</p>
                </div>
              )}

              <p className="demo-checkout-note">
                Storefront demonstration mode: no live payment gateway is charged.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="confirmation-note">
              <Check />
              <div>
                <p>
                  <strong>Contact:</strong> {form.fullName} · {form.email} · {form.phone}
                </p>
                <p>
                  <strong>Deliver to:</strong> {form.address}, {form.city}, {form.state} {form.postalCode}, {form.country}
                </p>
                <p>
                  <strong>Payment:</strong>{' '}
                  {form.paymentMethod === 'card'
                    ? `Card ending in ${form.cardNumber.replace(/\s+/g, '').slice(-4)}`
                    : form.paymentMethod === 'upi'
                      ? `UPI (${form.upiId})`
                      : 'Pay on Delivery'}
                </p>
              </div>
            </div>
          )}

          <div className="form-actions">
            {step > 0 && (
              <button type="button" className="button button-outline" onClick={() => setStep(step - 1)}>
                <ChevronLeft size={15} /> Back
              </button>
            )}
            <button type="submit" className="button button-light">
              {step === 3 ? 'Place order' : 'Continue'} <ArrowRight size={15} />
            </button>
          </div>
        </form>

        <div className="order-summary">
          <span className="eyebrow">Your pieces</span>
          {items.map(item => (
            <div className="summary-line" key={`${item.product.id}-${item.size}`}>
              <span>
                {item.product.name} · {item.size} × {item.quantity}
              </span>
              <strong>{money(item.product.price * item.quantity)}</strong>
            </div>
          ))}
          <div className="summary-totals">
            <div>
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div>
              <span>Express shipping</span>
              <span>{shipping === 0 ? 'Complimentary' : money(shipping)}</span>
            </div>
            <div className="total">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
      />
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}

function InfoPage() {
  const { topic } = useParams()
  const key = (topic && topic in infoPages ? topic : 'shipping') as InfoTopic
  const page = infoPages[key]

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setSent(false)
    setError('')
  }, [key])

  const submitInquiry = (event: React.FormEvent) => {
    event.preventDefault()
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 8) {
      setError('Please enter your name, a valid email, and your inquiry message.')
      return
    }
    setError('')
    setSent(true)
  }

  return (
    <div className="page info-page">
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.lead} />
      <div className="info-grid">
        <div className="info-sections">
          {page.sections.map(section => (
            <div className="info-block" key={section.heading}>
              <h3>{section.heading}</h3>
              <p>{section.body}</p>
            </div>
          ))}
        </div>

        {key === 'contact' ? (
          <form className="contact-box" onSubmit={submitInquiry} noValidate>
            <span className="eyebrow">Direct inquiry</span>
            {sent ? (
              <div className="confirmation-note">
                <Check />
                <p>Thank you, {name}. Our Bengaluru atelier team will reply to {email} within one business day.</p>
              </div>
            ) : (
              <>
                <Field label="Name" value={name} onChange={setName} placeholder="Your name" />
                <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                <label className="field">
                  <span>Message</span>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={event => setMessage(event.target.value)}
                    placeholder="Ask about sizing, fabric care, or an order..."
                  />
                </label>
                {error && <small className="field-error">{error}</small>}
                <button className="button button-light" type="submit">
                  Send message <ArrowRight size={15} />
                </button>
              </>
            )}
          </form>
        ) : (
          <div className="info-sidebar">
            <span className="eyebrow">Client Services</span>
            <p>Need personalized garment measurements or alteration advice before ordering?</p>
            <Link className="button button-outline" to="/info/contact">
              Contact the atelier <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="page empty-checkout">
      <span className="eyebrow">404 / Route not found</span>
      <h1>Page not found.</h1>
      <p className="lead">The page you requested does not exist. Explore Collection 01 below.</p>
      <div className="button-row">
        <Link className="button button-light" to="/collection">
          Shop collection <ArrowRight size={15} />
        </Link>
        <Link className="button button-outline" to="/">
          Return home
        </Link>
      </div>
    </div>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <Link className="wordmark" to="/">
          CALIBRATE
        </Link>
        <p>Every detail was measured.</p>
      </div>
      <div className="footer-links">
        <div>
          <span className="eyebrow">Explore</span>
          <Link to="/collection">Collection</Link>
          <Link to="/lookbook">Lookbook</Link>
          <Link to="/craft">Craft</Link>
          <Link to="/#about">About</Link>
        </div>
        <div>
          <span className="eyebrow">Client Care</span>
          <Link to="/info/shipping">Shipping</Link>
          <Link to="/info/returns">Returns & Exchanges</Link>
          <Link to="/info/privacy">Privacy</Link>
          <Link to="/info/contact">Contact</Link>
        </div>
        <div>
          <span className="eyebrow">Connect</span>
          <a href="https://www.instagram.com" target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href="https://www.pinterest.com" target="_blank" rel="noreferrer">
            Pinterest
          </a>
          <Link to="/info/contact">Atelier Visits</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 CALIBRATE CLOTHING</span>
        <span>Made for the measured life.</span>
      </div>
    </footer>
  )
}

export default App

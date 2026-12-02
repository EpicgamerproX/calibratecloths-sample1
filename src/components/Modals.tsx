import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Ruler, Search, Sparkles, X } from 'lucide-react'
import { isLightTone, money, products, sizeGuideData } from '../data'
import { GarmentVisual } from './GarmentVisual'

export function useDialogBehavior(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  useDialogBehavior(open, onClose)

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter(item =>
      [item.name, item.category, item.material, item.color, item.fit, item.description]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [query])

  if (!open) return null

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Search collection" onClick={onClose}>
      <div className="modal-card search-modal" onClick={event => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">Catalog / Search</span>
            <h2>Find your piece</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close search">
            <X size={20} />
          </button>
        </div>

        <div className="search-input-wrap">
          <Search size={16} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search coats, wool, pleated trousers, oversized..."
            aria-label="Search garments"
          />
          {query && (
            <button className="text-button" onClick={() => setQuery('')}>
              Clear
            </button>
          )}
        </div>

        <div className="search-chips">
          {['Outerwear', 'Shirting', 'Trousers', 'Essentials', 'Wool', 'Cotton'].map(term => (
            <button
              key={term}
              className={`chip ${query.toLowerCase() === term.toLowerCase() ? 'active' : ''}`}
              onClick={() => setQuery(term)}
            >
              {term}
            </button>
          ))}
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <div className="search-empty">
              <p>No garments match "{query}".</p>
              <Link className="button button-outline" to="/collection" onClick={onClose}>
                Browse full collection <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            results.map(product => (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                className="search-result-row"
                onClick={onClose}
              >
                <div className={`search-thumb ${product.tone} ${isLightTone(product.tone) ? 'surface-light' : 'surface-dark'}`}>
                  <GarmentVisual silhouette={product.silhouette} lightSurface={isLightTone(product.tone)} compact />
                </div>
                <div className="search-result-info">
                  <span className="eyebrow">{product.category} · {product.color}</span>
                  <strong>{product.name}</strong>
                  <small>{product.material} · {product.fit}</small>
                </div>
                <span className="search-result-price">{money(product.price)}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export function SizeGuideModal({
  open,
  onClose,
  initialCategory = 'Outerwear',
}: {
  open: boolean
  onClose: () => void
  initialCategory?: string
}) {
  const [tab, setTab] = useState<'tops' | 'trousers'>(initialCategory === 'Trousers' ? 'trousers' : 'tops')
  const [unit, setUnit] = useState<'cm' | 'in'>('cm')
  useDialogBehavior(open, onClose)

  useEffect(() => {
    if (open) {
      setTab(initialCategory === 'Trousers' ? 'trousers' : 'tops')
    }
  }, [open, initialCategory])

  if (!open) return null

  const fmt = (cm: number) => (unit === 'cm' ? `${cm} cm` : `${(cm / 2.54).toFixed(1)} in`)

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Garment size guide" onClick={onClose}>
      <div className="modal-card size-modal" onClick={event => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">Pattern / 0.5 mm tolerance</span>
            <h2>Size & Fit Guide</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close size guide">
            <X size={20} />
          </button>
        </div>

        <div className="size-modal-controls">
          <div className="tab-group">
            <button className={tab === 'tops' ? 'active' : ''} onClick={() => setTab('tops')}>
              Coats, Shirts & Tees
            </button>
            <button className={tab === 'trousers' ? 'active' : ''} onClick={() => setTab('trousers')}>
              Trousers
            </button>
          </div>
          <div className="unit-toggle" role="group" aria-label="Measurement unit">
            <button className={unit === 'cm' ? 'active' : ''} onClick={() => setUnit('cm')}>
              CM
            </button>
            <button className={unit === 'in' ? 'active' : ''} onClick={() => setUnit('in')}>
              IN
            </button>
          </div>
        </div>

        <div className="size-table-wrap">
          {tab === 'tops' ? (
            <table className="size-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Garment Chest</th>
                  <th>Shoulder</th>
                  <th>Back Length</th>
                </tr>
              </thead>
              <tbody>
                {sizeGuideData.tops.map(row => (
                  <tr key={row.size}>
                    <td><strong>{row.size}</strong></td>
                    <td>{fmt(row.chestCm)}</td>
                    <td>{fmt(row.shoulderCm)}</td>
                    <td>{fmt(row.lengthCm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="size-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Waist</th>
                  <th>Hip</th>
                  <th>Inseam</th>
                </tr>
              </thead>
              <tbody>
                {sizeGuideData.trousers.map(row => (
                  <tr key={row.size}>
                    <td><strong>{row.size}</strong></td>
                    <td>{fmt(row.waistCm)}</td>
                    <td>{fmt(row.hipCm)}</td>
                    <td>{fmt(row.inseamCm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="size-measure-note">
          <Ruler size={16} />
          <p>
            Measurements reflect the finished garment laid flat. Between sizes? Take your true size for a relaxed
            architectural drape, or size down one step for a closer shoulder line. Complimentary size exchanges are
            included within 14 days.
          </p>
        </div>
      </div>
    </div>
  )
}

const campaignChapters = [
  {
    code: 'ACT I',
    title: 'Volume & Stillness',
    note: 'A study of 480 GSM Italian wool in motion against brutalist concrete.',
    product: products[0],
  },
  {
    code: 'ACT II',
    title: 'Concealed Precision',
    note: 'Single-needle shirting and brushed cotton engineered for daily transitions.',
    product: products[1],
  },
  {
    code: 'ACT III',
    title: 'The Vertical Line',
    note: 'High-rise double pleats and dry organic jersey anchoring the AW26 uniform.',
    product: products[2],
  },
]

export function CampaignModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [chapter, setChapter] = useState(0)
  useDialogBehavior(open, onClose)

  if (!open) return null

  const active = campaignChapters[chapter]

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="AW26 Campaign Preview" onClick={onClose}>
      <div className="modal-card campaign-modal" onClick={event => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">Collection 01 · AW26 Campaign</span>
            <h2>Movement & Stillness</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close campaign preview">
            <X size={20} />
          </button>
        </div>

        <div className={`campaign-stage ${active.product.tone} surface-dark`}>
          <div className="campaign-stage-copy">
            <span className="eyebrow"><Sparkles size={12} /> {active.code}</span>
            <h3>{active.title}</h3>
            <p>{active.note}</p>
            <Link className="button button-light" to={`/product/${active.product.slug}`} onClick={onClose}>
              Shop {active.product.name} <ArrowRight size={14} />
            </Link>
          </div>
          <div className="campaign-stage-visual">
            <GarmentVisual silhouette={active.product.silhouette} mode="detail" />
          </div>
        </div>

        <div className="campaign-chapters">
          {campaignChapters.map((item, idx) => (
            <button
              key={item.code}
              className={idx === chapter ? 'active' : ''}
              onClick={() => setChapter(idx)}
            >
              <span>{item.code}</span>
              <strong>{item.title}</strong>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

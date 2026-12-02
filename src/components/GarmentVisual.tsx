import type { GarmentSilhouette } from '../data'

type GarmentVisualProps = {
  silhouette: GarmentSilhouette
  mode?: 'front' | 'detail'
  lightSurface?: boolean
  compact?: boolean
}

export function GarmentVisual({
  silhouette,
  mode = 'front',
  lightSurface = false,
  compact = false,
}: GarmentVisualProps) {
  const stroke = lightSurface ? 'rgba(37, 35, 31, 0.78)' : 'rgba(242, 240, 235, 0.85)'
  const faint = lightSurface ? 'rgba(37, 35, 31, 0.22)' : 'rgba(242, 240, 235, 0.22)'
  const fill = lightSurface ? 'rgba(37, 35, 31, 0.07)' : 'rgba(242, 240, 235, 0.06)'
  const accent = lightSurface ? '#8a6534' : '#c6ab77'

  if (mode === 'detail') {
    return (
      <svg
        className={`garment-svg ${compact ? 'compact' : ''}`}
        viewBox="0 0 320 380"
        fill="none"
        aria-hidden="true"
      >
        {/* Architectural grid lines */}
        <line x1="40" y1="40" x2="280" y2="40" stroke={faint} strokeWidth="0.75" strokeDasharray="3 4" />
        <line x1="40" y1="340" x2="280" y2="340" stroke={faint} strokeWidth="0.75" strokeDasharray="3 4" />
        <line x1="160" y1="30" x2="160" y2="350" stroke={faint} strokeWidth="0.75" />

        {silhouette === 'coat' && (
          <g>
            {/* Peak lapel & double-breasted hardware detail */}
            <path d="M72 60 L145 190 L145 320 L72 320 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
            <path d="M248 60 L175 190 L175 320 L248 320 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
            <path d="M98 60 L160 205 L222 60" stroke={stroke} strokeWidth="1.5" />
            <path d="M98 60 L124 128 L96 142 Z" stroke={stroke} strokeWidth="1.2" fill={fill} />
            <path d="M222 60 L196 128 L224 142 Z" stroke={stroke} strokeWidth="1.2" fill={fill} />
            {/* 6 solid brass buttons */}
            {[205, 250, 295].map(y => (
              <g key={y}>
                <circle cx="132" cy={y} r="6.5" stroke={accent} strokeWidth="1.5" fill={fill} />
                <circle cx="132" cy={y} r="1.5" fill={accent} />
                <circle cx="188" cy={y} r="6.5" stroke={accent} strokeWidth="1.5" fill={fill} />
                <circle cx="188" cy={y} r="1.5" fill={accent} />
              </g>
            ))}
          </g>
        )}

        {silhouette === 'overshirt' && (
          <g>
            {/* Concealed placket & twin welt chest pockets */}
            <rect x="75" y="75" width="170" height="235" fill={fill} stroke={stroke} strokeWidth="1.5" />
            <rect x="148" y="75" width="24" height="235" stroke={stroke} strokeWidth="1.2" fill={fill} />
            <path d="M115 75 L160 112 L205 75" stroke={stroke} strokeWidth="1.5" />
            <rect x="92" y="138" width="46" height="58" stroke={stroke} strokeWidth="1.3" />
            <rect x="182" y="138" width="46" height="58" stroke={stroke} strokeWidth="1.3" />
            <line x1="92" y1="152" x2="138" y2="152" stroke={accent} strokeWidth="1.2" />
            <line x1="182" y1="152" x2="228" y2="152" stroke={accent} strokeWidth="1.2" />
            {[128, 185, 242].map(y => (
              <circle key={y} cx="160" cy={y} r="3.5" stroke={accent} strokeWidth="1.2" strokeDasharray="2 1" />
            ))}
          </g>
        )}

        {silhouette === 'trouser' && (
          <g>
            {/* Extended waistband, brass hook, and deep double pleats */}
            <rect x="70" y="95" width="180" height="36" fill={fill} stroke={stroke} strokeWidth="1.5" />
            <rect x="145" y="95" width="42" height="36" stroke={accent} strokeWidth="1.3" fill={fill} />
            <circle cx="177" cy="113" r="4" fill={accent} />
            <path d="M70 131 L62 300 M250 131 L258 300" stroke={stroke} strokeWidth="1.5" />
            {/* Deep front pleats */}
            <path d="M112 131 L104 295 M122 131 L118 295" stroke={stroke} strokeWidth="1.3" />
            <path d="M208 131 L216 295 M198 131 L202 295" stroke={stroke} strokeWidth="1.3" />
            <line x1="160" y1="131" x2="160" y2="235" stroke={stroke} strokeWidth="1.2" />
            <line x1="65" y1="295" x2="255" y2="295" stroke={faint} strokeWidth="1" strokeDasharray="4 3" />
          </g>
        )}

        {silhouette === 'tee' && (
          <g>
            {/* High-density 2.5cm ribbed crew collar & dropped shoulder seam */}
            <path d="M55 135 L112 95 C135 128 185 128 208 95 L265 135 L265 295 L55 295 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
            <path d="M106 98 C130 144 190 144 214 98" stroke={stroke} strokeWidth="2.2" />
            <path d="M114 92 C136 128 184 128 206 92" stroke={accent} strokeWidth="1.2" />
            {/* Ribbing ticks */}
            {[124, 138, 152, 168, 182, 196].map(x => (
              <line key={x} x1={x} y1="112" x2={x} y2="124" stroke={faint} strokeWidth="1" />
            ))}
            {/* Twin-needle shoulder & chain-stitch neck tape */}
            <line x1="55" y1="165" x2="265" y2="165" stroke={faint} strokeWidth="1" strokeDasharray="3 3" />
            <text x="160" y="225" textAnchor="middle" fill={accent} fontSize="10" fontFamily="monospace" letterSpacing="2">
              280 GSM JERSEY
            </text>
          </g>
        )}
      </svg>
    )
  }

  return (
    <svg
      className={`garment-svg ${compact ? 'compact' : ''}`}
      viewBox="0 0 320 380"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle architectural measurement lines */}
      <line x1="160" y1="24" x2="160" y2="356" stroke={faint} strokeWidth="0.75" strokeDasharray="4 4" />
      <line x1="42" y1="190" x2="278" y2="190" stroke={faint} strokeWidth="0.75" strokeDasharray="2 5" />

      {silhouette === 'coat' && (
        <g>
          {/* Monolith Double-Breasted Coat */}
          <path
            d="M126 54 L160 64 L194 54 L232 68 L258 172 L244 180 L226 116 L220 330 L100 330 L94 116 L76 180 L62 172 L88 68 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Lapels */}
          <path d="M126 54 L152 146 L118 112 Z" stroke={stroke} strokeWidth="1.15" fill={fill} />
          <path d="M194 54 L168 146 L202 112 Z" stroke={stroke} strokeWidth="1.15" fill={fill} />
          {/* Double-breasted front overlap & brass buttons */}
          <line x1="154" y1="145" x2="154" y2="330" stroke={stroke} strokeWidth="1.1" />
          {[168, 206, 244].map(y => (
            <g key={y}>
              <circle cx="141" cy={y} r="3.2" fill={accent} />
              <circle cx="177" cy={y} r="3.2" fill={accent} />
            </g>
          ))}
          {/* Welt pockets */}
          <line x1="108" y1="228" x2="132" y2="228" stroke={stroke} strokeWidth="1.2" />
          <line x1="188" y1="228" x2="212" y2="228" stroke={stroke} strokeWidth="1.2" />
        </g>
      )}

      {silhouette === 'overshirt' && (
        <g>
          {/* Axis Overshirt */}
          <path
            d="M128 62 L160 72 L192 62 L236 78 L260 185 L242 192 L222 120 L220 304 L100 304 L98 120 L78 192 L60 185 L84 78 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Collar & concealed placket */}
          <path d="M128 62 L160 94 L192 62" stroke={stroke} strokeWidth="1.3" />
          <rect x="153" y="92" width="14" height="212" stroke={stroke} strokeWidth="1" fill={fill} />
          <circle cx="160" cy="82" r="2.8" fill={accent} />
          {/* Architectural chest pockets */}
          <rect x="112" y="132" width="32" height="40" stroke={stroke} strokeWidth="1.2" />
          <rect x="176" y="132" width="32" height="40" stroke={stroke} strokeWidth="1.2" />
          <line x1="112" y1="142" x2="144" y2="142" stroke={accent} strokeWidth="1" />
          <line x1="176" y1="142" x2="208" y2="142" stroke={accent} strokeWidth="1" />
        </g>
      )}

      {silhouette === 'trouser' && (
        <g>
          {/* Vector Pleated Trouser */}
          <path
            d="M104 64 L216 64 L232 328 L174 328 L160 158 L146 328 L88 328 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* High-rise waistband & extended tab */}
          <rect x="104" y="64" width="112" height="22" stroke={stroke} strokeWidth="1.3" fill={fill} />
          <rect x="148" y="64" width="26" height="22" stroke={accent} strokeWidth="1.1" />
          <circle cx="167" cy="75" r="2.6" fill={accent} />
          {/* Deep front pleats & crisp center crease */}
          <line x1="128" y1="86" x2="117" y2="320" stroke={stroke} strokeWidth="1.1" />
          <line x1="136" y1="86" x2="128" y2="195" stroke={faint} strokeWidth="1" />
          <line x1="192" y1="86" x2="203" y2="320" stroke={stroke} strokeWidth="1.1" />
          <line x1="184" y1="86" x2="192" y2="195" stroke={faint} strokeWidth="1" />
          <line x1="160" y1="86" x2="160" y2="152" stroke={stroke} strokeWidth="1.1" />
        </g>
      )}

      {silhouette === 'tee' && (
        <g>
          {/* Calibrated Heavyweight Tee */}
          <path
            d="M126 70 C142 88 178 88 194 70 L242 84 L264 146 L234 158 L220 124 L220 308 L100 308 L100 124 L86 158 L56 146 L78 84 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* High-density ribbed collar */}
          <path d="M122 72 C140 96 180 96 198 72" stroke={stroke} strokeWidth="2.2" />
          <path d="M126 68 C142 88 178 88 194 68" stroke={accent} strokeWidth="1" />
          {/* Dropped shoulder seam & hem stitch */}
          <line x1="100" y1="124" x2="86" y2="158" stroke={faint} strokeWidth="1" />
          <line x1="220" y1="124" x2="234" y2="158" stroke={faint} strokeWidth="1" />
          <line x1="100" y1="296" x2="220" y2="296" stroke={faint} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      )}
    </svg>
  )
}

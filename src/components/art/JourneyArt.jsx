import { useId } from 'react'

/*
 * Journey scene props, drawn to match the photocopy-cutout assets
 * (black/white ink with halftone shading on a torn pink sticker).
 */

const INK = '#141014'
const PAPER = '#fffdf7'
const PINK = 'var(--pink)'

function Sticker({ viewBox, outline, children, className, label }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      viewBox={viewBox}
      className={`sticker ${className ?? ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <pattern id={`ht-${id}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={PAPER} />
          <circle cx="3" cy="3" r="1.6" fill={INK} />
        </pattern>
        <pattern id={`htl-${id}`} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill={PAPER} />
          <circle cx="3.5" cy="3.5" r="1" fill={INK} />
        </pattern>
      </defs>
      <polygon points={outline} fill={PINK} />
      {children({ ht: `url(#ht-${id})`, htl: `url(#htl-${id})` })}
    </svg>
  )
}

export function SchoolBag(props) {
  return (
    <Sticker
      {...props}
      viewBox="0 0 220 260"
      outline="14,52 52,8 168,4 212,40 214,232 176,256 36,254 6,224"
    >
      {({ ht }) => (
        <g stroke={INK} strokeLinejoin="round">
          <path d="M82 52 Q110 8 138 52" fill="none" strokeWidth="11" />
          <rect x="34" y="44" width="152" height="196" rx="42" fill={INK} />
          <path d="M40 104 Q110 140 180 104" fill="none" stroke={PAPER} strokeWidth="5" />
          <rect x="58" y="138" width="104" height="84" rx="18" fill={ht} strokeWidth="6" />
          <line x1="66" y1="158" x2="154" y2="158" stroke={INK} strokeWidth="5" />
          <circle cx="110" cy="158" r="6" fill={PAPER} strokeWidth="3" />
          <rect x="22" y="120" width="16" height="80" rx="7" fill={INK} />
          <rect x="182" y="120" width="16" height="80" rx="7" fill={INK} />
        </g>
      )}
    </Sticker>
  )
}

export function Uniform(props) {
  return (
    <Sticker
      {...props}
      viewBox="0 0 220 300"
      outline="40,46 102,4 128,6 186,52 178,128 184,286 120,298 34,290 40,130 30,92"
    >
      {({ ht }) => (
        <g stroke={INK} strokeLinejoin="round" strokeWidth="6">
          <path d="M110 22 q14 0 14 12 q0 10 -14 14" fill="none" />
          <path d="M48 76 L110 48 L172 76" fill="none" />
          <path
            d="M74 66 L96 60 L110 84 L124 60 L146 66 L164 126 L150 132 L160 276 L60 276 L70 132 L56 126 Z"
            fill={PAPER}
          />
          <path d="M70 150 L150 150 L160 276 L60 276 Z" fill={ht} />
          <rect x="68" y="140" width="84" height="14" fill={INK} />
          <path d="M96 60 L110 84 L102 96 L86 70 Z M124 60 L110 84 L118 96 L134 70 Z" fill={PAPER} strokeWidth="4" />
          <circle cx="110" cy="106" r="4" fill={INK} strokeWidth="0" />
          <circle cx="110" cy="124" r="4" fill={INK} strokeWidth="0" />
        </g>
      )}
    </Sticker>
  )
}

export function BusStop({ fare = '₦500', ...props }) {
  return (
    <Sticker
      {...props}
      label={`Bus stop. Fare ${fare}`}
      viewBox="0 0 270 350"
      outline="8,24 214,10 262,40 258,232 266,300 236,344 40,340 12,300 20,110"
    >
      {({ ht }) => (
        <g stroke={INK} strokeLinejoin="round">
          <rect x="60" y="40" width="12" height="290" fill={INK} />
          <rect x="22" y="28" width="180" height="58" rx="6" fill={INK} />
          <text x="112" y="68" textAnchor="middle" className="art-display" fill={PAPER} stroke="none" fontSize="30">
            BUS STOP
          </text>
          <rect x="92" y="112" width="156" height="118" rx="4" fill={PAPER} strokeWidth="6" />
          <text x="170" y="142" textAnchor="middle" className="art-mono" fill={INK} stroke="none" fontSize="17">
            FARE TODAY
          </text>
          <text x="170" y="196" textAnchor="middle" className="art-sans" fill={INK} stroke="none" fontSize="48" fontWeight="800">
            {fare}
          </text>
          <text x="170" y="218" textAnchor="middle" className="art-mono" fill={INK} stroke="none" fontSize="13">
            per person, one way
          </text>
          <rect x="20" y="310" width="236" height="22" fill={ht} strokeWidth="0" />
          <rect x="140" y="266" width="112" height="12" fill={INK} />
          <rect x="148" y="278" width="8" height="34" fill={INK} />
          <rect x="236" y="278" width="8" height="34" fill={INK} />
        </g>
      )}
    </Sticker>
  )
}

export function Money({ amount = '₦200', ...props }) {
  return (
    <Sticker
      {...props}
      label={`They have ${amount}`}
      viewBox="0 0 250 190"
      outline="6,40 72,6 240,22 246,150 180,186 14,178"
    >
      {({ ht, htl }) => (
        <g stroke={INK} strokeLinejoin="round">
          <g transform="rotate(-8 120 80)">
            <rect x="30" y="34" width="180" height="88" fill={htl} strokeWidth="5" />
            <rect x="40" y="44" width="160" height="68" fill="none" strokeWidth="2" />
            <circle cx="80" cy="78" r="22" fill={ht} strokeWidth="3" />
            <text x="160" y="90" textAnchor="middle" className="art-sans" fontSize="28" fontWeight="800" fill={INK} stroke="none">
              ₦100
            </text>
          </g>
          <g transform="rotate(5 130 110)">
            <rect x="44" y="72" width="180" height="88" fill={PAPER} strokeWidth="5" />
            <rect x="54" y="82" width="160" height="68" fill="none" strokeWidth="2" />
            <circle cx="94" cy="116" r="22" fill={ht} strokeWidth="3" />
            <text x="174" y="128" textAnchor="middle" className="art-sans" fontSize="28" fontWeight="800" fill={INK} stroke="none">
              ₦100
            </text>
          </g>
          <circle cx="216" cy="160" r="14" fill={PAPER} strokeWidth="4" />
          <circle cx="196" cy="168" r="11" fill={ht} strokeWidth="4" />
        </g>
      )}
    </Sticker>
  )
}

export function Classroom(props) {
  const heads = []
  const rows = [
    { y: 150, n: 9, r: 13 },
    { y: 186, n: 10, r: 14 },
    { y: 224, n: 11, r: 15 },
  ]
  rows.forEach((row, ri) => {
    const step = 300 / row.n
    for (let i = 0; i < row.n; i++) {
      heads.push({ x: 30 + step * i + step / 2 + (ri % 2 ? 6 : -4), y: row.y, r: row.r, k: `${ri}-${i}` })
    }
  })
  return (
    <Sticker
      {...props}
      label="An overcrowded classroom"
      viewBox="0 0 360 272"
      outline="6,14 120,4 352,10 356,120 348,262 210,270 10,264 4,140"
    >
      {({ ht }) => (
        <g stroke={INK} strokeLinejoin="round">
          <rect x="18" y="16" width="324" height="250" fill={PAPER} strokeWidth="0" />
          <rect x="60" y="26" width="240" height="88" fill={INK} strokeWidth="6" />
          <text x="180" y="66" textAnchor="middle" className="art-hand" fill={PAPER} stroke="none" fontSize="18">
            A B C D · 1+1=2
          </text>
          <text x="180" y="96" textAnchor="middle" className="art-hand" fill={PAPER} stroke="none" fontSize="13">
            Class size: 92
          </text>
          {heads.map((h) => (
            <g key={h.k}>
              <path
                d={`M${h.x - h.r * 1.5} ${h.y + h.r * 2.6} Q${h.x} ${h.y + h.r * 0.6} ${h.x + h.r * 1.5} ${h.y + h.r * 2.6} Z`}
                fill={ht}
                strokeWidth="3"
              />
              <circle cx={h.x} cy={h.y} r={h.r} fill={INK} strokeWidth="2" stroke={PAPER} />
            </g>
          ))}
        </g>
      )}
    </Sticker>
  )
}

export function GateHalf({ side = 'left', ...props }) {
  const flip = side === 'right'
  return (
    <svg viewBox="0 0 170 300" className={`gate-half ${props.className ?? ''}`} aria-hidden="true">
      <g transform={flip ? 'translate(170 0) scale(-1 1)' : undefined} stroke={INK} strokeLinejoin="round">
        <polygon points="0,20 160,6 170,296 4,300" fill={PINK} stroke="none" />
        <rect x="10" y="60" width="150" height="10" fill={INK} />
        <rect x="10" y="170" width="150" height="10" fill={INK} />
        <rect x="10" y="270" width="150" height="10" fill={INK} />
        {[20, 46, 72, 98, 124, 150].map((x) => (
          <g key={x}>
            <rect x={x - 4} y="40" width="8" height="240" fill={INK} />
            <path d={`M${x - 9} 44 L${x} 22 L${x + 9} 44 Z`} fill={INK} />
          </g>
        ))}
        <path d="M18 160 Q85 100 152 160" fill="none" strokeWidth="6" />
        {!flip && (
          <g>
            <rect x="140" y="196" width="28" height="24" rx="3" fill={PAPER} strokeWidth="4" />
            <path d="M146 196 v-8 a8 8 0 0 1 16 0 v8" fill="none" strokeWidth="4" />
          </g>
        )}
      </g>
    </svg>
  )
}

export function Road({ blocked = false }) {
  return (
    <svg viewBox="0 0 1000 60" preserveAspectRatio="none" className="road" aria-hidden="true">
      <rect x="0" y="8" width="1000" height="44" fill={INK} />
      <line
        x1="0"
        y1="30"
        x2="1000"
        y2="30"
        stroke={blocked ? PINK : PAPER}
        strokeWidth="5"
        strokeDasharray="34 22"
      />
    </svg>
  )
}

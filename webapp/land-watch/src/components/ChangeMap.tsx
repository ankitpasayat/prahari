import { useMemo, useRef, useState } from 'react'
import type { Data } from '../types'
import type { Derived } from '../lib'
import { bucket, fmt, mapGeometry, ref, zstr } from '../lib'

interface Props {
  data: Data
  derived: Derived
  sel: number | null
  simOn: boolean
  onSelect: (i: number) => void
}

interface Hover { i: number; x: number; y: number }

const MONO = 'var(--mono)'

export function ChangeMap({ data, derived, sel, simOn, onSelect }: Props) {
  const g = useMemo(() => mapGeometry(data.cells), [data.cells])
  const [hover, setHover] = useState<Hover | null>(null)
  const host = useRef<HTMLDivElement>(null)

  const halo = {
    fill: 'var(--mut2)', fontFamily: MONO, paintOrder: 'stroke',
    stroke: 'var(--mapbg)', strokeWidth: '3px', strokeLinejoin: 'round',
  } as const

  const lonTicks: number[] = []
  for (let lon = Math.ceil(g.minLon * 10) / 10 + 0.05; lon < g.maxLon; lon += 0.1) lonTicks.push(lon)
  const latTicks: number[] = []
  for (let lat = Math.ceil(g.minLat * 10) / 10 + 0.05; lat < g.maxLat; lat += 0.1) latTicks.push(lat)

  const km5 = (5 / 108.3) * (g.W / (g.maxLon - g.minLon + 0.0234))
  const bx = g.W - km5 - 26, by = g.H - 16

  const sim = simOn && sel != null ? data.topk[sel] : []

  return (
    <div className="maprel" ref={host}>
      <svg viewBox={`0 0 ${g.W} ${g.H}`} width="100%" role="img" aria-label="Choropleth of change score per grid cell">
        <rect x={0.5} y={0.5} width={g.W - 1} height={g.H - 1} style={{ fill: 'var(--mapbg)', stroke: 'var(--hair)' }} />

        {lonTicks.map(lon => {
          const x = g.x(lon) + (g.cw + g.gap) / 2 - g.gap / 2
          const dashes = []
          for (let y = 20; y < g.H - 8; y += 26) dashes.push(y)
          return dashes.map(y => <line key={`vt${lon}-${y}`} x1={x} y1={y} x2={x} y2={y + 10} style={{ stroke: 'var(--redsoft)' }} strokeWidth={0.9} />)
        })}
        {latTicks.map(lat => {
          const y = g.y(lat) + (g.ch + g.gap) / 2 - g.gap / 2
          const dashes = []
          for (let x = 16; x < g.W - 8; x += 26) dashes.push(x)
          return dashes.map(x => <line key={`ht${lat}-${x}`} x1={x} y1={y} x2={x + 10} y2={y} style={{ stroke: 'var(--redsoft)' }} strokeWidth={0.9} />)
        })}

        {data.cells.map((c, i) => (
          <rect
            key={c.id}
            x={g.x(c.lon)} y={g.y(c.lat)} width={g.cw} height={g.ch} rx={1.5}
            className={`q${bucket(c.d, derived.dmin, derived.dmax)}`}
            style={{ cursor: 'pointer' }}
            role="button"
            aria-label={`cell ${c.id}`}
            onClick={() => onSelect(i)}
            onMouseMove={e => {
              const b = host.current!.getBoundingClientRect()
              setHover({ i, x: Math.min(e.clientX - b.x + 14, b.width - 170), y: Math.max(e.clientY - b.y - 58, 4) })
            }}
            onMouseLeave={() => setHover(null)}
          />
        ))}

        {derived.flagged.map(i => {
          const c = data.cells[i]
          const cx = g.x(c.lon) + g.cw / 2, cy = g.y(c.lat) + g.ch / 2
          return (
            <g key={`fl${c.id}`}>
              <circle cx={cx} cy={cy} r={9} style={{ fill: 'none', stroke: 'var(--plate)' }} strokeWidth={5} />
              <circle cx={cx} cy={cy} r={9} style={{ fill: 'none', stroke: 'var(--red)' }} strokeWidth={2} />
              <circle cx={cx} cy={cy} r={3.2} style={{ fill: 'var(--red)' }} />
            </g>
          )
        })}

        {lonTicks.map(lon => (
          <text key={`ll${lon}`} x={g.x(lon) + (g.cw + g.gap) / 2 - g.gap / 2 + 4} y={15} style={halo} fontSize={11}>
            {lon.toFixed(2)}°E
          </text>
        ))}
        {latTicks.map(lat => (
          <text key={`lt${lat}`} x={6} y={g.y(lat) + (g.ch + g.gap) / 2 - g.gap / 2 - 6} style={halo} fontSize={11}>
            {lat.toFixed(2)}°N
          </text>
        ))}

        <line x1={bx} y1={by} x2={bx + km5} y2={by} style={{ stroke: 'var(--mut)' }} strokeWidth={2} />
        <line x1={bx} y1={by - 4} x2={bx} y2={by + 4} style={{ stroke: 'var(--mut)' }} strokeWidth={2} />
        <line x1={bx + km5} y1={by - 4} x2={bx + km5} y2={by + 4} style={{ stroke: 'var(--mut)' }} strokeWidth={2} />
        <text x={bx + km5 / 2} y={by - 8} textAnchor="middle" style={{ fill: 'var(--mut)', fontFamily: MONO }} fontSize={11}>5 km</text>

        {sim.map(([j], k) => {
          const c = data.cells[j]
          const cx = g.x(c.lon) + g.cw / 2, cy = g.y(c.lat) + g.ch / 2
          return (
            <g key={`sim${c.id}`}>
              <circle cx={cx} cy={cy} r={10} style={{ fill: 'none', stroke: 'var(--plate)' }} strokeWidth={6} />
              <circle cx={cx} cy={cy} r={10} style={{ fill: 'none', stroke: 'var(--blue)' }} strokeWidth={2.2} />
              <text x={cx + 13} y={cy + 4} fontSize={11}
                style={{ fill: 'var(--blue)', fontWeight: 700, fontFamily: MONO, paintOrder: 'stroke', stroke: 'var(--mapbg)', strokeWidth: '3px' }}>
                {k + 1}
              </text>
            </g>
          )
        })}

        {sel != null && (() => {
          const c = data.cells[sel]
          const x = g.x(c.lon), y = g.y(c.lat)
          return (
            <g>
              <rect x={x - 2.5} y={y - 2.5} width={g.cw + 5} height={g.ch + 5} rx={2} style={{ fill: 'none', stroke: 'var(--plate)' }} strokeWidth={6} />
              <rect x={x - 2.5} y={y - 2.5} width={g.cw + 5} height={g.ch + 5} rx={2} style={{ fill: 'none', stroke: 'var(--ink)' }} strokeWidth={2.5} />
            </g>
          )
        })()}
      </svg>

      {hover && (() => {
        const c = data.cells[hover.i]
        return (
          <div className="tip" style={{ left: hover.x, top: hover.y, display: 'block' }}>
            <b>{c.id}</b> · Δ {fmt(c.d, 4)}<br />
            {ref(c)}<br />
            {c.d > data.threshold ? 'FLAGGED — for inspection' : `${zstr(c)} · within band`}
          </div>
        )
      })()}
    </div>
  )
}

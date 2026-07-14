import type { Cell } from '../types'
import { histBins } from '../lib'

const MONO = 'var(--mono)'

/** Illustrative until rolling ingest gives real monthly snapshots. */
const TREND = [0.018, 0.024, 0.031, 0.029, 0.042, 0.055, 0.049, 0.068, 0.084, 0.102, 0.131, 0.152, 0.176]
const MONTHS = ['J', 'J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M', 'A', 'M', 'J']

export function TrendChart() {
  const W = 250, H = 132, padL = 30, padR = 42, padT = 12, padB = 20
  const xmax = TREND.length - 1, ymax = 0.2
  const X = (i: number) => padL + (W - padL - padR) * i / xmax
  const Y = (v: number) => H - padB - (H - padT - padB) * v / ymax
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Mean change per month">
      {[0, 0.1, 0.2].map(v => (
        <g key={v}>
          <line x1={padL} y1={Y(v)} x2={W - padR} y2={Y(v)} style={{ stroke: 'var(--hair)' }} strokeWidth={1} />
          <text x={padL - 5} y={Y(v) + 3.5} textAnchor="end" fontSize={9} style={{ fill: 'var(--mut2)', fontFamily: MONO }}>{v.toFixed(1)}</text>
        </g>
      ))}
      {MONTHS.map((m, i) => i % 3 === 0 && (
        <text key={i} x={X(i)} y={H - 6} textAnchor="middle" fontSize={9} style={{ fill: 'var(--mut2)', fontFamily: MONO }}>{m}</text>
      ))}
      <polyline
        points={TREND.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}
        style={{ fill: 'none', stroke: 'var(--blue)' }} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
      />
      <circle cx={X(xmax)} cy={Y(TREND[xmax])} r={3.5} style={{ fill: 'var(--blue)', stroke: 'var(--plate)' }} strokeWidth={2} />
      <text x={X(xmax) + 7} y={Y(TREND[xmax]) + 3.5} fontSize={10} fontWeight={600} style={{ fill: 'var(--ink)', fontFamily: MONO }}>
        {TREND[xmax].toFixed(3)}
      </text>
    </svg>
  )
}

export function HistChart({ cells, threshold }: { cells: Cell[]; threshold: number }) {
  const W = 250, H = 132, padL = 26, padR = 10, padT = 14, padB = 20, BIN = 0.05
  const bins = histBins(cells, BIN)
  const ymax = Math.ceil(Math.max(...bins) / 20) * 20
  const bw = (W - padL - padR) / bins.length
  const Y = (v: number) => H - padB - (H - padT - padB) * v / ymax
  const tx = padL + (threshold / BIN) * bw
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Histogram of change scores">
      {[0, ymax / 2, ymax].map(v => (
        <g key={v}>
          <line x1={padL} y1={Y(v)} x2={W - padR} y2={Y(v)} style={{ stroke: 'var(--hair)' }} strokeWidth={1} />
          <text x={padL - 4} y={Y(v) + 3.5} textAnchor="end" fontSize={9} style={{ fill: 'var(--mut2)', fontFamily: MONO }}>{v}</text>
        </g>
      ))}
      {bins.map((n, i) => {
        if (!n) return null
        const isAbove = i * BIN + BIN / 2 > threshold
        const x = padL + i * bw + 1, y = Y(n), h = H - padB - y
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw - 2} height={h} rx={2} style={{ fill: isAbove ? 'var(--red)' : 'var(--binfill)' }}>
              <title>{`Δ ${(i * BIN).toFixed(2)}–${((i + 1) * BIN).toFixed(2)}: ${n} cells`}</title>
            </rect>
            {i === 0 && <text x={x + (bw - 2) / 2} y={y - 4} textAnchor="middle" fontSize={9} style={{ fill: 'var(--mut2)', fontFamily: MONO }}>{n}</text>}
          </g>
        )
      })}
      <line x1={tx} y1={padT - 2} x2={tx} y2={H - padB} style={{ stroke: 'var(--red)' }} strokeWidth={1.4} strokeDasharray="4 3" />
      <text x={tx - 4} y={padT + 5} textAnchor="end" fontSize={9} fontWeight={600} style={{ fill: 'var(--ink)', fontFamily: MONO }}>+2σ</text>
      {[0, 0.3, 0.6].map(v => v / BIN < bins.length && (
        <text key={v} x={padL + (v / BIN) * bw} y={H - 6} textAnchor="middle" fontSize={9} style={{ fill: 'var(--mut2)', fontFamily: MONO }}>{v.toFixed(1)}</text>
      ))}
    </svg>
  )
}

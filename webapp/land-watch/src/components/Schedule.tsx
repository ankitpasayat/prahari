import type { Data } from '../types'
import type { Derived } from '../lib'
import { fmt, ref } from '../lib'

interface Props {
  data: Data
  derived: Derived
  sel: number | null
  onSelect: (i: number) => void
  /** alert lifecycle per cell id, for flagged rows */
  ackMap?: Record<string, 'open' | 'acknowledged'>
}

export function Schedule({ data, derived, sel, onSelect, ackMap = {} }: Props) {
  return (
    <div className="tp2-schedule">
      <h3>Schedule of Changes</h3>
      <table className="tp2-table">
        <thead>
          <tr><th>No.</th><th>Grid Reference</th><th>Locality (approx.)</th><th>Δ Cosine</th><th>σ</th><th>Disposition</th></tr>
        </thead>
        <tbody>
          {derived.order.slice(0, 10).map((ci, r) => {
            const c = data.cells[ci]
            return (
              <tr
                key={c.id}
                tabIndex={0}
                className={ci === sel ? 'sel' : undefined}
                onClick={() => onSelect(ci)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(ci) } }}
              >
                <td>{r + 1}</td>
                <td>{ref(c)}</td>
                <td className="loc">{c.loc ?? '—'}</td>
                <td>{fmt(c.d, 4)}</td>
                <td>{c.z >= 0 ? `+${fmt(c.z, 2)}` : fmt(c.z, 2)}</td>
                <td>{c.d <= data.threshold
                  ? <span className="tp2-stamp ok">Recorded</span>
                  : ackMap[c.id] === 'acknowledged'
                    ? <span className="tp2-stamp ok">Inspected</span>
                    : <span className="tp2-stamp">For Inspection</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

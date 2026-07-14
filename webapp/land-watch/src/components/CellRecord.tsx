import type { Data } from '../types'
import type { Derived } from '../lib'
import { fmt, ref, zstr } from '../lib'

interface Props {
  data: Data
  derived: Derived
  sel: number | null
  simOn: boolean
  onToggleSim: () => void
  onClear: () => void
  onSelect: (i: number) => void
  /** alert lifecycle for the selected cell (flagged cells only) */
  ackStatus?: 'open' | 'acknowledged'
  onAck?: (cellId: string) => void
}

export function CellRecord({ data, derived, sel, simOn, onToggleSim, onClear, onSelect, ackStatus = 'open', onAck }: Props) {
  return (
    <div className="tp2-box">
      <h5>Cell Record</h5>
      <div className="bd">
        {sel == null ? (
          <div className="rec-empty">Select a cell on the plate<br />or a row of the schedule.</div>
        ) : (() => {
          const c = data.cells[sel]
          const flagged = c.d > data.threshold
          return (
            <>
              <div className="rec-head">
                <span className="rec-id">{c.id}</span>
                {!flagged
                  ? <span className="tp2-stamp ok">Recorded</span>
                  : ackStatus === 'acknowledged'
                    ? <span className="tp2-stamp ok">Inspected</span>
                    : <span className="tp2-stamp">For Inspection</span>}
              </div>
              <div className="rec-line">{ref(c)}</div>
              {c.loc && <div className="rec-loc">≈ {c.loc}</div>}
              <div className="rec-line mut">Δ {fmt(c.d, 4)} · {zstr(c)} · rank {derived.rank[sel]} of {data.cells.length}</div>
              <div className="rec-btns">
                <button className="tp2-btn pri" onClick={onToggleSim}>
                  {simOn ? 'Hide similar' : `Find similar · ${data.years[1]}`}
                </button>
                {flagged && ackStatus === 'open' && onAck && (
                  <button className="tp2-btn" onClick={() => onAck(c.id)}>Acknowledge</button>
                )}
                <button className="tp2-btn" onClick={onClear}>Clear</button>
              </div>
              {simOn && (
                <div className="sim-list">
                  <div className="sim-h">Most similar cells · cosine</div>
                  {data.topk[sel].map(([j, s], k) => (
                    <button
                      key={data.cells[j].id} className="sim-row" onClick={() => onSelect(j)}
                      aria-label={`similar cell ${data.cells[j].id}, cosine ${fmt(s, 3)}, rank ${k + 1}`}
                    >
                      <span className="rk">{k + 1}</span>
                      <span className="sid">{data.cells[j].id}</span>
                      <span className="ref">{fmt(s, 3)}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )
        })()}
      </div>
    </div>
  )
}

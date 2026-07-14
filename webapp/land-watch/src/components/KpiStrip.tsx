import type { Data } from '../types'
import type { Derived } from '../lib'
import { fmt, zstr } from '../lib'

export function KpiStrip({ data, derived }: { data: Data; derived: Derived }) {
  const top = data.cells[derived.order[0]]
  return (
    <div className="tp2-kpis">
      <div className="tp2-kpi"><div className="l">Cells surveyed</div><div className="v tn">{data.cells.length}</div></div>
      <div className="tp2-kpi"><div className="l">Flagged &gt; +2σ</div><div className="v rd tn">{derived.flagged.length}</div></div>
      <div className="tp2-kpi"><div className="l">Mean Δ · σ</div><div className="v tn">{fmt(data.mean, 4)}<small>{fmt(data.sd, 4)}</small></div></div>
      <div className="tp2-kpi"><div className="l">Greatest Δ · {top.id}</div><div className="v tn">{fmt(top.d, 4)}<small>{zstr(top)}</small></div></div>
      <div className="tp2-kpi"><div className="l">Threshold +2σ</div><div className="v tn">{fmt(data.threshold, 4)}</div></div>
    </div>
  )
}

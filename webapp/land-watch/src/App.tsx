import { useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Data } from './types'
import { AOI_ID, ackAlert, type AlertRow } from './api'
import { derive } from './lib'
import { Sidebar } from './components/Sidebar'
import { KpiStrip } from './components/KpiStrip'
import { ChangeMap } from './components/ChangeMap'
import { CellRecord } from './components/CellRecord'
import { TrendChart, HistChart } from './components/Charts'
import { Schedule } from './components/Schedule'

type Mode = 'auto' | 'day' | 'night'

function applyTheme(mode: Mode) {
  const root = document.documentElement
  if (mode === 'day') root.setAttribute('data-theme', 'light')
  else if (mode === 'night') root.setAttribute('data-theme', 'dark')
  else root.removeAttribute('data-theme')
}

function initialMode(): Mode {
  const q = new URLSearchParams(window.location.search).get('theme')
  if (q === 'auto' || q === 'day' || q === 'night') return q
  try {
    const s = localStorage.getItem('prahari-theme')
    if (s === 'auto' || s === 'day' || s === 'night') return s
  } catch { /* private mode */ }
  return 'auto'
}

interface AppProps {
  data: Data
  live?: boolean
  initialAlerts?: Record<string, AlertRow>
}

export default function App({ data, live = false, initialAlerts = {} }: AppProps) {
  const derived = useMemo(() => derive(data), [data])
  const [alerts, setAlerts] = useState(initialAlerts)

  const onAck = live
    ? async (cellId: string) => {
        const row = await ackAlert(AOI_ID, cellId).catch(() => null)
        if (row) setAlerts(m => ({ ...m, [cellId]: row }))
      }
    : undefined
  const ackStatus = (cellId: string) => alerts[cellId]?.status ?? 'open'

  const [sel, setSel] = useState<number | null>(() => {
    const id = new URLSearchParams(window.location.search).get('sel')
    const i = data.cells.findIndex(c => c.id === id)
    return i >= 0 ? i : null
  })
  const [simOn, setSimOn] = useState(() =>
    sel != null && new URLSearchParams(window.location.search).get('sim') === '1')
  const [mode, setMode] = useState<Mode>(initialMode)

  useEffect(() => {
    applyTheme(mode)
    try { localStorage.setItem('prahari-theme', mode) } catch { /* private mode */ }
  }, [mode])

  // Full-page cross-fade keeps the whole plate in sync during a theme flip;
  // unsupported browsers and reduced-motion users switch instantly.
  const switchMode = (m: Mode) => {
    const apply = () => { flushSync(() => setMode(m)); applyTheme(m) }
    const svt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (typeof svt === 'function' && !reduceMotion) svt.call(document, apply)
    else apply()
  }

  const select = (i: number) => { setSel(i); setSimOn(false) }

  return (
    <div className="m-tp2">
      <div className="shell">
        <div className="plate-scroll"><div className="tp2-plate"><div className="tp2-frame"><div className="tp2-grid">
          <Sidebar flagged={derived.flagged.length} />
          <div className="tp2-main">
            <div className="tp2-titleblock">
              <div>
                <div className="name">Register of Changes</div>
                <div className="sub">
                  Survey of June {data.years[0]} compared with June {data.years[1]} · {data.aoi} · {data.cells.length} cells of 2560 m
                </div>
              </div>
              <div className="tp2-tbright">
                <div className="tp2-modes" role="group" aria-label="Plate theme">
                  {(['auto', 'day', 'night'] as const).map(m => (
                    <button key={m} className="tp2-mode" aria-pressed={mode === m} onClick={() => switchMode(m)}>
                      {m.toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="tp2-sheetno"><b>SHEET 57 H</b>Watchlist · Bengaluru NE pilot</div>
              </div>
            </div>

            <KpiStrip data={data} derived={derived} />

            <div className="tp2-row">
              <div>
                <ChangeMap data={data} derived={derived} sel={sel} simOn={simOn} onSelect={select} />
                <div className="tp2-legendstrip">
                  <span>Δ {derived.dmin.toFixed(2)}</span>
                  <span className="chips">{[0, 1, 2, 3, 4, 5, 6, 7].map(q => <i key={q} className={`lq${q}`} />)}</span>
                  <span>{derived.dmax.toFixed(2)}</span>
                  <span className="fl" /><span>flagged for inspection</span>
                  <span className="sm" /><span>similar to selected</span>
                  <span style={{ marginLeft: 'auto' }}>
                    {Math.min(...data.cells.map(c => c.lon)).toFixed(2)}–{Math.max(...data.cells.map(c => c.lon)).toFixed(2)} E ·{' '}
                    {Math.min(...data.cells.map(c => c.lat)).toFixed(2)}–{Math.max(...data.cells.map(c => c.lat)).toFixed(2)} N
                  </span>
                </div>
                <p className="tp2-margin-note">
                  Cells marked stronger have moved further in embedding space between the two surveys.
                  Click any cell for its record, then <b>find similar</b> to sweep the quadrant for look-alikes. Hover for a quick readout.
                </p>
                <div className="tp2-charts">
                  <div className="tp2-box">
                    <h5>Change by Month</h5>
                    <div className="bd"><TrendChart /></div>
                    <div className="foot-note">Mean change against the June {data.years[0]} baseline; curve illustrative until rolling ingest.</div>
                  </div>
                  <div className="tp2-box">
                    <h5>Distribution of Δ</h5>
                    <div className="bd"><HistChart cells={data.cells} threshold={data.threshold} /></div>
                    <div className="foot-note">All cells in bins of 0.05; red bins lie beyond the flag threshold.</div>
                  </div>
                </div>
              </div>
              <div>
                <CellRecord
                  data={data} derived={derived} sel={sel} simOn={simOn}
                  onToggleSim={() => setSimOn(v => !v)}
                  onClear={() => { setSel(null); setSimOn(false) }}
                  onSelect={select}
                  ackStatus={sel != null ? ackStatus(data.cells[sel].id) : 'open'}
                  onAck={onAck}
                />
              </div>
            </div>

            <Schedule
              data={data} derived={derived} sel={sel} onSelect={select}
              ackMap={Object.fromEntries(Object.entries(alerts).map(([id, a]) => [id, a.status]))}
            />
          </div>
        </div></div></div></div>
      </div>
      <p className="plate-foot">
        {live ? 'LIVE API' : 'OFFLINE SNAPSHOT'} · PROOF OF CONCEPT · LGND CLAY v1.5 OPEN EMBEDDINGS (CC-BY 4.0) · SIMILARITY = COSINE OVER 1024-D VECTORS
      </p>
    </div>
  )
}

import { useEffect, useState } from 'react'
import type { Data } from './types'
import { AOI_ID, fetchAlerts, fetchDashboard, type AlertRow } from './api'
import App from './App'
import { DATA } from './data'

interface Loaded {
  data: Data
  live: boolean
  alerts: Record<string, AlertRow>
}

/** Loads from the live API; falls back to the baked snapshot (single-file build). */
export function Root() {
  const [state, setState] = useState<Loaded | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [data, alerts] = await Promise.all([fetchDashboard(AOI_ID), fetchAlerts(AOI_ID)])
        if (!cancelled) setState({ data, live: true, alerts: Object.fromEntries(alerts.map(a => [a.cell_id, a])) })
      } catch {
        if (!cancelled) setState({ data: DATA, live: false, alerts: {} })
      }
    })()
    return () => { cancelled = true }
  }, [])

  if (!state) return <div className="m-tp2 boot">LOADING PLATE …</div>
  return <App data={state.data} live={state.live} initialAlerts={state.alerts} />
}

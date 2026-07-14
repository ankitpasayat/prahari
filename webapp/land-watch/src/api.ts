import type { Data } from './types'

export const AOI_ID = 'bengaluru-ne'
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

export interface AlertRow {
  cell_id: string
  status: 'open' | 'acknowledged'
  ack_at: string | null
  note?: string | null
}

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}${path}`)
  if (!r.ok) throw new Error(`${r.status} ${path}`)
  return r.json() as Promise<T>
}

export const fetchDashboard = (aoi: string) => get<Data>(`/api/v1/aois/${aoi}/dashboard`)
export const fetchAlerts = (aoi: string) => get<AlertRow[]>(`/api/v1/aois/${aoi}/alerts`)

export async function ackAlert(aoi: string, cellId: string, note?: string): Promise<AlertRow> {
  const r = await fetch(`/api/v1/aois/${aoi}/alerts/${cellId}/ack`.replace(/^/, BASE), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note: note ?? null }),
  })
  if (!r.ok) throw new Error(`${r.status} ack ${cellId}`)
  return r.json() as Promise<AlertRow>
}

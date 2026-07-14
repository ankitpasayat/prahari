import type { Cell, Data } from './types'

export const fmt = (v: number, p: number) => v.toFixed(p)
export const ref = (c: Cell) => `${fmt(c.lat, 4)} N · ${fmt(c.lon, 4)} E`
export const zstr = (c: Cell) => `${c.z >= 0 ? '+' : ''}${fmt(c.z, 2)}σ`

export interface Derived {
  /** cell indices sorted by change score, highest first */
  order: number[]
  /** 1-based rank per cell index */
  rank: number[]
  flagged: number[]
  dmin: number
  dmax: number
}

export function derive(data: Data): Derived {
  const order = data.cells.map((_, i) => i).sort((a, b) => data.cells[b].d - data.cells[a].d)
  const rank: number[] = []
  order.forEach((ci, r) => (rank[ci] = r + 1))
  const flagged = data.cells.flatMap((c, i) => (c.d > data.threshold ? [i] : []))
  const ds = data.cells.map(c => c.d)
  return { order, rank, flagged, dmin: Math.min(...ds), dmax: Math.max(...ds) }
}

/** Ramp bucket 0..7 for a change score. */
export function bucket(d: number, dmin: number, dmax: number): number {
  const t = Math.pow((d - dmin) / (dmax - dmin), 0.72)
  return Math.min(7, Math.floor(t * 8))
}

export function histBins(cells: Cell[], bin = 0.05): number[] {
  const dmax = Math.max(...cells.map(c => c.d))
  const nb = Math.ceil((dmax + 1e-9) / bin)
  const bins = new Array(nb).fill(0)
  cells.forEach(c => bins[Math.min(Math.floor(c.d / bin), nb - 1)]++)
  return bins
}

/** MajorTOM cells are square, 2560 m; degree sizes at Bengaluru's latitude. */
const CELL_LON = 0.0234
const CELL_LAT = 0.0231

export interface MapGeometry {
  W: number
  H: number
  cw: number
  ch: number
  gap: number
  minLon: number
  maxLon: number
  minLat: number
  maxLat: number
  x: (lon: number) => number
  y: (lat: number) => number
}

export function mapGeometry(cells: Cell[], W = 1000, gap = 2.5): MapGeometry {
  const lons = cells.map(c => c.lon)
  const lats = cells.map(c => c.lat)
  const minLon = Math.min(...lons), maxLon = Math.max(...lons)
  const minLat = Math.min(...lats), maxLat = Math.max(...lats)
  const sx = W / (maxLon - minLon + CELL_LON)
  const H = Math.round((maxLat - minLat + CELL_LAT) * sx) // true aspect
  const sy = H / (maxLat - minLat + CELL_LAT)
  return {
    W, H, gap,
    cw: CELL_LON * sx - gap,
    ch: CELL_LAT * sy - gap,
    minLon, maxLon, minLat, maxLat,
    x: lon => (lon - minLon) * sx + gap / 2,
    y: lat => (maxLat - lat) * sy + gap / 2,
  }
}

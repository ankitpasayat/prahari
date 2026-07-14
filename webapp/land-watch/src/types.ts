export interface Cell {
  id: string
  lon: number
  lat: number
  /** cosine distance 2024 -> 2025 */
  d: number
  /** standard deviations from the AOI mean */
  z: number
  /** approximate locality, only where known */
  loc?: string
}

/** [cell index, cosine similarity], most similar first */
export type SimEntry = [number, number]

export interface Data {
  aoi: string
  grid: string
  years: [number, number]
  mean: number
  sd: number
  threshold: number
  cells: Cell[]
  topk: SimEntry[][]
}

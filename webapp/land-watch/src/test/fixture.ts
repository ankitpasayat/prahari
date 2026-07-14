import type { Data } from '../types'

/** Four-cell fixture: cell aaaa flagged (d > threshold), others in band. */
export const FIXTURE: Data = {
  aoi: 'Test Quadrant',
  grid: 'MajorTOM 2560 m',
  years: [2024, 2025],
  mean: 0.26,
  sd: 0.12,
  threshold: 0.5,
  cells: [
    { id: 'aaaaaaaa', lon: 77.42, lat: 12.82, d: 0.6, z: 2.83, loc: 'Alpha Town' },
    { id: 'bbbbbbbb', lon: 77.45, lat: 12.85, d: 0.3, z: 0.33 },
    { id: 'cccccccc', lon: 77.48, lat: 12.88, d: 0.1, z: -1.33 },
    { id: 'dddddddd', lon: 77.51, lat: 12.91, d: 0.05, z: -1.75 },
  ],
  topk: [
    [[1, 0.91], [2, 0.72]],
    [[0, 0.91], [3, 0.65]],
    [[3, 0.88], [0, 0.72]],
    [[2, 0.88], [1, 0.65]],
  ],
}

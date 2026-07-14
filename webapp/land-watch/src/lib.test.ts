import { describe, expect, it } from 'vitest'
import { bucket, derive, fmt, histBins, mapGeometry, ref, zstr } from './lib'
import { FIXTURE } from './test/fixture'

describe('formatting', () => {
  it('formats grid references and sigma strings', () => {
    expect(ref(FIXTURE.cells[0])).toBe('12.8200 N · 77.4200 E')
    expect(zstr(FIXTURE.cells[0])).toBe('+2.83σ')
    expect(zstr(FIXTURE.cells[2])).toBe('-1.33σ')
    expect(fmt(0.5, 4)).toBe('0.5000')
  })
})

describe('derive', () => {
  const d = derive(FIXTURE)

  it('orders cells by change score, highest first', () => {
    expect(d.order).toEqual([0, 1, 2, 3])
    expect(d.rank[0]).toBe(1)
    expect(d.rank[3]).toBe(4)
  })

  it('flags exactly the cells above threshold', () => {
    expect(d.flagged).toEqual([0])
  })

  it('exposes the score extent', () => {
    expect(d.dmin).toBe(0.05)
    expect(d.dmax).toBe(0.6)
  })
})

describe('bucket', () => {
  it('maps the extent to buckets 0..7 monotonically', () => {
    expect(bucket(0.05, 0.05, 0.6)).toBe(0)
    expect(bucket(0.6, 0.05, 0.6)).toBe(7)
    const mid = bucket(0.3, 0.05, 0.6)
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(7)
  })
})

describe('histBins', () => {
  it('bins every cell exactly once', () => {
    const bins = histBins(FIXTURE.cells, 0.05)
    expect(bins.reduce((a, b) => a + b, 0)).toBe(FIXTURE.cells.length)
    expect(bins.length).toBe(13) // a cell at exactly dmax=0.6 falls in bin [0.60, 0.65)
  })
})

describe('mapGeometry', () => {
  const g = mapGeometry(FIXTURE.cells)

  it('keeps near-square cells (they are square in metres, not degrees)', () => {
    expect(Math.abs(g.cw - g.ch) / g.cw).toBeLessThan(0.02)
  })

  it('places west/north cells before east/south ones', () => {
    expect(g.x(77.42)).toBeLessThan(g.x(77.51))
    expect(g.y(12.91)).toBeLessThan(g.y(12.82)) // higher latitude sits higher on the plate
  })

  it('keeps all cells inside the viewBox', () => {
    for (const c of FIXTURE.cells) {
      expect(g.x(c.lon)).toBeGreaterThanOrEqual(0)
      expect(g.x(c.lon) + g.cw).toBeLessThanOrEqual(g.W)
      expect(g.y(c.lat)).toBeGreaterThanOrEqual(0)
      expect(g.y(c.lat) + g.ch).toBeLessThanOrEqual(g.H)
    }
  })
})

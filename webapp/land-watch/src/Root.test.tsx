import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Root } from './Root'
import { FIXTURE } from './test/fixture'

// The baked snapshot (webapp/src/data.ts) is generated and gitignored, so
// tests must not depend on it — mock it with the fixture.
vi.mock('./data', async () => {
  const { FIXTURE } = await import('./test/fixture')
  return { DATA: FIXTURE }
})

const jsonResponse = (body: unknown) =>
  Promise.resolve({ ok: true, json: () => Promise.resolve(body) } as Response)

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Root', () => {
  it('renders live data with the LIVE API marker when the API responds', async () => {
    vi.stubGlobal('fetch', vi.fn((url: RequestInfo | URL) => {
      if (String(url).includes('/dashboard')) return jsonResponse(FIXTURE)
      if (String(url).includes('/alerts')) return jsonResponse([{ cell_id: 'aaaaaaaa', status: 'open', ack_at: null }])
      return Promise.reject(new Error(`unexpected url ${url}`))
    }))
    render(<Root />)
    expect(await screen.findByText(/LIVE API/)).toBeInTheDocument()
  })

  it('falls back to the baked snapshot with the OFFLINE marker when the API is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('no server'))))
    render(<Root />)
    expect(await screen.findByText(/OFFLINE SNAPSHOT/)).toBeInTheDocument()
  })
})

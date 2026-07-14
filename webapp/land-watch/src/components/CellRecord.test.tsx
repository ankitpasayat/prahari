import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CellRecord } from './CellRecord'
import { derive } from '../lib'
import { FIXTURE } from '../test/fixture'

const noop = () => {}

function renderRecord(over: Partial<Parameters<typeof CellRecord>[0]> = {}) {
  return render(
    <CellRecord
      data={FIXTURE} derived={derive(FIXTURE)}
      sel={null} simOn={false}
      onToggleSim={noop} onClear={noop} onSelect={noop}
      {...over}
    />,
  )
}

describe('CellRecord', () => {
  it('shows the empty prompt when nothing is selected', () => {
    renderRecord()
    expect(screen.getByText(/select a cell on the plate/i)).toBeInTheDocument()
  })

  it('shows id, locality, rank and an inspection stamp for a flagged cell', () => {
    renderRecord({ sel: 0 })
    expect(screen.getByText('aaaaaaaa')).toBeInTheDocument()
    expect(screen.getByText('For Inspection')).toBeInTheDocument()
    expect(screen.getByText(/≈ Alpha Town/)).toBeInTheDocument()
    expect(screen.getByText(/rank 1 of 4/)).toBeInTheDocument()
  })

  it('shows a Recorded stamp for an in-band cell', () => {
    renderRecord({ sel: 2 })
    expect(screen.getByText('Recorded')).toBeInTheDocument()
  })

  it('toggles similarity via the primary button', async () => {
    const onToggleSim = vi.fn()
    renderRecord({ sel: 0, onToggleSim })
    await userEvent.click(screen.getByRole('button', { name: /find similar/i }))
    expect(onToggleSim).toHaveBeenCalledOnce()
  })

  it('lists top-K neighbours with scores and selects on click', async () => {
    const onSelect = vi.fn()
    renderRecord({ sel: 0, simOn: true, onSelect })
    expect(screen.getByText('0.910')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /bbbbbbbb/ }))
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('clears the selection', async () => {
    const onClear = vi.fn()
    renderRecord({ sel: 0, onClear })
    await userEvent.click(screen.getByRole('button', { name: /clear/i }))
    expect(onClear).toHaveBeenCalledOnce()
  })

  it('offers Acknowledge for an open flagged alert and reports the cell id', async () => {
    const onAck = vi.fn()
    renderRecord({ sel: 0, ackStatus: 'open', onAck })
    await userEvent.click(screen.getByRole('button', { name: /acknowledge/i }))
    expect(onAck).toHaveBeenCalledWith('aaaaaaaa')
  })

  it('shows the Inspected stamp and no Acknowledge button once acknowledged', () => {
    renderRecord({ sel: 0, ackStatus: 'acknowledged', onAck: vi.fn() })
    expect(screen.getByText('Inspected')).toBeInTheDocument()
    expect(screen.queryByText('For Inspection')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /acknowledge/i })).not.toBeInTheDocument()
  })

  it('hides Acknowledge entirely when offline (no onAck)', () => {
    renderRecord({ sel: 0, ackStatus: 'open' })
    expect(screen.queryByRole('button', { name: /acknowledge/i })).not.toBeInTheDocument()
  })
})

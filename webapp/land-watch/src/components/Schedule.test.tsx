import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Schedule } from './Schedule'
import { derive } from '../lib'
import { FIXTURE } from '../test/fixture'

function renderSchedule(over: Partial<Parameters<typeof Schedule>[0]> = {}) {
  return render(
    <Schedule data={FIXTURE} derived={derive(FIXTURE)} sel={null} onSelect={() => {}} {...over} />,
  )
}

describe('Schedule', () => {
  it('lists cells ranked by change score, highest first', () => {
    renderSchedule()
    const rows = screen.getAllByRole('row').slice(1) // drop header
    expect(rows).toHaveLength(4)
    expect(within(rows[0]).getByText('0.6000')).toBeInTheDocument()
    expect(within(rows[0]).getByText('Alpha Town')).toBeInTheDocument()
    expect(within(rows[3]).getByText('0.0500')).toBeInTheDocument()
  })

  it('stamps flagged rows For Inspection and in-band rows Recorded', () => {
    renderSchedule()
    expect(screen.getAllByText('For Inspection')).toHaveLength(1)
    expect(screen.getAllByText('Recorded')).toHaveLength(3)
  })

  it('shows an em-dash where locality is unknown', () => {
    renderSchedule()
    expect(screen.getAllByText('—')).toHaveLength(3)
  })

  it('selects the clicked row by cell index', async () => {
    const onSelect = vi.fn()
    renderSchedule({ onSelect })
    await userEvent.click(screen.getByText('0.3000'))
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('marks the selected row', () => {
    renderSchedule({ sel: 0 })
    const rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]).toHaveClass('sel')
    expect(rows[1]).not.toHaveClass('sel')
  })

  it('stamps acknowledged flagged rows as Inspected', () => {
    renderSchedule({ ackMap: { aaaaaaaa: 'acknowledged' } })
    expect(screen.getByText('Inspected')).toBeInTheDocument()
    expect(screen.queryByText('For Inspection')).not.toBeInTheDocument()
  })
})

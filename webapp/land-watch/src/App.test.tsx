import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { FIXTURE } from './test/fixture'

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  document.documentElement.removeAttribute('data-theme')
  localStorage.clear()
})

describe('App interaction', () => {
  it('renders KPIs from data and starts with the empty record', () => {
    render(<App data={FIXTURE} />)
    expect(screen.getByText('Cells surveyed')).toBeInTheDocument()
    expect(screen.getByText(/select a cell on the plate/i)).toBeInTheDocument()
  })

  it('click cell -> record opens -> find similar -> neighbour list appears', async () => {
    render(<App data={FIXTURE} />)
    await userEvent.click(screen.getByRole('button', { name: 'cell aaaaaaaa' }))
    expect(screen.getByText(/rank 1 of 4/)).toBeInTheDocument()  // record opened
    // stamp appears in both the record and the schedule row — by design
    expect(screen.getAllByText('For Inspection')).toHaveLength(2)

    await userEvent.click(screen.getByRole('button', { name: /find similar/i }))
    expect(screen.getByText(/most similar cells/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /similar cell bbbbbbbb, cosine 0\.910/ })).toBeInTheDocument()

    // selecting a neighbour moves the record and closes the similarity sweep
    await userEvent.click(screen.getByRole('button', { name: /similar cell bbbbbbbb/ }))
    expect(screen.queryByText(/most similar cells/i)).not.toBeInTheDocument()
    expect(screen.getByText(/rank 2 of 4/)).toBeInTheDocument()
  })

  it('deep links select a cell and open similarity', () => {
    window.history.replaceState(null, '', '/?sel=aaaaaaaa&sim=1')
    render(<App data={FIXTURE} />)
    expect(screen.getByText(/most similar cells/i)).toBeInTheDocument()
  })

  it('theme buttons stamp data-theme on the root element', async () => {
    render(<App data={FIXTURE} />)
    await userEvent.click(screen.getByRole('button', { name: 'NIGHT' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    await userEvent.click(screen.getByRole('button', { name: 'DAY' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    await userEvent.click(screen.getByRole('button', { name: 'AUTO' }))
    expect(document.documentElement).not.toHaveAttribute('data-theme')
  })
})

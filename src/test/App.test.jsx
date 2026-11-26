import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('application navigation', () => {
  it('renders the dashboard route', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: 'Library dashboard' }),
    ).toBeInTheDocument()
  })

  it('navigates to books', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('link', { name: 'Books' }))
    expect(screen.getByRole('heading', { name: 'Books' })).toBeInTheDocument()
  })

  it('explains why a category with linked books cannot be deleted without a browser alert', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('link', { name: 'Categories' }))
    await user.click(await screen.findByRole('button', { name: 'Delete Fiction' }))
    expect(await screen.findByRole('status')).toHaveTextContent(/assigned to 1 book/i)
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('applies the selected theme immediately', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('link', { name: 'Settings' }))
    await user.selectOptions(await screen.findByLabelText('Appearance'), 'dark')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  })
})

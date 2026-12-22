import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Checkbox from './Checkbox'

describe('Checkbox', () => {
  it('can be toggled and reports the change accessibly', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(<Checkbox aria-label='Lembrar-me' onChange={handleChange} />)

    const checkbox = screen.getByRole('checkbox', { name: 'Lembrar-me' })
    expect(checkbox).not.toBeChecked()

    await user.click(checkbox)

    expect(checkbox).toBeChecked()
    expect(handleChange).toHaveBeenCalledOnce()
  })
})
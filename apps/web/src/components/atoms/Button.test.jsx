import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Button from './Button'

describe('Button', () => {
  it('exposes its label and handles activation', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()

    render(<Button onClick={handleClick}>Continuar</Button>)

    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(handleClick).toHaveBeenCalledOnce()
  })

  it('does not activate while disabled', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()

    render(
      <Button disabled onClick={handleClick}>
        Continuar
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Continuar' })
    await user.click(button)

    expect(button).toBeDisabled()
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('supports a transparent presentation for secondary actions', () => {
    render(
      <Button variant='ghost'>
        Github
      </Button>,
    )

    expect(screen.getByRole('button', { name: 'Github' })).toHaveClass(
      'bg-transparent',
    )
  })
})
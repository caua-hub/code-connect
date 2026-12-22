import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import RememberRecoveryRow from './RememberRecoveryRow'

describe('RememberRecoveryRow', () => {
  it('toggles the remember option and exposes recovery as an action', async () => {
    const user = userEvent.setup()
    const onRecovery = vi.fn()

    render(
      <RememberRecoveryRow
        onRecovery={onRecovery}
        recoveryLabel='Esqueci a senha'
        rememberId='remember'
        rememberLabel='Lembrar-me'
      />,
    )

    const checkbox = screen.getByRole('checkbox', { name: 'Lembrar-me' })
    await user.click(checkbox)
    await user.click(screen.getByRole('button', { name: 'Esqueci a senha' }))

    expect(checkbox).toBeChecked()
    expect(onRecovery).toHaveBeenCalledOnce()
  })
})
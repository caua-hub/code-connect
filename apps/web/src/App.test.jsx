import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App', () => {
  it('shows the configured login UI without making authentication requests', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    try {
      render(<App />)

      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'Email ou usuário' })).toBeRequired()
      expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
      expect(screen.getByRole('checkbox', { name: 'Lembrar-me' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Google' })).toBeInTheDocument()
      expect(screen.queryByRole('link')).not.toBeInTheDocument()

      await user.type(screen.getByRole('textbox', { name: 'Email ou usuário' }), 'dev')
      await user.type(screen.getByLabelText('Senha'), 'senha-local')
      await user.click(screen.getByRole('button', { name: 'Login' }))
      await user.click(screen.getByRole('button', { name: 'Github' }))
      await user.click(screen.getByRole('button', { name: 'Google' }))

      expect(fetchMock).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
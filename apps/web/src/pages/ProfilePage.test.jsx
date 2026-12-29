import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../providers/AuthContext'
import ProfilePage from './ProfilePage'

function renderProfilePage(overrides = {}, onLogout = vi.fn()) {
  const value = {
    accessToken: 'access-token',
    isSessionLoading: false,
    profile: { id: 'user-id', name: 'Morgan', email: 'morgan@example.com' },
    profileError: '',
    refreshProfile: vi.fn(),
    ...overrides,
  }

  render(
    <AuthContext.Provider value={value}>
      <ProfilePage onLogout={onLogout} />
    </AuthContext.Provider>,
  )

  return { onLogout, ...value }
}

describe('ProfilePage', () => {
  it('confirms the login with the authenticated user name and lets the user end the local session', () => {
    const { onLogout } = renderProfilePage()

    expect(screen.getByRole('heading', { name: 'Olá, Morgan!' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Login realizado com sucesso.')
    fireEvent.click(screen.getByRole('button', { name: 'Encerrar sessão' }))
    expect(onLogout).toHaveBeenCalledOnce()
  })

  it('shows loading and authorization failure states without exposing profile data', () => {
    renderProfilePage({ isSessionLoading: true, profile: null })
    expect(screen.getByRole('status')).toHaveTextContent('Carregando perfil...')
    expect(screen.queryByText('Morgan')).not.toBeInTheDocument()
  })

  it('offers retry for a profile request failure', () => {
    const refreshProfile = vi.fn()
    renderProfilePage({
      profile: null,
      profileError: 'A API está indisponível.',
      refreshProfile,
    })

    expect(screen.getByRole('alert')).toHaveTextContent('A API está indisponível.')
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(refreshProfile).toHaveBeenCalledOnce()
  })
})
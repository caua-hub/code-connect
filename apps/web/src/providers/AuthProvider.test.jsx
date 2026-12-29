import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './useAuth'

function AuthActions() {
  const { accessToken, error, login, register } = useAuth()

  return (
    <>
      <button onClick={() => login({ email: 'person@example.com', password: 'StrongPass123' }).catch(() => {})}>
        Login
      </button>
      <button onClick={() => register({ name: 'Morgan', email: 'person@example.com', password: 'StrongPass123' }).catch(() => {})}>
        Cadastro
      </button>
      <output>{accessToken || 'Sem token'}</output>
      {error && <p role='alert'>{error}</p>}
    </>
  )
}

function jsonResponse(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body }
}

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('AuthProvider', () => {
  it('stores the returned access token for the current tab by default', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ accessToken: 'provider-token', tokenType: 'Bearer', expiresIn: 3600 })),
    )

    render(
      <AuthProvider>
        <AuthActions />
      </AuthProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByText('provider-token')).toBeInTheDocument()
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBe('provider-token')
    expect(window.localStorage.getItem('code-connect.access-token')).toBeNull()
  })

  it('creates an account without setting an authenticated session', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ id: 'user-id', name: 'Morgan', email: 'person@example.com' }, 201),
    )
    vi.stubGlobal('fetch', fetchMock)

    render(
      <AuthProvider>
        <AuthActions />
      </AuthProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Cadastro' }))

    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Morgan', email: 'person@example.com', password: 'StrongPass123' }),
    })
    expect(screen.getByText('Sem token')).toBeInTheDocument()
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBeNull()
    expect(window.localStorage.getItem('code-connect.access-token')).toBeNull()
  })

  it('exposes backend authentication errors to consumers', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ detail: 'Credenciais inválidas.' }, 401)))

    render(
      <AuthProvider>
        <AuthActions />
      </AuthProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(screen.getByText('Sem token')).toBeInTheDocument()
  })
})
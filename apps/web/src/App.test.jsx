import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from './providers/AuthProvider'

function renderAtPath(path) {
  window.history.replaceState({}, '', path)
  return render(
    <AuthProvider>
      <App />
    </AuthProvider>,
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

describe('App', () => {
  it('shows the public community feed at the root route', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([{
      id: 'public-post',
      title: 'Projeto da comunidade',
      summary: 'Uma publicação que pode ser lida sem login.',
      thumbnailUrl: null,
      tags: ['React'],
      author: { id: 'author-id', name: 'Ana Costa' },
      likesCount: 2,
      commentsCount: 1,
    }]))
    vi.stubGlobal('fetch', fetchMock)

    renderAtPath('/')

    expect(await screen.findByText('Projeto da comunidade')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/posts?sort=recent', {
      method: 'GET',
      headers: {},
    })
  })

  it('redirects unauthenticated visitors away from the publication form', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderAtPath('/posts/new')

    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    await waitFor(() => expect(window.location.pathname).toBe('/login'))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('submits email and password and stores the token for the current tab by default', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ accessToken: 'session-token', tokenType: 'Bearer', expiresIn: 3600 }))
      .mockResolvedValueOnce(jsonResponse({ id: 'user-id', name: 'Morgan', email: 'dev@example.com' }))
      .mockResolvedValueOnce(jsonResponse([]))
    vi.stubGlobal('fetch', fetchMock)

    renderAtPath('/login')

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('type', 'email')
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeRequired()
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('checkbox', { name: 'Lembrar-me' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Google' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crie seu cadastro!' })).toHaveAttribute(
      'href',
      '/cadastro',
    )

    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'dev@example.com')
    await user.type(screen.getByLabelText('Senha'), 'StrongPass123')
    await user.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'dev@example.com', password: 'StrongPass123' }),
    })
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/users/me', {
      method: 'GET',
      headers: { Authorization: 'Bearer session-token' },
    })
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/posts?sort=recent', {
      method: 'GET',
      headers: { Authorization: 'Bearer session-token' },
    })
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBe('session-token')
    expect(window.localStorage.getItem('code-connect.access-token')).toBeNull()
    expect(await screen.findByRole('heading', { name: 'Projetos para descobrir' })).toBeInTheDocument()
  })

  it('stores the login token in local storage when remember me is selected', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ accessToken: 'remembered-token', tokenType: 'Bearer', expiresIn: 3600 }))
      .mockResolvedValueOnce(jsonResponse({ id: 'user-id', name: 'Morgan', email: 'dev@example.com' }))
      .mockResolvedValueOnce(jsonResponse([]))
    vi.stubGlobal(
      'fetch',
      fetchMock,
    )

    renderAtPath('/login')
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'dev@example.com')
    await user.type(screen.getByLabelText('Senha'), 'StrongPass123')
    await user.click(screen.getByRole('checkbox', { name: 'Lembrar-me' }))
    await user.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => expect(window.localStorage.getItem('code-connect.access-token')).toBe('remembered-token'))
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBeNull()
    expect(await screen.findByRole('heading', { name: 'Projetos para descobrir' })).toBeInTheDocument()
  })

  it('shows invalid credentials returned by the API', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ title: 'Unauthorized', detail: 'Credenciais inválidas.' }, 401)),
    )

    renderAtPath('/login')
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'dev@example.com')
    await user.type(screen.getByLabelText('Senha'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBeNull()
    expect(window.localStorage.getItem('code-connect.access-token')).toBeNull()
  })

  it('keeps the login page available at /login', () => {
    renderAtPath('/login')

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crie seu cadastro!' })).toHaveAttribute(
      'href',
      '/cadastro',
    )
  })

  it('restores a tab session, loads the profile with its bearer token and logs out locally', async () => {
    const user = userEvent.setup()
    window.sessionStorage.setItem('code-connect.access-token', 'restored-token')
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ id: 'restored-id', name: 'Morgan', email: 'morgan@example.com' }),
    )
    vi.stubGlobal('fetch', fetchMock)

    renderAtPath('/perfil')

    expect(await screen.findByRole('heading', { name: 'Olá, Morgan!' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/users/me', {
      method: 'GET',
      headers: { Authorization: 'Bearer restored-token' },
    })

    await user.click(screen.getByRole('button', { name: 'Encerrar sessão' }))

    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBeNull()
    expect(window.localStorage.getItem('code-connect.access-token')).toBeNull()
  })

  it('redirects to login and clears both storages when the stored token is unauthorized', async () => {
    window.localStorage.setItem('code-connect.access-token', 'expired-local-token')
    window.sessionStorage.setItem('code-connect.access-token', 'stale-tab-token')
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ title: 'Unauthorized', detail: 'Token inválido.' }, 401),
    )
    vi.stubGlobal('fetch', fetchMock)

    renderAtPath('/perfil')

    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
    expect(window.localStorage.getItem('code-connect.access-token')).toBeNull()
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBeNull()
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/users/me', {
      method: 'GET',
      headers: { Authorization: 'Bearer expired-local-token' },
    })
  })

  it('does not show a protected profile when no session exists', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderAtPath('/perfil')

    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.queryByText('user-id')).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('registers a user, shows success and navigates to login without authenticating automatically', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ id: 'user-id', name: 'Dev Exemplo', email: 'dev@example.com' }, 201),
    )
    vi.stubGlobal('fetch', fetchMock)

    renderAtPath('/cadastro')

    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nome' })).toBeRequired()
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Senha')).toBeRequired()
    expect(screen.queryByRole('checkbox', { name: 'Lembrar-me' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute(
      'href',
      '/login',
    )

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Dev Exemplo')
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'dev@example.com')
    await user.type(screen.getByLabelText('Senha'), 'StrongPass123')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(await screen.findByRole('status')).toHaveTextContent('Cadastro realizado com sucesso.')
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Dev Exemplo', email: 'dev@example.com', password: 'StrongPass123' }),
    })
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(window.sessionStorage.getItem('code-connect.access-token')).toBeNull()
    expect(window.localStorage.getItem('code-connect.access-token')).toBeNull()
  })
})
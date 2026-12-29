import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthApiError, getCurrentUser, login, register } from './authApi'

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: vi.fn().mockResolvedValue(body),
})

describe('authApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends login credentials as JSON and returns the token response', async () => {
    const tokenResponse = { accessToken: 'jwt-token', tokenType: 'Bearer', expiresIn: 3600 }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(tokenResponse)))

    await expect(login({ email: 'person@example.com', password: 'StrongPass123' })).resolves.toEqual(tokenResponse)

    expect(fetch).toHaveBeenCalledWith('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'person@example.com', password: 'StrongPass123' }),
    })
  })

  it('sends registration details to the API', async () => {
    const user = { name: 'Morgan', email: 'morgan@example.com', password: 'StrongPass123' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(user)))

    await expect(register(user)).resolves.toEqual(user)

    expect(fetch).toHaveBeenCalledWith('http://localhost:8080/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    })
  })

  it('uses the ProblemDetail detail for failed responses and preserves the HTTP status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ title: 'Unauthorized', detail: 'Credenciais inválidas.' }, 401)))

    await expect(login({ email: 'person@example.com', password: 'wrong' })).rejects.toMatchObject({
      name: 'AuthApiError',
      message: 'Credenciais inválidas.',
      status: 401,
    })
  })

  it('falls back to the ProblemDetail title when detail is absent', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ title: 'Bad Request' }, 400)))

    await expect(login({ email: 'not-an-email', password: 'secret' })).rejects.toMatchObject({
      message: 'Bad Request',
      status: 400,
    })
  })

  it('sends the bearer token when requesting the current user', async () => {
    const profile = { id: 'user-id', name: 'Morgan', email: 'morgan@example.com' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(profile)))

    await expect(getCurrentUser('jwt-token')).resolves.toEqual(profile)

    expect(fetch).toHaveBeenCalledWith('http://localhost:8080/api/users/me', {
      method: 'GET',
      headers: { Authorization: 'Bearer jwt-token' },
    })
  })

  it('reports a network failure with a consistent message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

    await expect(login({ email: 'person@example.com', password: 'secret' })).rejects.toBeInstanceOf(AuthApiError)
    await expect(login({ email: 'person@example.com', password: 'secret' })).rejects.toMatchObject({
      message: 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
      status: 0,
    })
  })
})
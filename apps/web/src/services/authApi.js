import { API_BASE_URL } from '../config/apiConfig'

export class AuthApiError extends Error {
  constructor(message, status, body) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.body = body
  }
}

const request = async (path, { method = 'GET', body, token } = {}) => {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  } catch {
    throw new AuthApiError('Não foi possível conectar à API. Verifique sua conexão e tente novamente.', 0)
  }

  let responseBody = null

  try {
    responseBody = await response.json()
  } catch {
    responseBody = null
  }

  if (!response.ok) {
    throw new AuthApiError(
      responseBody?.detail || responseBody?.title || 'Não foi possível concluir a solicitação.',
      response.status,
      responseBody,
    )
  }

  return responseBody
}

export const register = user => request('/api/users', { method: 'POST', body: user })

export const login = credentials => request('/api/auth/login', { method: 'POST', body: credentials })

export const getCurrentUser = token => request('/api/users/me', { token })
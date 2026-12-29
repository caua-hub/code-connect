import { API_BASE_URL } from '../config/apiConfig'

export class PostsApiError extends Error {
  constructor(message, status, body) {
    super(message)
    this.name = 'PostsApiError'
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
    throw new PostsApiError('Não foi possível conectar à API. Verifique sua conexão e tente novamente.', 0)
  }

  let responseBody = null

  try {
    responseBody = await response.json()
  } catch {
    responseBody = null
  }

  if (!response.ok) {
    throw new PostsApiError(
      responseBody?.detail || responseBody?.title || 'Não foi possível carregar as publicações.',
      response.status,
      responseBody,
    )
  }

  return responseBody
}

export function getPosts({ query = '', tag = '', sort = 'recent', token } = {}) {
  const search = new URLSearchParams()
  if (query.trim()) search.set('query', query.trim())
  if (tag) search.set('tag', tag)
  search.set('sort', sort)
  return request(`/api/posts?${search.toString()}`, { token })
}

export function getPost(postId, token) {
  return request(`/api/posts/${encodeURIComponent(postId)}`, { token })
}

export function createPost(post, token) {
  return request('/api/posts', { method: 'POST', body: post, token })
}

export function likePost(postId, token) {
  return request(`/api/posts/${encodeURIComponent(postId)}/likes`, { method: 'POST', token })
}

export function unlikePost(postId, token) {
  return request(`/api/posts/${encodeURIComponent(postId)}/likes`, { method: 'DELETE', token })
}

export function createComment(postId, content, token) {
  return request(`/api/posts/${encodeURIComponent(postId)}/comments`, {
    method: 'POST',
    body: { content },
    token,
  })
}
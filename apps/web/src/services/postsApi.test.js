import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createComment,
  createPost,
  getPost,
  getPosts,
  likePost,
  PostsApiError,
  unlikePost,
} from './postsApi'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('postsApi', () => {
  it('sends full-text, tag and sort filters with the optional bearer token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] })
    vi.stubGlobal('fetch', fetchMock)

    await getPosts({ query: ' Dashboard ', tag: 'React', sort: 'relevant', token: 'access-token' })

    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/posts?query=Dashboard&tag=React&sort=relevant', {
      method: 'GET',
      headers: { Authorization: 'Bearer access-token' },
    })
  })

  it('loads details using an encoded id and reports API failures', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'post/1' }) })
      .mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: 'Post not found.' }) })
    vi.stubGlobal('fetch', fetchMock)

    await expect(getPost('post/1')).resolves.toEqual({ id: 'post/1' })
    expect(fetchMock).toHaveBeenNthCalledWith(1, 'http://localhost:8080/api/posts/post%2F1', {
      method: 'GET',
      headers: {},
    })
    await expect(getPost('missing')).rejects.toBeInstanceOf(PostsApiError)
  })

  it('sends authenticated post, like and comment mutations to their resource routes', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'post-1' }) })
    vi.stubGlobal('fetch', fetchMock)

    const newPost = { title: 'A project', tags: ['React'] }
    await createPost(newPost, 'session-token')
    await likePost('post-1', 'session-token')
    await unlikePost('post-1', 'session-token')
    await createComment('post-1', 'Looks great!', 'session-token')

    expect(fetchMock).toHaveBeenNthCalledWith(1, 'http://localhost:8080/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer session-token' },
      body: JSON.stringify(newPost),
    })
    expect(fetchMock).toHaveBeenNthCalledWith(2, 'http://localhost:8080/api/posts/post-1/likes', {
      method: 'POST',
      headers: { Authorization: 'Bearer session-token' },
    })
    expect(fetchMock).toHaveBeenNthCalledWith(3, 'http://localhost:8080/api/posts/post-1/likes', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer session-token' },
    })
    expect(fetchMock).toHaveBeenNthCalledWith(4, 'http://localhost:8080/api/posts/post-1/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer session-token' },
      body: JSON.stringify({ content: 'Looks great!' }),
    })
  })
})
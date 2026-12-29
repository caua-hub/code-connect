import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PostDetailPage from './PostDetailPage'
import { AuthContext } from '../providers/AuthContext'
import { createComment, getPost, likePost, unlikePost } from '../services/postsApi'

vi.mock('../services/postsApi', () => ({
  createComment: vi.fn(),
  getPost: vi.fn(),
  likePost: vi.fn(),
  unlikePost: vi.fn(),
}))

const post = {
  id: 'post-1',
  title: 'Projeto sem capa disponível',
  summary: 'Uma descrição clara do projeto.',
  content: 'O conteúdo completo da publicação.',
  thumbnailUrl: '/imagem-indisponivel.png',
  author: { id: 'author-1', name: 'Rafael Lima' },
  tags: ['Front-end'],
  createdAt: '2026-01-15T12:00:00Z',
  likesCount: 3,
  commentsCount: 1,
  likedByCurrentUser: false,
  comments: [{
    id: 'comment-1',
    content: 'Adorei esse projeto!',
    author: { id: 'author-2', name: 'Bia Martins' },
  }],
}

describe('PostDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
  it('loads the public post, comments and displays the thumbnail fallback on image failure', async () => {
    const onNavigate = vi.fn()
    getPost.mockResolvedValue(post)

    render(
      <AuthContext.Provider value={{ accessToken: null }}>
        <PostDetailPage onNavigate={onNavigate} postId='post-1' />
      </AuthContext.Provider>,
    )

    expect(await screen.findByRole('heading', { name: post.title })).toBeInTheDocument()
    expect(screen.getByText('O conteúdo completo da publicação.')).toBeInTheDocument()
    expect(screen.getByText('Adorei esse projeto!')).toBeInTheDocument()
    expect(getPost).toHaveBeenCalledWith('post-1', null)

    fireEvent.error(screen.getByRole('img', { name: `Capa de ${post.title}` }))
    expect(screen.getByRole('img', { name: 'Imagem de capa indisponível' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Entrar para curtir' }))
    expect(onNavigate).toHaveBeenCalledWith('/login')
    fireEvent.click(screen.getByRole('button', { name: 'Entrar para comentar' }))
    expect(onNavigate).toHaveBeenLastCalledWith('/login')
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao feed' }))
    expect(onNavigate).toHaveBeenCalledWith('/')
  })

  it('shows a loading state while the detail request is pending', () => {
    getPost.mockReturnValue(new Promise(() => {}))

    render(
      <AuthContext.Provider value={{ accessToken: null }}>
        <PostDetailPage onNavigate={vi.fn()} postId='post-1' />
      </AuthContext.Provider>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Carregando publicação')
  })

  it('updates likes and adds comments using the authenticated session', async () => {
    const user = userEvent.setup()
    const updatedPost = { ...post, comments: [], likesCount: 4, likedByCurrentUser: true }
    const newComment = {
      id: 'comment-2',
      content: 'Mais um comentário',
      author: { id: 'author-1', name: 'Rafael Lima' },
    }
    getPost.mockResolvedValue(post)
    likePost.mockResolvedValue(updatedPost)
    createComment.mockResolvedValue(newComment)
    unlikePost.mockResolvedValue({ ...updatedPost, comments: [], likesCount: 3, likedByCurrentUser: false })

    render(
      <AuthContext.Provider value={{ accessToken: 'session-token', logout: vi.fn() }}>
        <PostDetailPage onNavigate={vi.fn()} postId='post-1' />
      </AuthContext.Provider>,
    )

    await screen.findByRole('heading', { name: post.title })
    await user.click(screen.getByRole('button', { name: 'Curtir' }))
    expect(await screen.findByRole('button', { name: 'Descurtir' })).toHaveAttribute('aria-pressed', 'true')
    expect(likePost).toHaveBeenCalledWith('post-1', 'session-token')

    await user.type(screen.getByRole('textbox', { name: 'Escreva um comentário' }), 'Mais um comentário')
    await user.click(screen.getByRole('button', { name: 'Enviar comentário' }))
    expect(await screen.findByText('Mais um comentário')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Comentários (2)' })).toBeInTheDocument()
    expect(createComment).toHaveBeenCalledWith('post-1', 'Mais um comentário', 'session-token')

    await user.click(screen.getByRole('button', { name: 'Descurtir' }))
    expect(unlikePost).toHaveBeenCalledWith('post-1', 'session-token')
    expect(await screen.findByRole('button', { name: 'Curtir' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps the detail visible and reports an interaction failure', async () => {
    const user = userEvent.setup()
    getPost.mockResolvedValue(post)
    likePost.mockRejectedValue(new Error('Serviço temporariamente indisponível.'))

    render(
      <AuthContext.Provider value={{ accessToken: 'session-token', logout: vi.fn() }}>
        <PostDetailPage onNavigate={vi.fn()} postId='post-1' />
      </AuthContext.Provider>,
    )

    await screen.findByRole('heading', { name: post.title })
    await user.click(screen.getByRole('button', { name: 'Curtir' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Serviço temporariamente indisponível.')
    expect(screen.getByRole('heading', { name: post.title })).toBeInTheDocument()
  })
})
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FeedPage from './FeedPage'
import { AuthContext } from '../providers/AuthContext'
import { getPosts } from '../services/postsApi'

vi.mock('../services/postsApi', () => ({ getPosts: vi.fn() }))

const samplePost = {
  id: 'post-1',
  title: 'Interface acessível para a comunidade',
  summary: 'Um projeto com recursos fáceis de encontrar.',
  thumbnailUrl: null,
  author: { id: 'author-1', name: 'Ana Costa' },
  tags: ['React', 'Acessibilidade'],
  likesCount: 4,
  commentsCount: 2,
}

function renderFeed(onNavigate = vi.fn()) {
  return render(
    <AuthContext.Provider value={{ accessToken: null }}>
      <FeedPage onNavigate={onNavigate} />
    </AuthContext.Provider>,
  )
}

describe('FeedPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows loading and then renders posts with the no-thumbnail placeholder', async () => {
    let resolvePosts
    getPosts.mockReturnValue(new Promise(resolve => {
      resolvePosts = resolve
    }))

    renderFeed()

    expect(screen.getByRole('status')).toHaveTextContent('Carregando publicações')
    resolvePosts([samplePost])

    expect(await screen.findByText(samplePost.title)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Imagem de capa indisponível' })).toBeInTheDocument()
    expect(screen.getByText('Ana Costa')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Publicações' })).toHaveClass('grid-cols-1', 'sm:grid-cols-2')
  })

  it('sends submitted search, tag and relevance filters to the backend', async () => {
    const user = userEvent.setup()
    getPosts.mockResolvedValue([])

    renderFeed()
    await screen.findByText('Não encontramos publicações com esses filtros.')
    await user.click(screen.getByRole('button', { name: 'React' }))
    await user.click(screen.getByRole('button', { name: 'Relevantes' }))
    await user.type(screen.getByRole('searchbox', { name: 'Buscar publicações' }), 'dashboard')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    await waitFor(() => {
      expect(getPosts).toHaveBeenLastCalledWith({
        query: 'dashboard',
        tag: 'React',
        sort: 'relevant',
        token: null,
      })
    })
  })

  it('clears all active filters and retries a failed request', async () => {
    const user = userEvent.setup()
    getPosts.mockRejectedValueOnce(new Error('API indisponível'))
      .mockResolvedValueOnce([])

    renderFeed()
    expect(await screen.findByRole('alert')).toHaveTextContent('API indisponível')
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    await screen.findByText('Não encontramos publicações com esses filtros.')

    await user.click(screen.getByRole('button', { name: 'Acessibilidade' }))
    await user.click(screen.getByRole('button', { name: 'Relevantes' }))
    await user.type(screen.getByRole('searchbox', { name: 'Buscar publicações' }), 'busca ativa')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await waitFor(() => expect(getPosts).toHaveBeenLastCalledWith({
      query: 'busca ativa',
      tag: 'Acessibilidade',
      sort: 'relevant',
      token: null,
    }))

    await user.click(screen.getByRole('button', { name: 'Limpar tudo' }))
    await waitFor(() => expect(getPosts).toHaveBeenLastCalledWith({
      query: '',
      tag: '',
      sort: 'recent',
      token: null,
    }))
    expect(screen.getByRole('searchbox', { name: 'Buscar publicações' })).toHaveValue('')
  })
})
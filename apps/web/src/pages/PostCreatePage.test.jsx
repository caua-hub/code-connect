import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PostCreatePage from './PostCreatePage'
import { AuthContext } from '../providers/AuthContext'
import { createPost } from '../services/postsApi'

vi.mock('../services/postsApi', () => ({ createPost: vi.fn() }))

async function fillRequiredFields(user) {
  await user.type(screen.getByRole('textbox', { name: 'Título' }), 'Meu projeto')
  await user.type(screen.getByRole('textbox', { name: 'Resumo' }), 'Um resumo breve')
  await user.type(screen.getByRole('textbox', { name: 'Descrição do projeto' }), 'Uma descrição completa do projeto')
  await user.type(screen.getByRole('textbox', { name: 'Tags' }), 'React, Front-end')
}

describe('PostCreatePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
  it('submits the project with the stored token and navigates to its detail', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()
    createPost.mockResolvedValue({ id: 'created-post' })

    render(
      <AuthContext.Provider value={{ accessToken: 'session-token' }}>
        <PostCreatePage onNavigate={onNavigate} />
      </AuthContext.Provider>,
    )

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: 'Publicar projeto' }))

    await waitFor(() => expect(createPost).toHaveBeenCalledWith({
      title: 'Meu projeto',
      summary: 'Um resumo breve',
      content: 'Uma descrição completa do projeto',
      thumbnailUrl: null,
      tags: ['React', 'Front-end'],
    }, 'session-token'))
    expect(onNavigate).toHaveBeenCalledWith('/posts/created-post')
  })

  it('keeps the form visible and reports a backend failure', async () => {
    const user = userEvent.setup()
    createPost.mockRejectedValue(new Error('Não foi possível salvar.'))

    render(
      <AuthContext.Provider value={{ accessToken: 'session-token' }}>
        <PostCreatePage onNavigate={vi.fn()} />
      </AuthContext.Provider>,
    )

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: 'Publicar projeto' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar.')
    expect(screen.getByRole('textbox', { name: 'Título' })).toHaveValue('Meu projeto')
  })

  it('clears an expired session and returns the user to login', async () => {
    const user = userEvent.setup()
    const logout = vi.fn()
    const onNavigate = vi.fn()
    createPost.mockRejectedValue({ status: 401, message: 'Unauthorized' })

    render(
      <AuthContext.Provider value={{ accessToken: 'expired-token', logout }}>
        <PostCreatePage onNavigate={onNavigate} />
      </AuthContext.Provider>,
    )

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: 'Publicar projeto' }))

    await waitFor(() => expect(logout).toHaveBeenCalledOnce())
    expect(onNavigate).toHaveBeenCalledWith('/login')
  })

  it('asks for at least one non-empty tag before sending the request', async () => {
    const user = userEvent.setup()
    render(
      <AuthContext.Provider value={{ accessToken: 'session-token' }}>
        <PostCreatePage onNavigate={vi.fn()} />
      </AuthContext.Provider>,
    )

    await fillRequiredFields(user)
    fireEvent.change(screen.getByRole('textbox', { name: 'Tags' }), { target: { value: ' , ' } })
    await user.click(screen.getByRole('button', { name: 'Publicar projeto' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Informe pelo menos uma tag')
    expect(createPost).not.toHaveBeenCalled()
  })
})
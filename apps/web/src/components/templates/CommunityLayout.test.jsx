import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CommunityLayout from './CommunityLayout'
import { AuthContext } from '../../providers/AuthContext'

describe('CommunityLayout', () => {
  it('provides responsive navigation and switches the session action between login and logout', () => {
    const onNavigate = vi.fn()
    const logout = vi.fn()
    const { rerender } = render(
      <AuthContext.Provider value={{ accessToken: null, logout }}>
        <CommunityLayout activePage='feed' onNavigate={onNavigate}>
          <h1>Conteúdo principal</h1>
        </CommunityLayout>
      </AuthContext.Provider>,
    )

    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Perfil' })).toHaveAttribute('href', '/perfil')
    expect(screen.getByRole('link', { name: 'Sobre nós' })).toHaveAttribute('href', '/sobre-nos')
    expect(screen.getByRole('heading', { name: 'Conteúdo principal' })).toBeInTheDocument()
    expect(screen.getByRole('complementary')).toHaveClass('lg:fixed', 'lg:w-64')
    expect(screen.getByRole('main')).toHaveClass('lg:ml-64')

    fireEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(onNavigate).toHaveBeenCalledWith('/login')
    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(onNavigate).toHaveBeenLastCalledWith('/login')

    rerender(
      <AuthContext.Provider value={{ accessToken: 'session-token', logout }}>
        <CommunityLayout activePage='feed' onNavigate={onNavigate}>
          <h1>Conteúdo principal</h1>
        </CommunityLayout>
      </AuthContext.Provider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(logout).toHaveBeenCalledOnce()
    expect(onNavigate).toHaveBeenLastCalledWith('/')

    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(onNavigate).toHaveBeenLastCalledWith('/posts/new')
  })
})
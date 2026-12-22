import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AuthLayout from './AuthLayout'

describe('AuthLayout', () => {
  it('composes the configured accessible banner and page content', () => {
    render(
      <AuthLayout
        banner={{
          imageAlt: 'Pessoa trabalhando',
          imageSrc: '/banner.jpg',
          logoAlt: 'Code Connect',
          logoSrc: '/logo.svg',
        }}
      >
        <h1>Entrar</h1>
      </AuthLayout>,
    )

    expect(screen.getByRole('img', { name: 'Pessoa trabalhando' })).toHaveAttribute(
      'src',
      '/banner.jpg',
    )
    expect(screen.getByRole('img', { name: 'Code Connect' })).toHaveAttribute(
      'src',
      '/logo.svg',
    )
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })
})
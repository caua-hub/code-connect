import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { signupConfig } from '../config/signupConfig'
import AuthPage from './AuthPage'

describe('AuthPage', () => {
  it('composes a different banner and field set from configuration', () => {
    render(
      <AuthPage
        config={{
          banner: {
            imageAlt: 'Cadastro visual',
            imageSrc: '/alternative-banner.jpg',
          },
          description: 'Conteúdo configurável',
          fields: [
            {
              id: 'display-name',
              label: 'Nome de exibição',
              name: 'displayName',
              required: true,
              type: 'text',
            },
          ],
          submitLabel: 'Continuar',
          title: 'Outra configuração',
        }}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Outra configuração' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Cadastro visual' })).toHaveAttribute(
      'src',
      '/alternative-banner.jpg',
    )
    expect(screen.getByRole('textbox', { name: 'Nome de exibição' })).toBeRequired()
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument()
  })

  it('renders the signup form and its essential controls', () => {
    render(<AuthPage config={signupConfig} />)

    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    const banner = screen.getByRole('img', {
      name: 'Desenvolvedora em um ambiente tecnológico',
    })
    expect(banner).toHaveAttribute('src', '/Imagens%20Gerais/signup-banner.png')
    expect(banner).toHaveAttribute('width', '814')
    expect(banner).toHaveAttribute('height', '1366')
    const sources = banner.closest('picture').querySelectorAll('source[type="image/webp"]')
    expect(sources).toHaveLength(2)
    expect(sources[0]).toHaveAttribute('media', '(min-width: 64rem)')
    expect(sources[0]).toHaveAttribute(
      'sizes',
      '(min-width: 85.375rem) 407px, (min-width: 64rem) calc((996px - 13.2vw) / 2), 100vw',
    )
    expect(sources[1]).toHaveAttribute('sizes', '100vw')
    expect(screen.getByText('Olá! Preencha seus dados.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nome' })).toBeRequired()
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'type',
      'email',
    )
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeRequired()
    expect(screen.getByLabelText('Senha')).toBeRequired()
    expect(screen.queryByRole('checkbox', { name: 'Lembrar-me' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gmail' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute(
      'href',
      '/login',
    )
  })

  it('shows request feedback and disables submission while the request is pending', () => {
    render(
      <AuthPage
        config={{
          banner: {},
          description: 'Faça login',
          fields: [],
          submitLabel: 'Entrar',
          title: 'Login',
        }}
        errorMessage='Credenciais inválidas.'
        isSubmitting
        successMessage='Cadastro realizado.'
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(screen.getByRole('status')).toHaveTextContent('Cadastro realizado.')
    expect(screen.getByRole('button', { name: 'Enviando...' })).toBeDisabled()
  })
})
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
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
})
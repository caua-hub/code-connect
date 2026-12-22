import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SocialLogin from './SocialLogin'

describe('SocialLogin', () => {
  it('renders the configured provider names as non-link buttons', () => {
    render(
      <SocialLogin
        label='Ou entre com outras contas'
        providers={[
          { iconSrc: '/github.png', name: 'Github' },
          { iconSrc: '/google.png', name: 'Google' },
        ]}
      />,
    )

    const section = screen.getByRole('region', {
      name: 'Ou entre com outras contas',
    })

    expect(within(section).getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(within(section).getByRole('button', { name: 'Google' })).toBeInTheDocument()
    expect(within(section).queryByRole('link')).not.toBeInTheDocument()
  })
})
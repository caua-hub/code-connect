import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SocialButton from './SocialButton'

describe('SocialButton', () => {
  it('labels the provider action without exposing the decorative icon twice', () => {
    render(<SocialButton iconSrc='/github.png' provider='Github' />)

    expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      '/github.png',
    )
  })
})
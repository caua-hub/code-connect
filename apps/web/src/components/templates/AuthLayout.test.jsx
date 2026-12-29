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
          imageWidth: 1152,
          imageHeight: 768,
          imageSources: [
            {
              media: '(min-width: 64rem)',
              srcSet: '/banner-desktop-864.webp 864w, /banner-desktop-1152.webp 1152w',
              sizes: '407px',
            },
            {
              srcSet: '/banner-mobile-576.webp 576w, /banner-mobile-864.webp 864w',
              sizes: '100vw',
            },
          ],
          logoAlt: 'Code Connect',
          logoSrc: '/logo.svg',
          logoWidth: 352,
          logoHeight: 111,
          logoSrcSet: '/logo-128.webp 128w, /logo-352.webp 352w',
          logoSizes: '(min-width: 64rem) 127px, 176px',
        }}
      >
        <h1>Entrar</h1>
      </AuthLayout>,
    )

    expect(screen.getByRole('img', { name: 'Pessoa trabalhando' })).toHaveAttribute(
      'src',
      '/banner.jpg',
    )
    const banner = screen.getByRole('img', { name: 'Pessoa trabalhando' })
    expect(banner).toHaveAttribute('fetchpriority', 'high')
    expect(banner).toHaveAttribute('loading', 'eager')
    expect(banner).toHaveAttribute('width', '1152')
    expect(banner).toHaveAttribute('height', '768')
    expect(banner.closest('picture').querySelectorAll('source[type="image/webp"]')).toHaveLength(2)
    expect(banner.closest('picture').querySelector('source[media="(min-width: 64rem)"]')).toHaveAttribute(
      'sizes',
      '407px',
    )

    const logo = screen.getByRole('img', { name: 'Code Connect' })
    expect(logo).toHaveAttribute('src', '/logo.svg')
    expect(logo).toHaveAttribute('width', '352')
    expect(logo).toHaveAttribute('height', '111')
    expect(logo.closest('picture').querySelector('source[type="image/webp"]')).toHaveAttribute(
      'srcset',
      '/logo-128.webp 128w, /logo-352.webp 352w',
    )
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })
})
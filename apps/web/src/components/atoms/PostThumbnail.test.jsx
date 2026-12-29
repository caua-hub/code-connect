import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PostThumbnail from './PostThumbnail'

describe('PostThumbnail', () => {
  it('shows a visual placeholder when the thumbnail is missing', () => {
    render(<PostThumbnail alt='Capa do projeto' src={null} />)

    expect(screen.getByRole('img', { name: 'Imagem de capa indisponível' })).toBeInTheDocument()
    expect(screen.getByText('Sem imagem de capa')).toBeInTheDocument()
  })

  it('replaces a broken thumbnail with the placeholder', () => {
    render(<PostThumbnail alt='Capa do projeto' src='/quebrada.png' />)

    fireEvent.error(screen.getByRole('img', { name: 'Capa do projeto' }))

    expect(screen.getByRole('img', { name: 'Imagem de capa indisponível' })).toBeInTheDocument()
  })
})
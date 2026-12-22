import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FormField from './FormField'

describe('FormField', () => {
  it('associates the visible label with the configured input', () => {
    render(
      <FormField
        autoComplete='email'
        id='email'
        label='Email ou usuário'
        name='email'
        required
        type='email'
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Email ou usuário' })

    expect(input).toHaveAttribute('id', 'email')
    expect(input).toHaveAttribute('name', 'email')
    expect(input).toBeRequired()
  })
})
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TextInput from './TextInput'

describe('TextInput', () => {
  it('supports an accessible label, input type, and required state', () => {
    render(
      <TextInput
        aria-label='Email'
        autoComplete='email'
        required
        type='email'
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Email' })

    expect(input).toHaveAttribute('type', 'email')
    expect(input).toHaveAttribute('autocomplete', 'email')
    expect(input).toBeRequired()
  })
})
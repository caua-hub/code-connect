import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import AuthForm from './AuthForm'

describe('AuthForm', () => {
  it('uses native required validation and calls the local submit handler for valid data', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <AuthForm
        fields={[
          {
            autoComplete: 'email',
            id: 'email',
            label: 'Email',
            name: 'email',
            required: true,
            type: 'email',
          },
        ]}
        formLabel='Acesso'
        onSubmit={onSubmit}
        submitLabel='Entrar'
      />,
    )

    const email = screen.getByRole('textbox', { name: 'Email' })
    const submit = screen.getByRole('button', { name: 'Entrar' })

    await user.click(submit)
    expect(email).toBeRequired()
    expect(onSubmit).not.toHaveBeenCalled()

    await user.type(email, 'dev@example.com')
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit.mock.calls[0][0].defaultPrevented).toBe(true)
  })

  it('shows feedback and prevents another submission while busy', () => {
    const onSubmit = vi.fn()

    render(
      <AuthForm
        errorMessage='Credenciais inválidas.'
        fields={[]}
        formLabel='Acesso'
        isSubmitting
        onSubmit={onSubmit}
        submitLabel='Entrar'
        successMessage='Cadastro realizado.'
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(screen.getByRole('status')).toHaveTextContent('Cadastro realizado.')
    expect(screen.getByRole('button', { name: 'Enviando...' })).toBeDisabled()
    expect(screen.getByRole('form', { name: 'Acesso' })).toHaveAttribute('aria-busy', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
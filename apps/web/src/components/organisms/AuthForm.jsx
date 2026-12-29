import Button from '../atoms/Button'
import FormField from '../molecules/FormField'
import RememberRecoveryRow from '../molecules/RememberRecoveryRow'

function AuthForm({
  fields,
  rememberMe,
  submitLabel,
  formLabel,
  onSubmit,
  errorMessage,
  successMessage,
  isSubmitting = false,
}) {
  function handleSubmit(event) {
    event.preventDefault()
    if (!isSubmitting) onSubmit?.(event)
  }

  return (
    <form
      aria-label={formLabel}
      aria-busy={isSubmitting}
      className='auth-form flex flex-col gap-5'
      onSubmit={handleSubmit}
    >
      {fields.map((field) => (
        <FormField key={field.id} {...field} />
      ))}
      {rememberMe && <RememberRecoveryRow {...rememberMe} />}
      {errorMessage && (
        <p className='text-sm text-red-300' role='alert'>
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className='text-sm text-lime-300' role='status'>
          {successMessage}
        </p>
      )}
      <Button className='auth-submit w-full' disabled={isSubmitting} type='submit'>
        {isSubmitting ? 'Enviando...' : submitLabel}
      </Button>
    </form>
  )
}

export default AuthForm
import Button from '../atoms/Button'
import FormField from '../molecules/FormField'
import RememberRecoveryRow from '../molecules/RememberRecoveryRow'

function AuthForm({
  fields,
  rememberMe,
  submitLabel,
  formLabel,
  onSubmit,
}) {
  function handleSubmit(event) {
    event.preventDefault()
    onSubmit?.(event)
  }

  return (
    <form
      aria-label={formLabel}
      className='space-y-5'
      onSubmit={handleSubmit}
    >
      {fields.map((field) => (
        <FormField key={field.id} {...field} />
      ))}
      {rememberMe && <RememberRecoveryRow {...rememberMe} />}
      <Button className='w-full' type='submit'>
        {submitLabel}
      </Button>
    </form>
  )
}

export default AuthForm
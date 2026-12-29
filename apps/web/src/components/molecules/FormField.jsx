import TextInput from '../atoms/TextInput'

function FormField({ id, label, ...inputProps }) {
  return (
    <div className='auth-field flex flex-col gap-2'>
      <label className='auth-field-label block text-lg font-medium text-[#e1e1e1]' htmlFor={id}>
        {label}
      </label>
      <TextInput id={id} {...inputProps} />
    </div>
  )
}

export default FormField
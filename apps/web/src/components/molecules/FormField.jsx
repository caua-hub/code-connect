import TextInput from '../atoms/TextInput'

function FormField({ id, label, ...inputProps }) {
  return (
    <div className='space-y-2'>
      <label className='block text-sm font-medium text-slate-100' htmlFor={id}>
        {label}
      </label>
      <TextInput id={id} {...inputProps} />
    </div>
  )
}

export default FormField
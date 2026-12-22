import Checkbox from '../atoms/Checkbox'

function RememberRecoveryRow({
  rememberId,
  rememberLabel,
  recoveryLabel,
  onRecovery,
}) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-3 text-sm'>
      <label
        className='inline-flex cursor-pointer items-center gap-2 text-slate-300'
        htmlFor={rememberId}
      >
        <Checkbox id={rememberId} name={rememberId} />
        <span>{rememberLabel}</span>
      </label>
      {recoveryLabel && (
        <button
          className='rounded-sm text-lime-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300'
          onClick={onRecovery}
          type='button'
        >
          {recoveryLabel}
        </button>
      )}
    </div>
  )
}

export default RememberRecoveryRow
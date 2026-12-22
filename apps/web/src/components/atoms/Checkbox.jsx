function Checkbox({ className = '', ...props }) {
  return (
    <input
      type='checkbox'
      className={`size-4 rounded border-slate-300 text-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 ${className}`}
      {...props}
    />
  )
}

export default Checkbox
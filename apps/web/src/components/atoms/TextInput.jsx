function TextInput({ className = '', type = 'text', ...props }) {
  return (
    <input
      type={type}
      className={`w-full rounded-lg border border-transparent bg-[#929292] px-4 py-3 text-slate-950 placeholder:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 ${className}`}
      {...props}
    />
  )
}

export default TextInput
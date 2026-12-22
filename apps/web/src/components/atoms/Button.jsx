const variants = {
  primary: 'bg-[#76ff8d] text-[#0b1710] hover:bg-[#62eb7b]',
  secondary: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
  ghost: 'bg-transparent text-slate-100 hover:bg-white/10',
}

function Button({
  children,
  className = '',
  variant = 'primary',
  type = 'button',
  ...props
}) {
  const variantClasses = variants[variant] ?? variants.primary

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-lg px-4 py-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
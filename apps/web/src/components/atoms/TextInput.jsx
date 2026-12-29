function TextInput({ className = '', type = 'text', ...props }) {
  return (
    <input
      type={type}
      className={`w-full rounded-[4px] border border-transparent bg-[#888888] px-4 py-2 text-[#00090e] placeholder:text-[#00090e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 ${className}`}
      {...props}
    />
  )
}

export default TextInput
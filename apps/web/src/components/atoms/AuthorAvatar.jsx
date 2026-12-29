function AuthorAvatar({ name, className = '' }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()

  return (
    <span
      aria-label={`Avatar de ${name}`}
      className={`flex size-10 shrink-0 items-center justify-center rounded-full bg-[#31443a] text-sm font-semibold text-[#a3f2a0] ${className}`}
      role='img'
    >
      {initials}
    </span>
  )
}

export default AuthorAvatar
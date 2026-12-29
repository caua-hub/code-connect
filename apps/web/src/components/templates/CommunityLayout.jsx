import { useAuth } from '../../providers/useAuth'

const navigationItems = [
  { label: 'Feed', href: '/', icon: 'feed' },
  { label: 'Perfil', href: '/perfil', icon: 'profile' },
  { label: 'Sobre nós', href: '/sobre-nos', icon: 'about' },
]

function NavigationIcon({ name }) {
  if (name === 'feed') {
    return <path d='M4 4.5h16v3H4v-3Zm0 6h10v3H4v-3Zm0 6h16v3H4v-3Z' />
  }
  if (name === 'profile') {
    return <path d='M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8a7.5 7.5 0 0 1 15 0h-15Z' />
  }
  return <path d='M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm0 3.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Zm1.7 9.8h-3.4v-1.6h.9v-3.1h-.9v-1.6h2.5v4.7h.9v1.6Z' />
}

function CommunityLayout({ activePage = 'feed', onNavigate, children }) {
  const { accessToken, logout } = useAuth()

  function navigate(event, href) {
    event.preventDefault()
    onNavigate(href)
  }

  function handleSessionAction() {
    if (accessToken) {
      logout()
      onNavigate('/')
      return
    }
    onNavigate('/login')
  }

  return (
    <div className='min-h-screen bg-[#111315] text-slate-100'>
      <aside className='border-b border-white/10 bg-[#17191b] px-4 py-4 lg:fixed lg:inset-y-0 lg:left-0 lg:z-10 lg:w-64 lg:border-b-0 lg:border-r lg:px-6 lg:py-8'>
        <div className='mx-auto flex max-w-7xl flex-col gap-4 lg:h-full lg:max-w-none lg:gap-8'>
          <div className='flex items-center justify-between gap-4'>
            <a
              aria-label='Code Connect — Feed'
              className='flex items-center gap-3 text-lg font-bold tracking-tight text-white'
              href='/'
              onClick={event => navigate(event, '/')}
            >
              <span className='flex size-9 items-center justify-center rounded-xl bg-[#75d87b] text-[#122017]'>
                <svg aria-hidden='true' className='size-5' fill='none' viewBox='0 0 24 24'>
                  <path d='M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M14 5l-4 14' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' />
                </svg>
              </span>
              <span>Code Connect</span>
            </a>
            <button
              className='inline-flex items-center gap-2 rounded-xl border border-[#75d87b]/70 px-4 py-2 text-sm font-semibold text-[#a3f2a0] transition hover:bg-[#75d87b]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75d87b]'
              onClick={() => onNavigate(accessToken ? '/posts/new' : '/login')}
              type='button'
            >
              <span aria-hidden='true' className='text-lg leading-none'>+</span>
              Publicar
            </button>
          </div>

          <nav aria-label='Navegação principal' className='flex gap-2 overflow-x-auto pb-1 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0'>
            {navigationItems.map(item => (
              <a
                aria-current={activePage === item.icon ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${activePage === item.icon ? 'bg-white/8 font-semibold text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                href={item.href}
                key={item.href}
                onClick={event => navigate(event, item.href)}
              >
                <svg aria-hidden='true' className='size-5' fill='currentColor' viewBox='0 0 24 24'>
                  <NavigationIcon name={item.icon} />
                </svg>
                {item.label}
              </a>
            ))}
            <button
              className='inline-flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-400 transition hover:bg-white/5 hover:text-white lg:mt-auto'
              onClick={handleSessionAction}
              type='button'
            >
              <svg aria-hidden='true' className='size-5' fill='none' viewBox='0 0 24 24'>
                {accessToken
                  ? <path d='M10 5H5v14h5m5-4 4-3-4-3m4 3H9' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='1.8' />
                  : <path d='M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='1.8' />}
              </svg>
              {accessToken ? 'Sair' : 'Login'}
            </button>
          </nav>
        </div>
      </aside>
      <main className='min-w-0 px-4 py-6 sm:px-7 sm:py-9 lg:ml-64 lg:px-10'>
        <div className='mx-auto w-full max-w-6xl'>{children}</div>
      </main>
    </div>
  )
}

export default CommunityLayout
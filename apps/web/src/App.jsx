import { useEffect, useState } from 'react'
import { loginConfig } from './config/loginConfig'
import { signupConfig } from './config/signupConfig'
import FeedPage from './pages/FeedPage'
import AuthPage from './pages/AuthPage'
import PostCreatePage from './pages/PostCreatePage'
import PostDetailPage from './pages/PostDetailPage'
import ProfilePage from './pages/ProfilePage'
import CommunityLayout from './components/templates/CommunityLayout'
import { useAuth } from './providers/useAuth'
import './App.css'

function App() {
  const [pathname, setPathname] = useState(window.location.pathname)
  const [successMessage, setSuccessMessage] = useState('')
  const { accessToken, error, isSessionLoading, isSubmitting, login, logout, register } = useAuth()
  const protectedPath = pathname === '/perfil' || pathname === '/posts/new'
  const shouldRedirectToLogin = protectedPath && !isSessionLoading && !accessToken
  const currentPath = shouldRedirectToLogin ? '/login' : pathname
  const isSignup = currentPath === '/cadastro'
  const isAuthPage = currentPath === '/login' || isSignup
  const postDetailMatch = currentPath.match(/^\/posts\/([^/]+)$/)
  const postId = postDetailMatch ? decodeURIComponent(postDetailMatch[1]) : null
  const config = isSignup ? signupConfig : loginConfig

  useEffect(() => {
    const updatePathname = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', updatePathname)
    return () => window.removeEventListener('popstate', updatePathname)
  }, [])

  useEffect(() => {
    if (shouldRedirectToLogin) {
      window.history.replaceState({}, '', '/login')
    }
  }, [shouldRedirectToLogin])

  function navigate(path) {
    window.history.pushState({}, '', path)
    setPathname(path)
  }

  async function handleSubmit(event) {
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form).entries())
    setSuccessMessage('')

    try {
      if (isSignup) {
        await register({ name: values.name, email: values.email, password: values.password })
        setSuccessMessage('Cadastro realizado com sucesso. Faça login para continuar.')
        navigate('/login')
        return
      }

      const rememberId = loginConfig.rememberMe.rememberId
      const rememberMe = form.elements.namedItem(rememberId)?.checked ?? false
      await login({ email: values.email, password: values.password }, rememberMe)
      setSuccessMessage('')
      navigate('/')
    } catch {
      return
    }
  }

  if (currentPath === '/perfil') {
    return (
      <ProfilePage
        onLogout={() => {
          logout()
          navigate('/login')
        }}
      />
    )
  }

  if (isAuthPage) {
    return (
      <AuthPage
        config={config}
        errorMessage={error}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        successMessage={successMessage}
      />
    )
  }

  const activePage = currentPath === '/sobre-nos' ? 'about' : 'feed'
  let page

  if (postId) {
    page = <PostDetailPage onNavigate={navigate} postId={postId} />
  } else if (currentPath === '/posts/new') {
    page = <PostCreatePage onNavigate={navigate} />
  } else if (currentPath === '/sobre-nos') {
    page = (
      <section className='rounded-2xl border border-white/5 bg-[#202326] p-8'>
        <h1 className='text-2xl font-semibold text-white'>Sobre nós</h1>
        <p className='mt-3 text-slate-400'>Esta página estará disponível em breve.</p>
      </section>
    )
  } else {
    page = <FeedPage onNavigate={navigate} />
  }

  return (
    <CommunityLayout activePage={activePage} onNavigate={navigate}>
      {page}
    </CommunityLayout>
  )
}

export default App

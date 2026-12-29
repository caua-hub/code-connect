import Button from '../components/atoms/Button'
import { useAuth } from '../providers/useAuth'

function ProfilePage({ onLogout }) {
  const { accessToken, isSessionLoading, profile, profileError, refreshProfile } = useAuth()

  return (
    <main className='flex min-h-screen items-center justify-center bg-[#0b1d22] px-6 py-12 text-[#e1e1e1]'>
      <section className='w-full max-w-xl rounded-2xl bg-[#132e35] p-8 shadow-xl sm:p-10'>
        <h1 className='mb-8 text-3xl font-semibold'>
          {profile ? `Olá, ${profile.name}!` : 'Verificando login...'}
        </h1>
        {isSessionLoading && <p role='status'>Carregando perfil...</p>}
        {!isSessionLoading && !accessToken && <p role='status'>Redirecionando para o login...</p>}
        {!isSessionLoading && profileError && (
          <div className='flex flex-col gap-5'>
            <p role='alert'>{profileError}</p>
            <div className='flex flex-wrap gap-3'>
              <Button onClick={refreshProfile} type='button'>
                Tentar novamente
              </Button>
              <Button onClick={onLogout} type='button' variant='ghost'>
                Encerrar sessão
              </Button>
            </div>
          </div>
        )}
        {!isSessionLoading && profile && (
          <div className='flex flex-col gap-6'>
            <p className='text-lg text-slate-300' role='status'>
              Login realizado com sucesso.
            </p>
            <Button onClick={onLogout} type='button'>
              Encerrar sessão
            </Button>
          </div>
        )}
      </section>
    </main>
  )
}

export default ProfilePage
import AuthForm from '../components/organisms/AuthForm'
import SocialLogin from '../components/organisms/SocialLogin'
import AuthLayout from '../components/templates/AuthLayout'

function AuthPage({ config }) {
  return (
    <AuthLayout banner={config.banner}>
      <div className='space-y-7'>
        <header className='space-y-3'>
          <h1 className='text-3xl font-semibold tracking-tight text-white'>
            {config.title}
          </h1>
          <p className='text-slate-300'>{config.description}</p>
        </header>
        <AuthForm
          fields={config.fields}
          formLabel={config.formLabel ?? config.title}
          onSubmit={config.onSubmit}
          rememberMe={config.rememberMe}
          submitLabel={config.submitLabel}
        />
        {config.socialLogin && (
          <SocialLogin
            label={config.socialLogin.label}
            providers={config.socialLogin.providers}
          />
        )}
        {config.registerPrompt && (
          <footer className='space-y-2 text-center text-sm'>
            <p className='text-slate-300'>{config.registerPrompt.message}</p>
            <p className='font-medium text-lime-300'>
              {config.registerPrompt.actionLabel}
            </p>
          </footer>
        )}
      </div>
    </AuthLayout>
  )
}

export default AuthPage
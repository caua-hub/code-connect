import AuthForm from '../components/organisms/AuthForm'
import SocialLogin from '../components/organisms/SocialLogin'
import AuthLayout from '../components/templates/AuthLayout'

function AuthPage({ config, onSubmit, errorMessage, successMessage, isSubmitting }) {
  return (
    <AuthLayout banner={config.banner}>
      <div className='auth-page flex flex-col gap-8'>
        <header className='auth-heading flex flex-col gap-6'>
          <h1 className='text-[31px] font-semibold leading-[1.5] tracking-tight text-[#e1e1e1]'>
            {config.title}
          </h1>
          <p className='text-[22px] leading-[1.5] text-[#e1e1e1]'>
            {config.description}
          </p>
        </header>
        <AuthForm
          fields={config.fields}
          formLabel={config.formLabel ?? config.title}
          onSubmit={onSubmit ?? config.onSubmit}
          rememberMe={config.rememberMe}
          errorMessage={errorMessage}
          successMessage={successMessage}
          isSubmitting={isSubmitting}
          submitLabel={config.submitLabel}
        />
        {config.socialLogin && (
          <SocialLogin
            label={config.socialLogin.label}
            providers={config.socialLogin.providers}
          />
        )}
        {config.footerPrompt && (
          <footer className='flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm'>
            <p className='text-slate-300'>{config.footerPrompt.message}</p>
            {config.footerPrompt.actionHref ? (
              <a
                className='font-medium text-[#81fe88] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300'
                href={config.footerPrompt.actionHref}
              >
                {config.footerPrompt.actionLabel}
              </a>
            ) : (
              <span className='font-medium text-[#81fe88]'>
                {config.footerPrompt.actionLabel}
              </span>
            )}
          </footer>
        )}
      </div>
    </AuthLayout>
  )
}

export default AuthPage
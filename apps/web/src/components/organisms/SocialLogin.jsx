import SocialButton from '../molecules/SocialButton'

function SocialLogin({ label, providers }) {
  return (
    <section className='space-y-4 text-center' aria-label={label}>
      <div className='flex items-center gap-3'>
        <span aria-hidden='true' className='h-px flex-1 bg-slate-500' />
        <p className='text-sm text-slate-300'>{label}</p>
        <span aria-hidden='true' className='h-px flex-1 bg-slate-500' />
      </div>
      <div className='flex justify-center gap-3'>
        {providers.map((provider) => (
          <SocialButton
            key={provider.name}
            iconSrc={provider.iconSrc}
            provider={provider.name}
          />
        ))}
      </div>
    </section>
  )
}

export default SocialLogin
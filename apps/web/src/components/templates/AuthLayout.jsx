function AuthLayout({ banner, children }) {
  return (
    <main className='relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020b0e] px-4 py-8 text-white sm:px-8'>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -left-36 -top-32 size-96 rounded-full border-[3rem] border-[#06191d] opacity-70'
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -bottom-48 -right-32 size-[32rem] rounded-full border-[4rem] border-[#06191d] opacity-70'
      />
      <div className='relative z-10 grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-[2rem] bg-[#171d1e] shadow-2xl lg:grid-cols-2'>
        <aside className='relative min-h-56 overflow-hidden sm:min-h-72 lg:min-h-[640px]'>
          <img
            alt={banner.imageAlt}
            className='absolute inset-0 size-full object-cover object-center'
            src={banner.imageSrc}
          />
          <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/5' />
          {banner.logoSrc && (
            <img
              alt={banner.logoAlt}
              className='absolute bottom-6 left-1/2 w-36 -translate-x-1/2 sm:w-44'
              src={banner.logoSrc}
            />
          )}
        </aside>
        <section className='flex items-center justify-center px-6 py-10 sm:px-12 sm:py-14 lg:px-16'>
          <div className='w-full max-w-md'>{children}</div>
        </section>
      </div>
    </main>
  )
}

export default AuthLayout
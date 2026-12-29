function AuthLayout({ banner, children }) {
  return (
    <main className='auth-layout relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#00090e] px-4 py-4 text-white sm:px-8'>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -left-36 -top-32 size-96 rounded-full border-[3rem] border-[#06191d] opacity-70'
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -bottom-48 -right-32 size-[32rem] rounded-full border-[4rem] border-[#06191d] opacity-70'
      />
      <div className='auth-card relative z-10 grid w-full max-w-[996px] grid-cols-1 overflow-hidden rounded-[2rem] bg-[#171d1f] shadow-2xl'>
        <aside className='auth-banner relative min-h-56 overflow-hidden sm:min-h-72'>
          <picture className='absolute inset-0'>
            {banner.imageSources?.map((source) => (
              <source
                key={source.media ?? source.sizes}
                media={source.media}
                sizes={source.sizes}
                srcSet={source.srcSet}
                type='image/webp'
              />
            ))}
            <img
              alt={banner.imageAlt}
              className='absolute inset-0 size-full object-cover object-center'
              fetchPriority='high'
              height={banner.imageHeight}
              loading='eager'
              src={banner.imageSrc}
              width={banner.imageWidth}
            />
          </picture>
          <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/5' />
          {banner.logoSrc && (
            <picture className='auth-logo absolute bottom-6 left-1/2 w-36 -translate-x-1/2 sm:w-44'>
              {banner.logoSrcSet && (
                <source
                  sizes={banner.logoSizes}
                  srcSet={banner.logoSrcSet}
                  type='image/webp'
                />
              )}
              <img
                alt={banner.logoAlt}
                className='block h-auto w-full'
                height={banner.logoHeight}
                src={banner.logoSrc}
                width={banner.logoWidth}
              />
            </picture>
          )}
        </aside>
        <section className='flex items-center justify-center px-6 py-10 sm:px-12 sm:py-14 lg:px-0 lg:py-0'>
          <div className='auth-content w-full max-w-md'>{children}</div>
        </section>
      </div>
    </main>
  )
}

export default AuthLayout
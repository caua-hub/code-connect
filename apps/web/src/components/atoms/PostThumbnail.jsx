import { useState } from 'react'

function PostThumbnail({ src, alt, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)

  if (!src || failedSrc === src) {
    return (
      <div
        aria-label='Imagem de capa indisponível'
        className={`flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_#35483d,_#1b2521_55%,_#15191a)] ${className}`}
        role='img'
      >
        <div className='flex flex-col items-center gap-3 text-center text-[#a3f2a0]'>
          <svg aria-hidden='true' className='size-12' fill='none' viewBox='0 0 48 48'>
            <path d='M8 10.5A2.5 2.5 0 0 1 10.5 8h27a2.5 2.5 0 0 1 2.5 2.5v27a2.5 2.5 0 0 1-2.5 2.5h-27A2.5 2.5 0 0 1 8 37.5v-27Z' stroke='currentColor' strokeWidth='2' />
            <path d='m12 32 8-8 5 5 4-4 7 7M15 16h.01' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' />
          </svg>
          <span className='text-sm font-medium'>Sem imagem de capa</span>
        </div>
      </div>
    )
  }

  return (
    <img
      alt={alt}
      className={`h-full w-full object-cover ${className}`}
      loading='lazy'
    		onError={() => setFailedSrc(src)}
      src={src}
    />
  )
}

export default PostThumbnail
function PostMetrics({ likesCount, commentsCount }) {
  return (
    <div aria-label='Interações' className='flex items-center gap-5 text-sm text-slate-400'>
      <span className='inline-flex items-center gap-2' title='Curtidas'>
        <svg aria-hidden='true' className='size-4' fill='none' viewBox='0 0 20 20'>
          <path d='M10 17s-6.5-3.8-6.5-8.3A3.7 3.7 0 0 1 10 6.8a3.7 3.7 0 0 1 6.5 1.9C16.5 13.2 10 17 10 17Z' stroke='currentColor' strokeWidth='1.5' />
        </svg>
        <span>{likesCount}</span>
        <span className='sr-only'>curtidas</span>
      </span>
      <span className='inline-flex items-center gap-2' title='Comentários'>
        <svg aria-hidden='true' className='size-4' fill='none' viewBox='0 0 20 20'>
          <path d='M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-6L6 17v-2.5H4A1.5 1.5 0 0 1 2.5 13V6A1.5 1.5 0 0 1 4 4.5Z' stroke='currentColor' strokeWidth='1.5' />
        </svg>
        <span>{commentsCount}</span>
        <span className='sr-only'>comentários</span>
      </span>
    </div>
  )
}

export default PostMetrics
import AuthorAvatar from '../atoms/AuthorAvatar'
import PostThumbnail from '../atoms/PostThumbnail'
import PostMetrics from './PostMetrics'

function PostCard({ post, onNavigate, onTagSelect }) {
  return (
    <article className='overflow-hidden rounded-2xl border border-white/5 bg-[#202326] shadow-[0_12px_30px_rgba(0,0,0,0.16)] transition hover:border-[#75d87b]/40'>
      <a
        aria-label={`Abrir publicação: ${post.title}`}
        className='block h-52 overflow-hidden bg-[#18201d] sm:h-56'
        href={`/posts/${post.id}`}
        onClick={event => {
          event.preventDefault()
          onNavigate(`/posts/${post.id}`)
        }}
      >
        <PostThumbnail alt={`Capa de ${post.title}`} className='h-full w-full transition duration-300 hover:scale-[1.02]' src={post.thumbnailUrl} />
      </a>
      <div className='flex min-h-56 flex-col gap-4 p-5 sm:p-6'>
        <div className='flex flex-wrap gap-2'>
          {post.tags.map(tag => (
            <button
              className='rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 transition hover:border-[#75d87b]/60 hover:text-[#a3f2a0]'
              key={tag}
              onClick={() => onTagSelect(tag)}
              type='button'
            >
              {tag}
            </button>
          ))}
        </div>
        <div className='flex-1'>
          <a
            className='text-left text-xl font-semibold leading-snug text-white transition hover:text-[#a3f2a0]'
            href={`/posts/${post.id}`}
            onClick={event => {
              event.preventDefault()
              onNavigate(`/posts/${post.id}`)
            }}
          >
            {post.title}
          </a>
          <p className='mt-2 line-clamp-2 text-sm leading-6 text-slate-400'>{post.summary}</p>
        </div>
        <div className='flex items-center justify-between gap-4 border-t border-white/5 pt-4'>
          <div className='flex min-w-0 items-center gap-3'>
            <AuthorAvatar className='size-9' name={post.author.name} />
            <span className='truncate text-sm font-medium text-slate-200'>{post.author.name}</span>
          </div>
          <PostMetrics commentsCount={post.commentsCount} likesCount={post.likesCount} />
        </div>
      </div>
    </article>
  )
}

export default PostCard
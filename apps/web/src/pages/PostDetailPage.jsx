import { useEffect, useState } from 'react'
import AuthorAvatar from '../components/atoms/AuthorAvatar'
import PostThumbnail from '../components/atoms/PostThumbnail'
import PostMetrics from '../components/molecules/PostMetrics'
import { useAuth } from '../providers/useAuth'
import { createComment, getPost, likePost, unlikePost } from '../services/postsApi'

function PostDetailPage({ postId, onNavigate }) {
  const { accessToken, logout } = useAuth()
  const [result, setResult] = useState(null)
  const [requestNumber, setRequestNumber] = useState(0)
  const [commentText, setCommentText] = useState('')
  const [isLiking, setIsLiking] = useState(false)
  const [isCommenting, setIsCommenting] = useState(false)
  const [actionError, setActionError] = useState('')
  const requestKey = JSON.stringify({ accessToken, postId, requestNumber })

  useEffect(() => {
    let isCurrentRequest = true

    getPost(postId, accessToken)
      .then(result => {
        if (isCurrentRequest) {
          setResult({ key: requestKey, post: result, status: 'success' })
        }
      })
      .catch(error => {
        if (isCurrentRequest) {
          setResult({ key: requestKey, errorMessage: error.message, status: 'error' })
        }
      })

    return () => {
      isCurrentRequest = false
    }
  }, [accessToken, postId, requestKey, requestNumber])

  const currentResult = result?.key === requestKey ? result : null
  const status = currentResult?.status ?? 'loading'
  const errorMessage = currentResult?.errorMessage ?? ''
  if (status === 'loading') {
    return <p className='py-16 text-center text-slate-400' role='status'>Carregando publicação...</p>
  }

  if (status === 'error') {
    return (
      <div className='flex flex-col items-center gap-5 py-16 text-center'>
        <p className='text-slate-200' role='alert'>{errorMessage || 'Não foi possível carregar esta publicação.'}</p>
        <button
          className='rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/5'
          onClick={() => setRequestNumber(number => number + 1)}
          type='button'
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  const post = currentResult.post
  const comments = post.comments ?? []

  function applyPostUpdate(updatedPost) {
    setResult(current => current?.key === requestKey
      ? { ...current, post: { ...current.post, ...updatedPost, comments: current.post.comments ?? [] } }
      : current)
  }

  function handleActionError(error) {
    if (error.status === 401) {
      logout()
      onNavigate('/login')
      return
    }
    setActionError(error.message || 'Não foi possível concluir a interação. Tente novamente.')
  }

  async function handleLike() {
    if (!accessToken) {
      onNavigate('/login')
      return
    }

    setActionError('')
    setIsLiking(true)
    try {
      const updatedPost = post.likedByCurrentUser
        ? await unlikePost(post.id, accessToken)
        : await likePost(post.id, accessToken)
      applyPostUpdate(updatedPost)
    } catch (error) {
      handleActionError(error)
    } finally {
      setIsLiking(false)
    }
  }

  async function handleComment(event) {
    event.preventDefault()
    const content = commentText.trim()
    if (!content) return

    if (!accessToken) {
      onNavigate('/login')
      return
    }

    setActionError('')
    setIsCommenting(true)
    try {
      const comment = await createComment(post.id, content, accessToken)
      setResult(current => current?.key === requestKey
        ? {
          ...current,
          post: {
            ...current.post,
            comments: [...(current.post.comments ?? []), comment],
            commentsCount: current.post.commentsCount + 1,
          },
        }
        : current)
      setCommentText('')
    } catch (error) {
      handleActionError(error)
    } finally {
      setIsCommenting(false)
    }
  }

  return (
    <article className='mx-auto max-w-4xl'>
      <button
        className='mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-[#a3f2a0]'
        onClick={() => onNavigate('/')}
        type='button'
      >
        <span aria-hidden='true'>←</span>
        Voltar ao feed
      </button>
      <div className='overflow-hidden rounded-2xl border border-white/5 bg-[#202326]'>
        <div className='h-64 bg-[#18201d] sm:h-96'>
          <PostThumbnail alt={`Capa de ${post.title}`} className='h-full w-full' src={post.thumbnailUrl} />
        </div>
        <div className='space-y-7 p-5 sm:p-8 lg:p-10'>
          <div className='flex flex-wrap gap-2'>
            {post.tags.map(tag => (
              <span className='rounded-full border border-white/10 px-3 py-1 text-xs text-[#a3f2a0]' key={tag}>
                {tag}
              </span>
            ))}
          </div>
          <header>
            <h1 className='text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl'>{post.title}</h1>
            <p className='mt-4 text-lg leading-7 text-slate-300'>{post.summary}</p>
          </header>
          <div className='flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-5'>
            <div className='flex items-center gap-3'>
              <AuthorAvatar name={post.author.name} />
              <div>
                <p className='font-medium text-white'>{post.author.name}</p>
                <time className='text-sm text-slate-500' dateTime={post.createdAt}>
                  {new Date(post.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                </time>
              </div>
            </div>
            <div className='flex flex-wrap items-center gap-4'>
              <PostMetrics commentsCount={post.commentsCount} likesCount={post.likesCount} />
              <button
                aria-pressed={accessToken ? post.likedByCurrentUser : undefined}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition disabled:cursor-wait disabled:opacity-60 ${post.likedByCurrentUser ? 'border-[#75d87b]/60 bg-[#75d87b]/10 text-[#a3f2a0]' : 'border-white/10 text-slate-200 hover:border-[#75d87b]/50 hover:text-[#a3f2a0]'}`}
                disabled={isLiking}
                onClick={handleLike}
                type='button'
              >
                {isLiking ? 'Atualizando...' : accessToken && post.likedByCurrentUser ? 'Descurtir' : accessToken ? 'Curtir' : 'Entrar para curtir'}
              </button>
            </div>
          </div>
          <div className='whitespace-pre-line text-base leading-8 text-slate-300'>{post.content}</div>
        </div>
      </div>

      <section aria-labelledby='comments-heading' className='mt-8 rounded-2xl border border-white/5 bg-[#1a1d1f] p-5 sm:p-8'>
        <h2 className='text-xl font-semibold text-white' id='comments-heading'>Comentários ({post.commentsCount})</h2>
        {actionError && <p className='mt-5 text-sm text-red-300' role='alert'>{actionError}</p>}
        {accessToken ? (
          <form className='mt-5 space-y-3' onSubmit={handleComment}>
            <label className='sr-only' htmlFor='post-comment'>Escreva um comentário</label>
            <textarea
              className='min-h-24 w-full resize-y rounded-xl border border-white/10 bg-[#111315] px-4 py-3 text-sm leading-6 text-white outline-none focus:border-[#75d87b]/70 focus:ring-2 focus:ring-[#75d87b]/20'
              id='post-comment'
              maxLength={2000}
              onChange={event => setCommentText(event.target.value)}
              placeholder='Escreva um comentário...'
              value={commentText}
            />
            <div className='flex justify-end'>
              <button
                className='rounded-lg bg-[#75d87b] px-4 py-2.5 text-sm font-semibold text-[#122017] transition hover:bg-[#8be78d] disabled:cursor-not-allowed disabled:opacity-60'
                disabled={isCommenting || !commentText.trim()}
                type='submit'
              >
                {isCommenting ? 'Enviando...' : 'Enviar comentário'}
              </button>
            </div>
          </form>
        ) : (
          <div className='mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#202326] p-4'>
            <p className='text-sm text-slate-400'>Entre na sua conta para participar da conversa.</p>
            <button
              className='text-sm font-semibold text-[#a3f2a0] underline-offset-4 hover:underline'
              onClick={() => onNavigate('/login')}
              type='button'
            >
              Entrar para comentar
            </button>
          </div>
        )}
        {comments.length === 0 ? (
          <p className='mt-5 text-sm text-slate-400'>Ainda não há comentários nesta publicação.</p>
        ) : (
          <ul className='mt-6 divide-y divide-white/10'>
            {comments.map(comment => (
              <li className='flex gap-3 py-5 first:pt-0 last:pb-0' key={comment.id}>
                <AuthorAvatar className='size-9' name={comment.author.name} />
                <div className='min-w-0 flex-1'>
                  <p className='text-sm font-semibold text-white'>{comment.author.name}</p>
                  <p className='mt-2 whitespace-pre-line text-sm leading-6 text-slate-300'>{comment.content}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}

export default PostDetailPage
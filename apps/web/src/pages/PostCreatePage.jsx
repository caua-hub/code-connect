import { useState } from 'react'
import { useAuth } from '../providers/useAuth'
import { createPost } from '../services/postsApi'

function PostCreatePage({ onNavigate }) {
  const { accessToken, logout } = useAuth()
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [content, setContent] = useState('')
  const [tagsText, setTagsText] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const tags = tagsText.split(',').map(tag => tag.trim()).filter(Boolean)
    if (tags.length === 0) {
      setErrorMessage('Informe pelo menos uma tag para a publicação.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const post = await createPost({
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        thumbnailUrl: thumbnailUrl.trim() || null,
        tags,
      }, accessToken)
      onNavigate(`/posts/${post.id}`)
    } catch (error) {
      if (error.status === 401) {
        logout()
        onNavigate('/login')
        return
      }
      setErrorMessage(error.message || 'Não foi possível publicar o projeto. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className='mx-auto max-w-3xl'>
      <button
        className='mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-[#a3f2a0]'
        onClick={() => onNavigate('/')}
        type='button'
      >
        <span aria-hidden='true'>←</span>
        Voltar ao feed
      </button>
      <div className='rounded-2xl border border-white/5 bg-[#202326] p-5 sm:p-8 lg:p-10'>
        <header className='mb-8'>
          <p className='text-sm font-semibold uppercase tracking-[0.18em] text-[#86dd87]'>Compartilhe com a comunidade</p>
          <h1 className='mt-2 text-3xl font-semibold text-white'>Publicar projeto</h1>
          <p className='mt-3 text-sm leading-6 text-slate-400'>Conte sobre seu trabalho, as ideias por trás dele e as tecnologias que você usou.</p>
        </header>

        <form className='space-y-5' onSubmit={handleSubmit}>
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-200' htmlFor='post-title'>Título</label>
            <input
              className='w-full rounded-xl border border-white/10 bg-[#17191b] px-4 py-3 text-sm text-white outline-none focus:border-[#75d87b]/70 focus:ring-2 focus:ring-[#75d87b]/20'
              id='post-title'
              maxLength={160}
              onChange={event => setTitle(event.target.value)}
              required
              value={title}
            />
          </div>
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-200' htmlFor='post-summary'>Resumo</label>
            <textarea
              className='min-h-24 w-full resize-y rounded-xl border border-white/10 bg-[#17191b] px-4 py-3 text-sm leading-6 text-white outline-none focus:border-[#75d87b]/70 focus:ring-2 focus:ring-[#75d87b]/20'
              id='post-summary'
              maxLength={300}
              onChange={event => setSummary(event.target.value)}
              required
              value={summary}
            />
          </div>
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-200' htmlFor='post-content'>Descrição do projeto</label>
            <textarea
              className='min-h-52 w-full resize-y rounded-xl border border-white/10 bg-[#17191b] px-4 py-3 text-sm leading-6 text-white outline-none focus:border-[#75d87b]/70 focus:ring-2 focus:ring-[#75d87b]/20'
              id='post-content'
              maxLength={10000}
              onChange={event => setContent(event.target.value)}
              required
              value={content}
            />
          </div>
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-200' htmlFor='post-tags'>Tags</label>
            <input
              className='w-full rounded-xl border border-white/10 bg-[#17191b] px-4 py-3 text-sm text-white outline-none focus:border-[#75d87b]/70 focus:ring-2 focus:ring-[#75d87b]/20'
              id='post-tags'
              onChange={event => setTagsText(event.target.value)}
              placeholder='React, Front-end, Acessibilidade'
              required
              value={tagsText}
            />
            <p className='text-xs text-slate-500'>Separe as tags por vírgula.</p>
          </div>
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-200' htmlFor='post-thumbnail'>URL da imagem de capa (opcional)</label>
            <input
              className='w-full rounded-xl border border-white/10 bg-[#17191b] px-4 py-3 text-sm text-white outline-none focus:border-[#75d87b]/70 focus:ring-2 focus:ring-[#75d87b]/20'
              id='post-thumbnail'
              maxLength={2048}
              onChange={event => setThumbnailUrl(event.target.value)}
              type='url'
              value={thumbnailUrl}
            />
          </div>

          {errorMessage && <p className='text-sm text-red-300' role='alert'>{errorMessage}</p>}
          <div className='flex flex-wrap justify-end gap-3 pt-2'>
            <button
              className='rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5'
              onClick={() => onNavigate('/')}
              type='button'
            >
              Cancelar
            </button>
            <button
              className='rounded-xl bg-[#75d87b] px-6 py-3 text-sm font-semibold text-[#122017] transition hover:bg-[#8be78d] disabled:cursor-not-allowed disabled:opacity-60'
              disabled={isSubmitting}
              type='submit'
            >
              {isSubmitting ? 'Publicando...' : 'Publicar projeto'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default PostCreatePage
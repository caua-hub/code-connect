import { useEffect, useState } from 'react'
import PostCard from '../components/molecules/PostCard'
import { useAuth } from '../providers/useAuth'
import { getPosts } from '../services/postsApi'

const availableTags = ['Front-end', 'React', 'Acessibilidade']

function FeedPage({ onNavigate }) {
  const { accessToken } = useAuth()
  const [draftQuery, setDraftQuery] = useState('')
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('')
  const [sort, setSort] = useState('recent')
  const [requestNumber, setRequestNumber] = useState(0)
  const [result, setResult] = useState(null)
  const requestKey = JSON.stringify({ accessToken, query, requestNumber, sort, tag })

  useEffect(() => {
    let isCurrentRequest = true

    getPosts({ query, tag, sort, token: accessToken })
      .then(result => {
        if (isCurrentRequest) {
          setResult({ key: requestKey, posts: result, status: 'success' })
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
  }, [accessToken, query, requestKey, requestNumber, sort, tag])

  const currentResult = result?.key === requestKey ? result : null
  const status = currentResult?.status ?? 'loading'
  const posts = currentResult?.posts ?? []
  const errorMessage = currentResult?.errorMessage ?? ''

  function submitSearch(event) {
    event.preventDefault()
    setQuery(draftQuery.trim())
  }

  function clearFilters() {
    setDraftQuery('')
    setQuery('')
    setTag('')
    setSort('recent')
  }

  return (
    <section aria-labelledby='feed-heading' className='space-y-8'>
      <header className='space-y-6'>
        <div>
          <p className='text-sm font-semibold uppercase tracking-[0.18em] text-[#86dd87]'>Comunidade</p>
          <h1 className='mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl' id='feed-heading'>
            Projetos para descobrir
          </h1>
        </div>

        <form className='flex gap-3' onSubmit={submitSearch} role='search'>
          <label className='relative block min-w-0 flex-1'>
            <span className='sr-only'>Buscar publicações</span>
            <svg aria-hidden='true' className='pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400' fill='none' viewBox='0 0 24 24'>
              <circle cx='10.8' cy='10.8' r='6.3' stroke='currentColor' strokeWidth='1.8' />
              <path d='m15.5 15.5 4 4' stroke='currentColor' strokeLinecap='round' strokeWidth='1.8' />
            </svg>
            <input
              className='w-full rounded-xl border border-white/10 bg-[#202326] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#75d87b]/70 focus:ring-2 focus:ring-[#75d87b]/20'
              id='feed-search'
              onChange={event => setDraftQuery(event.target.value)}
              placeholder='Digite o que você procura'
              type='search'
              value={draftQuery}
            />
          </label>
          <button
            aria-label='Buscar'
            className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#75d87b] text-[#122017] transition hover:bg-[#8be78d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75d87b]'
            type='submit'
          >
            <svg aria-hidden='true' className='size-5' fill='none' viewBox='0 0 24 24'>
              <circle cx='10.8' cy='10.8' r='6.3' stroke='currentColor' strokeWidth='1.8' />
              <path d='m15.5 15.5 4 4' stroke='currentColor' strokeLinecap='round' strokeWidth='1.8' />
            </svg>
          </button>
        </form>

        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div aria-label='Filtrar por tecnologia ou tema' className='flex flex-wrap gap-2'>
            {availableTags.map(availableTag => (
              <button
                aria-pressed={tag === availableTag}
                className={`rounded-full border px-4 py-2 text-sm transition ${tag === availableTag ? 'border-[#75d87b] bg-[#75d87b]/10 text-[#a3f2a0]' : 'border-white/10 bg-[#1a1d1f] text-slate-300 hover:border-white/30'}`}
                key={availableTag}
                onClick={() => setTag(tag === availableTag ? '' : availableTag)}
                type='button'
              >
                {availableTag}
              </button>
            ))}
          </div>
          <button
            className='text-sm text-slate-400 underline-offset-4 transition hover:text-white hover:underline'
            onClick={clearFilters}
            type='button'
          >
            Limpar tudo
          </button>
        </div>

        <div aria-label='Ordenar publicações' className='flex justify-center gap-8 border-b border-white/10'>
          {[
            { label: 'Recentes', value: 'recent' },
            { label: 'Relevantes', value: 'relevant' },
          ].map(option => (
            <button
              aria-pressed={sort === option.value}
              className={`border-b-2 px-2 pb-3 text-sm font-medium transition ${sort === option.value ? 'border-[#75d87b] text-[#a3f2a0]' : 'border-transparent text-slate-400 hover:text-white'}`}
              key={option.value}
              onClick={() => setSort(option.value)}
              type='button'
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      {status === 'loading' && <p className='py-12 text-center text-slate-400' role='status'>Carregando publicações...</p>}
      {status === 'error' && (
        <div className='flex flex-col items-center gap-4 rounded-2xl border border-red-300/15 bg-red-950/20 px-6 py-12 text-center'>
          <p className='text-slate-200' role='alert'>{errorMessage || 'Não foi possível carregar as publicações.'}</p>
          <button
            className='rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/5'
            onClick={() => setRequestNumber(number => number + 1)}
            type='button'
          >
            Tentar novamente
          </button>
        </div>
      )}
      {status === 'success' && posts.length === 0 && (
        <div className='rounded-2xl border border-white/5 bg-[#1a1d1f] px-6 py-14 text-center'>
          <p className='text-lg font-medium text-white'>Não encontramos publicações com esses filtros.</p>
          <p className='mt-2 text-sm text-slate-400'>Limpe a busca ou escolha outra tecnologia para continuar.</p>
        </div>
      )}
      {status === 'success' && posts.length > 0 && (
        <ul aria-label='Publicações' className='grid grid-cols-1 gap-5 sm:grid-cols-2 xl:gap-6'>
          {posts.map(post => (
            <li key={post.id}>
              <PostCard
                onNavigate={onNavigate}
                onTagSelect={selectedTag => setTag(selectedTag === tag ? '' : selectedTag)}
                post={post}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default FeedPage
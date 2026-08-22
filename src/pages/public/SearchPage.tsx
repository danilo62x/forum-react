import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { allTags, searchForum, visibleTopics } from '@/data/query'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import SwitchToggle from '@/components/ui/SwitchToggle'
import SearchHitRow from '@/components/fo/SearchHitRow'

export default function SearchPage() {
  const { t } = useTranslation()
  usePageTitle(t('search.title'))
  const [params, setParams] = useSearchParams()

  const topics = useForumStore((s) => s.topics)
  const replies = useForumStore((s) => s.replies)
  const categories = useForumStore((s) => s.categories)

  const [term, setTerm] = useState(params.get('q') ?? '')
  const categoryId = params.get('categoria') ?? 'all'
  const tag = params.get('tag') ?? 'all'
  const unansweredOnly = params.get('sem-resposta') === '1'

  useEffect(() => setTerm(params.get('q') ?? ''), [params])

  const tags = useMemo(() => allTags(visibleTopics(topics)), [topics])

  const hits = useMemo(
    () =>
      searchForum(topics, replies, params.get('q') ?? '', {
        categoryId: categoryId === 'all' ? 'all' : Number(categoryId),
        tag,
        onlyUnanswered: unansweredOnly,
      }),
    [topics, replies, params, categoryId, tag, unansweredOnly]
  )

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all' || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const hasFilters = categoryId !== 'all' || tag !== 'all' || unansweredOnly

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-heading">{t('search.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('search.subtitle')}</p>

      <form
        className="mt-6 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          update('q', term.trim())
        }}
      >
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted">
            <IconBase name="search" size={18} />
          </span>
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t('search.placeholder')}
            className="focus-ring surface-card h-12 w-full rounded-xl border pr-4 pl-11 text-sm text-body placeholder:text-muted"
          />
        </div>
        <button
          type="submit"
          className="flex h-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {t('common.search')}
        </button>
      </form>

      <div className="surface-card mt-4 flex flex-col gap-3 rounded-xl border p-4 lg:flex-row lg:items-center">
        <label className="flex min-w-0 items-center gap-2 text-sm text-muted">
          <span className="whitespace-nowrap">{t('search.category')}</span>
          <select
            value={categoryId}
            onChange={(e) => update('categoria', e.target.value)}
            className="focus-ring min-w-0 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          >
            <option value="all">{t('common.all')}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-0 items-center gap-2 text-sm text-muted">
          <span className="whitespace-nowrap">{t('search.tag')}</span>
          <select
            value={tag}
            onChange={(e) => update('tag', e.target.value)}
            className="focus-ring min-w-0 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          >
            <option value="all">{t('common.all')}</option>
            {tags.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-muted">
          <SwitchToggle
            checked={unansweredOnly}
            onChange={(val) => update('sem-resposta', val ? '1' : null)}
            size="sm"
          />
          {t('search.onlyUnanswered')}
        </label>

        {hasFilters && (
          <button
            type="button"
            onClick={() => setParams(params.get('q') ? { q: params.get('q') as string } : {}, { replace: true })}
            className="text-sm font-medium text-brand-500 hover:text-brand-600 lg:ml-auto"
          >
            {t('common.clearFilters')}
          </button>
        )}
      </div>

      <p className="mt-5 text-sm text-muted">{t('search.results', { count: hits.length })}</p>

      <div className="mt-4 space-y-3">
        {hits.length === 0 ? (
          <EmptyState icon="search" title={t('search.emptyTitle')} description={t('search.emptyDesc')} />
        ) : (
          hits.map((hit) => <SearchHitRow key={`${hit.topic.id}-${hit.reply?.id ?? 0}`} hit={hit} />)
        )}
      </div>
    </div>
  )
}

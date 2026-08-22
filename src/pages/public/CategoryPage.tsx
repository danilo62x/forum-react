import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { allTags, categoryBySlug, memberById, sortTopics, topicsOfCategory, type TopicSort } from '@/data/query'
import Breadcrumb from '@/components/ui/Breadcrumb'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import Pagination from '@/components/ui/Pagination'
import Avatar from '@/components/ui/Avatar'
import TopicCard from '@/components/fo/TopicCard'
import { foImage } from '@/data/mock'

const SORTS: { value: TopicSort; labelKey: string; icon: string }[] = [
  { value: 'recentes', labelKey: 'category.sortRecent', icon: 'clock' },
  { value: 'votados', labelKey: 'category.sortVoted', icon: 'trending-up' },
  { value: 'sem-resposta', labelKey: 'category.sortUnanswered', icon: 'help' },
]

const PAGE_SIZE = 8

export default function CategoryPage() {
  const { t } = useTranslation()
  const { slug = '' } = useParams()
  const categories = useForumStore((s) => s.categories)
  const topics = useForumStore((s) => s.topics)
  const members = useForumStore((s) => s.members)

  const category = categoryBySlug(categories, slug)
  usePageTitle(category?.name)

  const [sort, setSort] = useState<TopicSort>('recentes')
  const [tag, setTag] = useState('all')
  const [page, setPage] = useState(1)

  const scoped = useMemo(
    () => (category ? topicsOfCategory(topics, category.id) : []),
    [topics, category]
  )
  const tags = useMemo(() => allTags(scoped), [scoped])

  const rows = useMemo(() => {
    const filtered = tag === 'all' ? scoped : scoped.filter((topic) => topic.tags.includes(tag))
    return sortTopics(filtered, sort)
  }, [scoped, tag, sort])

  useEffect(() => setPage(1), [sort, tag, slug])

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const paged = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (!category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <EmptyState
          icon="folder"
          title={t('category.notFoundTitle')}
          description={t('category.notFoundDesc')}
          action={
            <Link to="/" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white">
              {t('notFound.home')}
            </Link>
          }
        />
      </div>
    )
  }

  const moderators = category.moderatorIds
    .map((id) => memberById(members, id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))

  return (
    <>
      <header className="relative overflow-hidden border-b border-themed">
        <img
          src={foImage(`categoria-${category.slug}`, 1600, 420)}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-15"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: t('nav.home'), href: '/', icon: 'grid' },
              { label: category.name },
            ]}
          />
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: `${category.color}1a`, color: category.color }}
            >
              <IconBase name={category.icon} size={26} />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-heading">{category.name}</h1>
              <p className="mt-2 max-w-3xl text-sm text-muted">{category.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <IconBase name="message-square" size={13} />
                  {t('category.topicCount', { count: category.topicCount })}
                </span>
                {category.staffOnly && (
                  <span className="flex items-center gap-1.5">
                    <IconBase name="lock" size={13} />
                    {t('category.staffOnly')}
                  </span>
                )}
                <span className="flex flex-wrap items-center gap-2">
                  <span>{t('category.moderatedBy')}:</span>
                  {moderators.map((m) => (
                    <Link
                      key={m.id}
                      to={`/membro/${m.slug}`}
                      className="flex items-center gap-1.5 rounded-full border border-themed px-2 py-1 transition hover:text-brand-600"
                    >
                      <Avatar src={m.avatar} name={m.name} size="xs" />
                      {m.name}
                    </Link>
                  ))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="surface-card mb-5 flex flex-col gap-3 rounded-xl border p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1">
            {SORTS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSort(option.value)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  sort === option.value
                    ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                    : 'text-muted hover:text-heading'
                }`}
              >
                <IconBase name={option.icon} size={15} />
                {t(option.labelKey)}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-muted">
            <IconBase name="hash" size={15} />
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="focus-ring min-w-0 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            >
              <option value="all">{t('category.allTags')}</option>
              {tags.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon="message-square"
            title={t('category.emptyTitle')}
            description={t('category.emptyDesc')}
            action={
              <button
                type="button"
                onClick={() => {
                  setTag('all')
                  setSort('recentes')
                }}
                className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body"
              >
                {t('common.clearFilters')}
              </button>
            }
          />
        ) : (
          <>
            <div className="space-y-3">
              {paged.map((topic) => (
                <TopicCard key={topic.id} topic={topic} showCategory={false} />
              ))}
            </div>
            <div className="mt-8">
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </div>
          </>
        )}
      </div>
    </>
  )
}

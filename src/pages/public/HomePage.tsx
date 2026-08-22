import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import {
  latestTopics,
  repliesOfTopic,
  topMembers,
  trendingTopics,
  unansweredTopics,
  visibleTopics,
} from '@/data/query'
import { formatNumber } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import CategoryCard from '@/components/fo/CategoryCard'
import TopicCard from '@/components/fo/TopicCard'
import MemberCard from '@/components/fo/MemberCard'

export default function HomePage() {
  const { t, i18n } = useTranslation()
  usePageTitle()
  const navigate = useNavigate()
  const [term, setTerm] = useState('')

  const categories = useForumStore((s) => s.categories)
  const topics = useForumStore((s) => s.topics)
  const replies = useForumStore((s) => s.replies)
  const members = useForumStore((s) => s.members)

  const open = useMemo(() => visibleTopics(topics), [topics])
  const trending = useMemo(() => trendingTopics(topics, 5), [topics])
  const latest = useMemo(() => latestTopics(topics, 6), [topics])
  const unanswered = useMemo(() => unansweredTopics(topics, 4), [topics])
  const featured = useMemo(() => topMembers(members, 4), [members])

  const replyCountOf = (categoryId: number) =>
    open
      .filter((topic) => topic.categoryId === categoryId)
      .reduce((sum, topic) => sum + repliesOfTopic(replies, topic.id).length, 0)

  const stats = [
    { icon: 'message-square', label: t('home.statTopics'), value: open.length },
    { icon: 'message-circle', label: t('home.statReplies'), value: replies.filter((r) => !r.hidden).length },
    { icon: 'users', label: t('home.statMembers'), value: members.filter((m) => !m.banned).length },
  ]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(term.trim() ? `/busca?q=${encodeURIComponent(term.trim())}` : '/busca')
  }

  return (
    <>
      {/* Hero com a busca em destaque */}
      <section className="relative overflow-hidden border-b border-themed bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
        <div className="relative mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 md:py-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-brand-600 shadow-theme-xs dark:bg-white/10 dark:text-brand-400">
            <IconBase name="sparkles" size={13} />
            {t('home.badge')}
          </span>
          <h1 className="mt-5 text-3xl font-bold text-heading sm:text-title-md">{t('home.title')}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-muted sm:text-base">{t('home.subtitle')}</p>

          <form onSubmit={submit} className="mx-auto mt-8 flex w-full max-w-2xl flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted">
                <IconBase name="search" size={18} />
              </span>
              <input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder={t('home.searchPlaceholder')}
                className="focus-ring surface-card h-12 w-full rounded-xl border pr-4 pl-11 text-sm text-body shadow-theme-xs placeholder:text-muted"
              />
            </div>
            <button
              type="submit"
              className="flex h-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('common.search')}
            </button>
          </form>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center gap-2 text-sm text-muted">
                <IconBase name={s.icon} size={16} className="text-brand-500" />
                <span className="font-semibold text-heading">{formatNumber(s.value, i18n.language)}</span>
                {s.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Categorias */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-heading">{t('home.categoriesTitle')}</h2>
              <p className="mt-1 text-sm text-muted">{t('home.categoriesDesc')}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} replyCount={replyCountOf(category.id)} />
            ))}
          </div>
        </section>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            {/* Em alta */}
            <section>
              <div className="flex items-center gap-2">
                <IconBase name="flame" size={18} className="text-error-500" />
                <h2 className="text-xl font-bold text-heading">{t('home.trendingTitle')}</h2>
              </div>
              <p className="mt-1 text-sm text-muted">{t('home.trendingDesc')}</p>
              <div className="mt-5 space-y-3">
                {trending.length === 0 ? (
                  <EmptyState icon="flame" title={t('home.emptyTrending')} />
                ) : (
                  trending.map((topic) => <TopicCard key={topic.id} topic={topic} />)
                )}
              </div>
            </section>

            {/* Últimos tópicos */}
            <section className="mt-10">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-xl font-bold text-heading">{t('home.latestTitle')}</h2>
                <Link to="/busca" className="text-sm font-medium text-brand-500 hover:text-brand-600">
                  {t('common.viewAll')} →
                </Link>
              </div>
              <div className="mt-5 space-y-3">
                {latest.map((topic) => (
                  <TopicCard key={topic.id} topic={topic} />
                ))}
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-8">
            <section className="surface-card rounded-2xl border p-5">
              <h2 className="text-base font-semibold text-heading">{t('home.unansweredTitle')}</h2>
              <p className="mt-1 text-xs text-muted">{t('home.unansweredDesc')}</p>
              <div className="mt-4 space-y-3">
                {unanswered.length === 0 ? (
                  <p className="text-sm text-muted">{t('home.emptyUnanswered')}</p>
                ) : (
                  unanswered.map((topic) => (
                    <Link
                      key={topic.id}
                      to={`/topico/${topic.slug}`}
                      className="block rounded-lg px-2 py-2 transition hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <p className="line-clamp-2 text-sm font-medium text-heading">{topic.title}</p>
                      <p className="mt-1 text-xs text-muted">
                        {topic.tags.map((tag) => `#${tag}`).join(' ')}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </section>

            <section>
              <h2 className="text-base font-semibold text-heading">{t('home.membersTitle')}</h2>
              <p className="mt-1 text-xs text-muted">{t('home.membersDesc')}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {featured.map((member) => (
                  <MemberCard key={member.id} member={member} />
                ))}
              </div>
            </section>

            <section className="rounded-2xl bg-brand-500 p-6 text-white">
              <IconBase name="megaphone" size={24} />
              <h2 className="mt-3 text-lg font-semibold">{t('home.ctaTitle')}</h2>
              <p className="mt-1 text-sm text-white/80">{t('home.ctaDesc')}</p>
              <Link
                to="/regras"
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-medium text-brand-600 transition hover:bg-brand-50"
              >
                {t('home.ctaButton')}
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </>
  )
}

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import {
  activityByDay,
  categoryById,
  memberById,
  newMembers,
  openReports,
  reportRows,
  repliesToday,
  score,
  trendingTopics,
  unansweredTopics,
  visibleTopics,
} from '@/data/query'
import { relativeParts } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import ActivityChart from '@/components/fo/ActivityChart'
import { ReasonPill } from '@/components/fo/StatusPill'

export default function DashboardPage() {
  const { t } = useTranslation()
  usePageTitle(t('appNav.dashboard'))

  const topics = useForumStore((s) => s.topics)
  const replies = useForumStore((s) => s.replies)
  const members = useForumStore((s) => s.members)
  const reports = useForumStore((s) => s.reports)
  const categories = useForumStore((s) => s.categories)

  const open = useMemo(() => visibleTopics(topics).filter((x) => x.status !== 'fechado'), [topics])
  const today = useMemo(() => repliesToday(replies.filter((r) => !r.hidden)), [replies])
  const queue = useMemo(() => openReports(reports), [reports])
  const fresh = useMemo(() => newMembers(members, 30), [members])
  const series = useMemo(() => activityByDay(topics, replies, 14), [topics, replies])
  const unanswered = useMemo(() => unansweredTopics(topics, 6), [topics])
  const trending = useMemo(() => trendingTopics(topics, 5), [topics])
  const recentReports = useMemo(
    () => reportRows(queue, topics, replies, members).slice(0, 5),
    [queue, topics, replies, members]
  )

  const kpis = [
    { title: t('dashboard.kpiOpen'), value: open.length, icon: 'message-square', accent: 'brand' as const },
    { title: t('dashboard.kpiReplies'), value: today.length, icon: 'message-circle', accent: 'success' as const },
    { title: t('dashboard.kpiReports'), value: queue.length, icon: 'flag', accent: 'error' as const },
    { title: t('dashboard.kpiMembers'), value: fresh.length, icon: 'users', accent: 'info' as const },
  ]

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        action={
          <Link
            to="/app/denuncias"
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="flag" size={16} />
            {t('dashboard.openQueue')}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <StatsCard key={kpi.title} title={kpi.title} value={kpi.value} icon={kpi.icon} accent={kpi.accent} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="surface-card min-w-0 rounded-2xl border p-5 xl:col-span-2">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.chartTitle')}</h2>
          <p className="mt-1 text-xs text-muted">{t('dashboard.chartDesc')}</p>
          <div className="mt-4 -mx-2 overflow-x-auto">
            <div className="min-w-[420px] px-2">
              <ActivityChart topics={series.topics} replies={series.replies} />
            </div>
          </div>
        </section>

        <section className="surface-card min-w-0 rounded-2xl border p-5">
          <div className="flex items-center gap-2">
            <IconBase name="flame" size={16} className="text-error-500" />
            <h2 className="text-base font-semibold text-heading">{t('dashboard.trendingTitle')}</h2>
          </div>
          <ul className="mt-4 space-y-3">
            {trending.map((topic) => {
              const category = categoryById(categories, topic.categoryId)
              return (
                <li key={topic.id}>
                  <Link
                    to={`/app/topicos/${topic.id}`}
                    className="block rounded-lg px-2 py-2 transition hover:bg-gray-50 dark:hover:bg-white/5"
                  >
                    <p className="line-clamp-2 text-sm font-medium text-heading">{topic.title}</p>
                    <p className="mt-1 text-xs text-muted">
                      {category?.name} · {t('topic.score')} {score(topic)} ·{' '}
                      {t('topic.replies', { count: topic.replyCount })}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="surface-card min-w-0 rounded-2xl border p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.unansweredTitle')}</h2>
            <Link to="/app/topicos" className="text-sm font-medium text-brand-500 hover:text-brand-600">
              {t('common.viewAll')}
            </Link>
          </div>
          {unanswered.length === 0 ? (
            <EmptyState icon="check-circle" title={t('dashboard.noUnanswered')} />
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {unanswered.map((topic) => {
                const when = relativeParts(topic.at)
                const author = memberById(members, topic.authorId)
                return (
                  <li key={topic.id} className="py-3 first:pt-0 last:pb-0">
                    <Link to={`/app/topicos/${topic.id}`} className="flex items-start gap-3">
                      {author && <Avatar src={author.avatar} name={author.name} size="xs" />}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-medium text-heading">{topic.title}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {author?.name} · {t(`time.${when.unit}`, { count: when.count })}
                        </p>
                      </div>
                      <IconBase name="chevron-right" size={16} className="mt-1 shrink-0 text-gray-400" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="surface-card min-w-0 rounded-2xl border p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.reportsTitle')}</h2>
            <Link to="/app/denuncias" className="text-sm font-medium text-brand-500 hover:text-brand-600">
              {t('common.viewAll')}
            </Link>
          </div>
          {recentReports.length === 0 ? (
            <EmptyState icon="shield-check" title={t('dashboard.noReports')} />
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {recentReports.map(({ report, topic, reply, reporter }) => {
                const when = relativeParts(report.at)
                const href = topic
                  ? reply
                    ? `/app/topicos/${topic.id}#resposta-${reply.id}`
                    : `/app/topicos/${topic.id}`
                  : '/app/denuncias'
                return (
                  <li key={report.id} className="py-3 first:pt-0 last:pb-0">
                    <Link to={href} className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ReasonPill reason={report.reason} />
                          <span className="text-xs text-muted">
                            {t(`time.${when.unit}`, { count: when.count })}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-sm font-medium text-heading">
                          {topic ? topic.title : t('reports.targetGone')}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                          {t('reports.reportedBy', { name: reporter?.name ?? '—' })}
                        </p>
                      </div>
                      <IconBase name="chevron-right" size={16} className="mt-1 shrink-0 text-gray-400" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

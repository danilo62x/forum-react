import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { useUiStore } from '@/stores/ui'
import { reportRows, reportsByReason } from '@/data/query'
import PageHeader from '@/components/app/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import ReportRow from '@/components/fo/ReportRow'
import type { ReportReason } from '@/data/types'

const REASONS: ReportReason[] = ['spam', 'ofensa', 'fora-do-tema', 'duplicado']

export default function ReportsPage() {
  const { t } = useTranslation()
  usePageTitle(t('appNav.reports'))

  const reports = useForumStore((s) => s.reports)
  const topics = useForumStore((s) => s.topics)
  const replies = useForumStore((s) => s.replies)
  const members = useForumStore((s) => s.members)
  const resolveReport = useForumStore((s) => s.resolveReport)
  const dismissReport = useForumStore((s) => s.dismissReport)
  const reopenReport = useForumStore((s) => s.reopenReport)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const [reason, setReason] = useState<ReportReason | 'all'>('all')
  const [showHistory, setShowHistory] = useState(false)

  const counters = useMemo(() => reportsByReason(reports), [reports])

  const rows = useMemo(() => {
    const scoped = reports.filter((r) => r.resolved === showHistory)
    const filtered = reason === 'all' ? scoped : scoped.filter((r) => r.reason === reason)
    return reportRows(filtered, topics, replies, members)
  }, [reports, reason, showHistory, topics, replies, members])

  const openCount = reports.filter((r) => !r.resolved).length

  return (
    <>
      <PageHeader
        title={t('reports.title')}
        subtitle={t('reports.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('appNav.reports') }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {counters.map((counter) => (
          <button
            key={counter.reason}
            type="button"
            onClick={() => setReason(reason === counter.reason ? 'all' : (counter.reason as ReportReason))}
            className={`surface-card rounded-2xl border p-5 text-left transition ${
              reason === counter.reason ? 'border-brand-400 ring-1 ring-brand-300' : 'hover:border-brand-300'
            }`}
          >
            <p className="text-xs text-muted">{t(`reason.${counter.reason}`)}</p>
            <p className="mt-2 text-2xl font-bold text-heading">{counter.value}</p>
          </button>
        ))}
      </div>

      <div className="surface-card mt-6 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setShowHistory(false)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              !showHistory ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400' : 'text-muted'
            }`}
          >
            {t('reports.tabQueue', { count: openCount })}
          </button>
          <button
            type="button"
            onClick={() => setShowHistory(true)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              showHistory ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400' : 'text-muted'
            }`}
          >
            {t('reports.tabHistory')}
          </button>
        </div>

        <label className="flex min-w-0 items-center gap-2 text-sm text-muted sm:ml-auto">
          <IconBase name="filter" size={15} />
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as ReportReason | 'all')}
            className="focus-ring min-w-0 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          >
            <option value="all">{t('reports.allReasons')}</option>
            {REASONS.map((item) => (
              <option key={item} value={item}>
                {t(`reason.${item}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 space-y-3">
        {rows.length === 0 ? (
          <EmptyState
            icon="shield-check"
            title={showHistory ? t('reports.emptyHistoryTitle') : t('reports.emptyQueueTitle')}
            description={showHistory ? t('reports.emptyHistoryDesc') : t('reports.emptyQueueDesc')}
          />
        ) : (
          rows.map((row) => (
            <ReportRow
              key={row.report.id}
              row={row}
              onResolve={(id) => {
                resolveReport(id)
                notifySuccess(t('reports.resolvedToast'))
              }}
              onDismiss={(id) => {
                dismissReport(id)
                notifySuccess(t('reports.dismissedToast'))
              }}
              onReopen={(id) => {
                reopenReport(id)
                notifySuccess(t('reports.reopenedToast'))
              }}
            />
          ))
        )}
      </div>
    </>
  )
}

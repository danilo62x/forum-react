import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { ReasonPill } from './StatusPill'
import { formatDateTime } from '@/lib/format'
import type { ReportRowData } from '@/data/types'

interface Props {
  row: ReportRowData
  onResolve: (id: number) => void
  onDismiss: (id: number) => void
  onReopen: (id: number) => void
}

/**
 * Linha da fila de denúncias. O link leva ao alvo — quando a denúncia é de uma
 * resposta, a página abre já rolada até a âncora dela.
 */
export default function ReportRow({ row, onResolve, onDismiss, onReopen }: Props) {
  const { t, i18n } = useTranslation()
  const { report, topic, reply, reporter } = row

  const href = topic
    ? reply
      ? `/app/topicos/${topic.id}#resposta-${reply.id}`
      : `/app/topicos/${topic.id}`
    : '/app/denuncias'

  const excerpt = (reply ? reply.body : (topic?.body ?? '')).replace(/\s+/g, ' ').slice(0, 160)

  return (
    <div className={`surface-card rounded-xl border p-4 ${report.resolved ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <ReasonPill reason={report.reason} />
        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          <IconBase name={report.targetType === 'topico' ? 'message-square' : 'corner-down-right'} size={12} />
          {t(`reports.target.${report.targetType}`)}
        </span>
        {report.resolved && (
          <span className="inline-flex items-center gap-1 text-xs text-success-600 dark:text-success-500">
            <IconBase name="check" size={12} strokeWidth={2.4} />
            {t('reports.resolved')}
          </span>
        )}
        <span className="ml-auto text-xs text-muted">{formatDateTime(report.at, i18n.language)}</span>
      </div>

      <h3 className="mt-3 text-sm font-semibold text-heading">
        <Link to={href} className="transition hover:text-brand-600 dark:hover:text-brand-400">
          {topic ? topic.title : t('reports.targetGone')}
        </Link>
      </h3>

      {excerpt && <p className="mt-1 min-w-0 text-xs break-words text-muted">{excerpt}…</p>}

      <div className="mt-3 flex flex-wrap items-start gap-2 rounded-lg bg-gray-50 p-3 dark:bg-white/5">
        {reporter && <Avatar src={reporter.avatar} name={reporter.name} size="xs" />}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-heading">
            {t('reports.reportedBy', { name: reporter?.name ?? '—' })}
          </p>
          <p className="mt-0.5 text-xs break-words text-muted">{report.note}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link
          to={href}
          className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="eye" size={13} />
          {t('reports.openTarget')}
        </Link>
        {report.resolved ? (
          <button
            type="button"
            onClick={() => onReopen(report.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="refresh-cw" size={13} />
            {t('reports.reopen')}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onResolve(report.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="shield-check" size={13} />
              {t('reports.resolve')}
            </button>
            <button
              type="button"
              onClick={() => onDismiss(report.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="x" size={13} />
              {t('reports.dismiss')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

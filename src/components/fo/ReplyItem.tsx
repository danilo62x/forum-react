import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import RichBody from './RichBody'
import VoteControl from './VoteControl'
import { RolePill } from './StatusPill'
import { useForumStore } from '@/stores/forum'
import { memberById, score } from '@/data/query'
import { formatDateTime, relativeParts } from '@/lib/format'
import type { Reply, Topic } from '@/data/types'

interface Props {
  reply: Reply
  topic: Topic
  /** 0 = primeiro nível, 1 = sub-thread. */
  depth?: 0 | 1
  canModerate?: boolean
  canReply?: boolean
  highlighted?: boolean
  onReply?: (parentId: number) => void
  onReport?: (replyId: number) => void
}

export default function ReplyItem({
  reply,
  topic,
  depth = 0,
  canModerate = false,
  canReply = false,
  highlighted = false,
  onReply,
  onReport,
}: Props) {
  const { t, i18n } = useTranslation()
  const members = useForumStore((s) => s.members)
  const voteReply = useForumStore((s) => s.voteReply)
  const markBest = useForumStore((s) => s.markBest)
  const setReplyHidden = useForumStore((s) => s.setReplyHidden)
  const markSpam = useForumStore((s) => s.markSpam)
  const removeReply = useForumStore((s) => s.removeReply)
  const currentMemberId = useForumStore((s) => s.currentMemberId)
  const vote = useForumStore((s) => s.replyVotes[reply.id] ?? null)

  const author = memberById(members, reply.authorId)
  const when = relativeParts(reply.at)

  const action =
    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted transition hover:bg-gray-100 hover:text-heading dark:hover:bg-white/5'

  if (reply.hidden && !canModerate) {
    return (
      <div
        id={`resposta-${reply.id}`}
        className="rounded-xl border border-dashed border-themed px-4 py-3 text-xs text-muted"
      >
        {t('topic.hiddenReply')}
      </div>
    )
  }

  return (
    <div
      id={`resposta-${reply.id}`}
      className={`surface-card scroll-mt-24 rounded-xl border p-4 transition ${
        highlighted ? 'ring-2 ring-brand-400' : ''
      } ${reply.best ? 'border-success-300 dark:border-success-500/40' : ''} ${
        reply.hidden ? 'opacity-60' : ''
      }`}
    >
      {reply.best && (
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-success-50 px-2.5 py-1 text-xs font-semibold text-success-700 dark:bg-success-500/15 dark:text-success-500">
          <IconBase name="check-circle" size={13} strokeWidth={2.2} />
          {t('topic.bestReply')}
        </p>
      )}
      {reply.hidden && canModerate && (
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-error-50 px-2.5 py-1 text-xs font-semibold text-error-600 dark:bg-error-500/15 dark:text-error-500">
          <IconBase name="eye-off" size={13} strokeWidth={2.2} />
          {t('topic.hiddenBadge')}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {author && (
          <Link to={`/membro/${author.slug}`} className="flex min-w-0 items-center gap-2">
            <Avatar src={author.avatar} name={author.name} size={depth === 0 ? 'sm' : 'xs'} />
            <span className="truncate text-sm font-semibold text-heading">{author.name}</span>
          </Link>
        )}
        {author && author.role !== 'membro' && <RolePill role={author.role} />}
        <span className="text-xs text-muted" title={formatDateTime(reply.at, i18n.language)}>
          {t(`time.${when.unit}`, { count: when.count })}
        </span>
        {reply.edited && <span className="text-xs text-muted">· {t('topic.edited')}</span>}
      </div>

      <RichBody text={reply.body} className="mt-2" />

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-themed pt-3">
        <VoteControl
          score={score(reply)}
          vote={vote}
          onVote={(direction) => voteReply(reply.id, direction)}
          orientation="horizontal"
          size="sm"
        />

        {canReply && depth === 0 && onReply && (
          <button type="button" className={action} onClick={() => onReply(reply.id)}>
            <IconBase name="corner-down-right" size={13} />
            {t('topic.reply')}
          </button>
        )}
        {canReply && depth === 1 && onReply && (
          <button type="button" className={action} onClick={() => onReply(reply.parentId ?? reply.id)}>
            <IconBase name="corner-down-right" size={13} />
            {t('topic.replyInThread')}
          </button>
        )}

        {onReport && !canModerate && (
          <button type="button" className={action} onClick={() => onReport(reply.id)}>
            <IconBase name="flag" size={13} />
            {t('topic.report')}
          </button>
        )}

        {canModerate && (
          <div className="ml-auto flex flex-wrap items-center gap-1">
            <button
              type="button"
              className={action}
              onClick={() => markBest(topic.id, reply.id)}
              title={t('moderation.markBest')}
            >
              <IconBase name="check-circle" size={13} />
              <span className="hidden sm:inline">{t('moderation.markBest')}</span>
            </button>
            <button
              type="button"
              className={action}
              onClick={() => setReplyHidden(reply.id, !reply.hidden)}
              title={reply.hidden ? t('moderation.approve') : t('moderation.hide')}
            >
              <IconBase name={reply.hidden ? 'eye' : 'eye-off'} size={13} />
              <span className="hidden sm:inline">
                {reply.hidden ? t('moderation.approve') : t('moderation.hide')}
              </span>
            </button>
            <button
              type="button"
              className={action}
              onClick={() => markSpam(reply.id, currentMemberId)}
              title={t('moderation.markSpam')}
            >
              <IconBase name="alert-triangle" size={13} />
              <span className="hidden sm:inline">{t('moderation.markSpam')}</span>
            </button>
            <button
              type="button"
              className={`${action} text-error-500 hover:text-error-600`}
              onClick={() => removeReply(reply.id)}
              title={t('common.remove')}
            >
              <IconBase name="trash" size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

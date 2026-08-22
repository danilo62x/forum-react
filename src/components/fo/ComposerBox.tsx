import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { useForumStore } from '@/stores/forum'
import { useComposerStore } from '@/stores/composer'
import { useUiStore } from '@/stores/ui'
import { isMuted, memberById, replyById } from '@/data/query'
import type { Member, Reply, Topic } from '@/data/types'

interface Props {
  topic: Topic
  /** Quem está escrevendo. `undefined` = visitante não identificado. */
  author: Member | undefined
  onSubmitted?: (reply: Reply) => void
}

/**
 * Caixa de resposta com rascunho por tópico. Some para quem está silenciado,
 * banido ou quando o tópico está fechado — a regra é do fórum, não da tela.
 */
export default function ComposerBox({ topic, author, onSubmitted }: Props) {
  const { t } = useTranslation()
  const members = useForumStore((s) => s.members)
  const replies = useForumStore((s) => s.replies)
  const addReply = useForumStore((s) => s.addReply)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const draft = useComposerStore((s) => s.drafts[topic.id]) ?? { body: '', parentId: null, at: '' }
  const setBody = useComposerStore((s) => s.setBody)
  const setParent = useComposerStore((s) => s.setParent)
  const clearDraft = useComposerStore((s) => s.clearDraft)

  const notice = (icon: string, text: string) => (
    <div className="surface-card flex items-start gap-3 rounded-xl border border-dashed p-4 text-sm text-muted">
      <IconBase name={icon} size={18} className="mt-0.5 shrink-0" />
      <p className="min-w-0">{text}</p>
    </div>
  )

  if (topic.status === 'fechado') return notice('lock', t('topic.closedNotice'))
  if (!author)
    return (
      <div className="surface-card flex flex-col gap-3 rounded-xl border border-dashed p-4 text-sm text-muted sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1">{t('topic.loginNotice')}</p>
        <Link
          to="/login"
          className="flex h-10 shrink-0 items-center justify-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {t('nav.login')}
        </Link>
      </div>
    )
  if (author.banned) return notice('user-x', t('topic.bannedNotice'))
  if (isMuted(author) && author.mutedUntil) {
    const days = Math.max(1, Math.ceil((new Date(author.mutedUntil).getTime() - Date.now()) / 86400000))
    return notice('volume-x', t('topic.mutedNotice', { time: t('duration.days', { count: days }) }))
  }

  const parent = draft.parentId !== null ? replyById(replies, draft.parentId) : undefined
  const parentAuthor = parent ? memberById(members, parent.authorId) : undefined

  const submit = () => {
    const reply = addReply(topic.id, author.id, draft.body, draft.parentId)
    if (!reply) return
    clearDraft(topic.id)
    notifySuccess(t('topic.replySent'))
    onSubmitted?.(reply)
  }

  return (
    <div className="surface-card rounded-xl border p-4">
      <div className="flex items-center gap-3">
        <Avatar src={author.avatar} name={author.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-heading">{author.name}</p>
          <p className="text-xs text-muted">{t('topic.composerHint')}</p>
        </div>
      </div>

      {parent && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
          <IconBase name="corner-down-right" size={13} />
          <span className="min-w-0 flex-1 truncate">
            {t('topic.replyingTo', { name: parentAuthor?.name ?? '' })}
          </span>
          <button
            type="button"
            onClick={() => setParent(topic.id, null)}
            className="shrink-0 rounded-md p-1 hover:bg-white/40 dark:hover:bg-white/10"
            aria-label={t('common.cancel')}
          >
            <IconBase name="x" size={13} />
          </button>
        </div>
      )}

      <textarea
        value={draft.body}
        onChange={(e) => setBody(topic.id, e.target.value)}
        rows={5}
        placeholder={t('topic.composerPlaceholder')}
        className="focus-ring mt-3 w-full resize-y rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">
          {draft.body.trim() ? t('topic.draftSaved') : t('topic.markdownHint')}
        </p>
        <div className="flex items-center gap-2">
          {draft.body.trim() && (
            <button
              type="button"
              onClick={() => clearDraft(topic.id)}
              className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {t('topic.discardDraft')}
            </button>
          )}
          <button
            type="button"
            disabled={!draft.body.trim()}
            onClick={submit}
            className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IconBase name="send" size={15} />
            {t('topic.sendReply')}
          </button>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { useUiStore } from '@/stores/ui'
import { categoryById, memberById, score, topicById } from '@/data/query'
import { formatDateTime, formatNumber } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import RichBody from '@/components/fo/RichBody'
import ReplyTree from '@/components/fo/ReplyTree'
import { SolvedPill, TopicStatusPill } from '@/components/fo/StatusPill'

export default function TopicDetailPage() {
  const { t, i18n } = useTranslation()
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const topics = useForumStore((s) => s.topics)
  const categories = useForumStore((s) => s.categories)
  const members = useForumStore((s) => s.members)
  const replies = useForumStore((s) => s.replies)
  const togglePinned = useForumStore((s) => s.togglePinned)
  const toggleClosed = useForumStore((s) => s.toggleClosed)
  const setTopicStatus = useForumStore((s) => s.setTopicStatus)
  const moveTopic = useForumStore((s) => s.moveTopic)
  const removeTopic = useForumStore((s) => s.removeTopic)
  const addReply = useForumStore((s) => s.addReply)
  const currentMemberId = useForumStore((s) => s.currentMemberId)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const topic = topicById(topics, Number(id))
  usePageTitle(topic?.title)

  const [highlight, setHighlight] = useState<number | null>(null)
  const [staffReply, setStaffReply] = useState('')
  const [parentId, setParentId] = useState<number | null>(null)
  const [moveOpen, setMoveOpen] = useState(false)
  const [moveTo, setMoveTo] = useState('')
  const [removeOpen, setRemoveOpen] = useState(false)

  useEffect(() => {
    if (!location.hash.startsWith('#resposta-')) {
      setHighlight(null)
      return
    }
    const replyId = Number(location.hash.replace('#resposta-', ''))
    if (!Number.isFinite(replyId)) return
    setHighlight(replyId)
    const timer = window.setTimeout(() => {
      document.getElementById(`resposta-${replyId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [location.hash, id])

  if (!topic) {
    return (
      <EmptyState
        icon="message-square"
        title={t('topic.notFoundTitle')}
        description={t('topic.notFoundDesc')}
        action={
          <Link to="/app/topicos" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white">
            {t('appNav.topics')}
          </Link>
        }
      />
    )
  }

  const category = categoryById(categories, topic.categoryId)
  const author = memberById(members, topic.authorId)

  const actionBtn =
    'inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-2 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800'

  const sendStaffReply = () => {
    const reply = addReply(topic.id, currentMemberId, staffReply, parentId)
    if (!reply) return
    setStaffReply('')
    setParentId(null)
    notifySuccess(t('moderation.staffReplySent'))
  }

  return (
    <>
      <PageHeader
        title={t('topicDetail.title')}
        subtitle={t('topicDetail.subtitle')}
        crumbs={[
          { label: t('appNav.dashboard'), href: '/app' },
          { label: t('appNav.topics'), href: '/app/topicos' },
          { label: topic.title },
        ]}
        action={
          <Link
            to={`/topico/${topic.slug}`}
            className="flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="globe" size={16} />
            {t('topicDetail.viewPublic')}
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <article className="surface-card rounded-2xl border p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <TopicStatusPill status={topic.status} />
              {topic.solved && <SolvedPill />}
              {category && <span className="text-xs text-muted">{category.name}</span>}
            </div>
            <h2 className="mt-3 text-xl font-bold text-heading">{topic.title}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              {author && (
                <span className="flex items-center gap-2">
                  <Avatar src={author.avatar} name={author.name} size="xs" />
                  <Link to={`/membro/${author.slug}`} className="font-medium text-heading hover:text-brand-600">
                    {author.name}
                  </Link>
                </span>
              )}
              <span>{formatDateTime(topic.at, i18n.language)}</span>
              <span className="flex items-center gap-1">
                <IconBase name="eye" size={13} />
                {formatNumber(topic.views, i18n.language)}
              </span>
              <span className="flex items-center gap-1">
                <IconBase name="trending-up" size={13} />
                {t('topic.score')} {score(topic)}
              </span>
            </div>
            <RichBody text={topic.body} className="mt-4" />
          </article>

          <section className="mt-6">
            <h3 className="text-base font-semibold text-heading">
              {t('topic.replies', { count: topic.replyCount })}
            </h3>
            <p className="mt-1 text-xs text-muted">{t('topicDetail.repliesHint')}</p>
            <div className="mt-4">
              <ReplyTree
                topic={topic}
                canModerate
                canReply
                highlightId={highlight}
                onReply={(pid) => {
                  setParentId(pid)
                  document.getElementById('resposta-da-equipe')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }}
              />
            </div>
          </section>

          <section id="resposta-da-equipe" className="surface-card mt-6 scroll-mt-24 rounded-2xl border p-5">
            <h3 className="text-base font-semibold text-heading">{t('moderation.staffReplyTitle')}</h3>
            <p className="mt-1 text-xs text-muted">{t('moderation.staffReplyDesc')}</p>
            {parentId !== null && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
                <IconBase name="corner-down-right" size={13} />
                <span className="min-w-0 flex-1 truncate">
                  {t('topic.replyingTo', {
                    name: memberById(members, replies.find((r) => r.id === parentId)?.authorId ?? 0)?.name ?? '',
                  })}
                </span>
                <button type="button" onClick={() => setParentId(null)} className="shrink-0 rounded-md p-1">
                  <IconBase name="x" size={13} />
                </button>
              </div>
            )}
            <textarea
              rows={4}
              value={staffReply}
              onChange={(e) => setStaffReply(e.target.value)}
              placeholder={t('moderation.staffReplyPlaceholder')}
              className="focus-ring mt-3 w-full resize-y rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={!staffReply.trim()}
                onClick={sendStaffReply}
                className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
              >
                <IconBase name="send" size={15} />
                {t('moderation.staffReplySend')}
              </button>
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <section className="surface-card rounded-2xl border p-5">
            <h3 className="text-base font-semibold text-heading">{t('topicDetail.actionsTitle')}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={actionBtn} onClick={() => togglePinned(topic.id)}>
                <IconBase name="pin" size={14} />
                {topic.status === 'fixado' ? t('moderation.unpin') : t('moderation.pin')}
              </button>
              <button type="button" className={actionBtn} onClick={() => toggleClosed(topic.id)}>
                <IconBase name={topic.status === 'fechado' ? 'unlock' : 'lock'} size={14} />
                {topic.status === 'fechado' ? t('moderation.reopen') : t('moderation.close')}
              </button>
              <button
                type="button"
                className={actionBtn}
                onClick={() => setTopicStatus(topic.id, topic.status === 'oculto' ? 'aberto' : 'oculto')}
              >
                <IconBase name={topic.status === 'oculto' ? 'eye' : 'eye-off'} size={14} />
                {topic.status === 'oculto' ? t('moderation.approve') : t('moderation.hide')}
              </button>
              <button
                type="button"
                className={actionBtn}
                onClick={() => {
                  setMoveTo(String(topic.categoryId))
                  setMoveOpen(true)
                }}
              >
                <IconBase name="move" size={14} />
                {t('moderation.move')}
              </button>
              <button
                type="button"
                className={`${actionBtn} text-error-600 hover:text-error-700`}
                onClick={() => setRemoveOpen(true)}
              >
                <IconBase name="trash" size={14} />
                {t('common.remove')}
              </button>
            </div>
          </section>

          <section className="surface-card rounded-2xl border p-5">
            <h3 className="text-base font-semibold text-heading">{t('topic.aboutTitle')}</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('common.status')}</dt>
                <dd>
                  <TopicStatusPill status={topic.status} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('topic.score')}</dt>
                <dd className="font-semibold text-heading">{score(topic)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('topic.replyTotal')}</dt>
                <dd className="font-semibold text-heading">{topic.replyCount}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('topicDetail.solved')}</dt>
                <dd className="font-semibold text-heading">{topic.solved ? t('common.yes') : t('common.no')}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      <ModalBase
        open={moveOpen}
        onClose={() => setMoveOpen(false)}
        title={t('moderation.moveTitle')}
        subtitle={topic.title}
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                moveTopic(topic.id, Number(moveTo))
                setMoveOpen(false)
                notifySuccess(t('moderation.moved'))
              }}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </>
        )}
      >
        <label className="mb-2 block text-sm font-medium text-heading">{t('search.category')}</label>
        <select
          value={moveTo}
          onChange={(e) => setMoveTo(e.target.value)}
          className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </ModalBase>

      <ModalBase
        open={removeOpen}
        onClose={() => setRemoveOpen(false)}
        title={t('moderation.removeTitle')}
        subtitle={topic.title}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                removeTopic(topic.id)
                notifySuccess(t('moderation.removed'))
                navigate('/app/topicos')
              }}
              className="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white hover:bg-error-600"
            >
              {t('common.remove')}
            </button>
          </>
        )}
      >
        <p className="text-sm text-muted">{t('moderation.removeDesc')}</p>
      </ModalBase>
    </>
  )
}

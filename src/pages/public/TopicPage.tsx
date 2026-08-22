import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useComposerStore } from '@/stores/composer'
import { categoryById, memberById, relatedTopics, score, topicBySlug } from '@/data/query'
import { formatDateTime, formatNumber, relativeParts } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import Breadcrumb from '@/components/ui/Breadcrumb'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import RichBody from '@/components/fo/RichBody'
import VoteControl from '@/components/fo/VoteControl'
import ReplyTree from '@/components/fo/ReplyTree'
import ComposerBox from '@/components/fo/ComposerBox'
import { SolvedPill, TopicStatusPill } from '@/components/fo/StatusPill'
import type { ReportReason } from '@/data/types'

const REASONS: ReportReason[] = ['spam', 'ofensa', 'fora-do-tema', 'duplicado']

export default function TopicPage() {
  const { t, i18n } = useTranslation()
  const { slug = '' } = useParams()
  const location = useLocation()

  const topics = useForumStore((s) => s.topics)
  const categories = useForumStore((s) => s.categories)
  const members = useForumStore((s) => s.members)
  const voteTopic = useForumStore((s) => s.voteTopic)
  const registerView = useForumStore((s) => s.registerView)
  const addReport = useForumStore((s) => s.addReport)
  const currentMemberId = useForumStore((s) => s.currentMemberId)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const setParent = useComposerStore((s) => s.setParent)
  const user = useAuthStore((s) => s.user)

  const topic = topicBySlug(topics, slug)
  const vote = useForumStore((s) => (topic ? (s.topicVotes[topic.id] ?? null) : null))
  usePageTitle(topic?.title)

  const [reportOpen, setReportOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason>('spam')
  const [note, setNote] = useState('')
  const [reportTarget, setReportTarget] = useState<{ type: 'topico' | 'resposta'; id: number } | null>(null)
  const [highlight, setHighlight] = useState<number | null>(null)

  // Uma visita por abertura do tópico.
  useEffect(() => {
    if (topic) registerView(topic.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.id])

  // Âncora #resposta-<id>: rola até a resposta e a destaca por um instante.
  useEffect(() => {
    if (!location.hash.startsWith('#resposta-')) {
      setHighlight(null)
      return
    }
    const id = Number(location.hash.replace('#resposta-', ''))
    if (!Number.isFinite(id)) return
    setHighlight(id)
    const timer = window.setTimeout(() => {
      document.getElementById(`resposta-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [location.hash, topic?.id])

  const related = useMemo(() => (topic ? relatedTopics(topics, topic, 4) : []), [topics, topic])

  if (!topic) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <EmptyState
          icon="message-square"
          title={t('topic.notFoundTitle')}
          description={t('topic.notFoundDesc')}
          action={
            <Link to="/" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white">
              {t('notFound.home')}
            </Link>
          }
        />
      </div>
    )
  }

  const category = categoryById(categories, topic.categoryId)
  const author = memberById(members, topic.authorId)
  const me = user ? memberById(members, user.memberId) : undefined
  const when = relativeParts(topic.at)

  const openReport = (type: 'topico' | 'resposta', id: number) => {
    setReportTarget({ type, id })
    setReason('spam')
    setNote('')
    setReportOpen(true)
  }

  const sendReport = () => {
    if (!reportTarget) return
    addReport(reportTarget.type, reportTarget.id, me?.id ?? currentMemberId, reason, note.trim() || t('report.noNote'))
    setReportOpen(false)
    notifySuccess(t('report.sent'))
  }

  const onReply = (parentId: number) => {
    setParent(topic.id, parentId)
    document.getElementById('caixa-de-resposta')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.home'), href: '/', icon: 'grid' },
          ...(category ? [{ label: category.name, href: `/categoria/${category.slug}` }] : []),
          { label: topic.title },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {/* Post de abertura */}
          <article className="surface-card rounded-2xl border p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <TopicStatusPill status={topic.status} />
              {topic.solved && <SolvedPill />}
              {category && (
                <Link
                  to={`/categoria/${category.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                  style={{ backgroundColor: `${category.color}1a`, color: category.color }}
                >
                  <IconBase name={category.icon} size={12} strokeWidth={2.2} />
                  {category.name}
                </Link>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-bold text-heading">{topic.title}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              {author && (
                <Link to={`/membro/${author.slug}`} className="flex items-center gap-2 transition hover:text-brand-600">
                  <Avatar src={author.avatar} name={author.name} size="sm" />
                  <span className="font-semibold text-heading">{author.name}</span>
                </Link>
              )}
              <span title={formatDateTime(topic.at, i18n.language)}>
                {t(`time.${when.unit}`, { count: when.count })}
              </span>
              <span className="flex items-center gap-1">
                <IconBase name="eye" size={13} />
                {formatNumber(topic.views, i18n.language)}
              </span>
            </div>

            <div className="mt-4 flex gap-4">
              <VoteControl
                score={score(topic)}
                vote={vote}
                onVote={(direction) => voteTopic(topic.id, direction)}
              />
              <RichBody text={topic.body} className="min-w-0 flex-1" />
            </div>

            {topic.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {topic.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/busca?tag=${encodeURIComponent(tag)}`}
                    className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[11px] text-gray-600 transition hover:text-brand-600 dark:bg-gray-800 dark:text-gray-300"
                  >
                    <IconBase name="hash" size={10} strokeWidth={2.4} />
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-themed pt-4">
              <button
                type="button"
                onClick={() => openReport('topico', topic.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="flag" size={13} />
                {t('topic.report')}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href)
                  notifySuccess(t('topic.linkCopied'))
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="link" size={13} />
                {t('topic.copyLink')}
              </button>
            </div>
          </article>

          {/* Respostas */}
          <section className="mt-8">
            <h2 className="text-lg font-bold text-heading">{t('topic.replies', { count: topic.replyCount })}</h2>
            <div className="mt-4">
              <ReplyTree
                topic={topic}
                canReply={Boolean(me) && topic.status !== 'fechado'}
                highlightId={highlight}
                onReply={onReply}
                onReport={(id) => openReport('resposta', id)}
              />
            </div>
          </section>

          <section id="caixa-de-resposta" className="mt-8 scroll-mt-24">
            <h2 className="mb-3 text-lg font-bold text-heading">{t('topic.yourReply')}</h2>
            <ComposerBox topic={topic} author={me} />
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <section className="surface-card rounded-2xl border p-5">
            <h2 className="text-base font-semibold text-heading">{t('topic.aboutTitle')}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('topic.score')}</dt>
                <dd className="font-semibold text-heading">{score(topic)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('topic.replyTotal')}</dt>
                <dd className="font-semibold text-heading">{topic.replyCount}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('topic.views')}</dt>
                <dd className="font-semibold text-heading">{formatNumber(topic.views, i18n.language)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('topic.created')}</dt>
                <dd className="font-semibold text-heading">{formatDateTime(topic.at, i18n.language)}</dd>
              </div>
            </dl>
          </section>

          {related.length > 0 && (
            <section className="surface-card rounded-2xl border p-5">
              <h2 className="text-base font-semibold text-heading">{t('topic.relatedTitle')}</h2>
              <ul className="mt-4 space-y-3">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/topico/${item.slug}`}
                      className="block rounded-lg px-2 py-2 transition hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <p className="line-clamp-2 text-sm font-medium text-heading">{item.title}</p>
                      <p className="mt-1 text-xs text-muted">
                        {t('topic.replies', { count: item.replyCount })} · {t('topic.score')} {score(item)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <ModalBase
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={t('report.title')}
        subtitle={t('report.subtitle')}
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={sendReport}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              {t('report.send')}
            </button>
          </>
        )}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('report.reason')}</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
            >
              {REASONS.map((item) => (
                <option key={item} value={item}>
                  {t(`reason.${item}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('report.note')}</label>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('report.notePlaceholder')}
              className="focus-ring w-full resize-y rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
            />
            <p className="mt-1 text-xs text-muted">{t('report.noteHint')}</p>
          </div>
        </div>
      </ModalBase>
    </div>
  )
}

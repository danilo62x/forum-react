import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import {
  activityByMonth,
  isMuted,
  memberBySlug,
  repliesOfAuthor,
  score,
  topicById,
  topicsOfAuthor,
} from '@/data/query'
import { formatDate, formatNumber, relativeParts } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import Breadcrumb from '@/components/ui/Breadcrumb'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import Tabs from '@/components/ui/Tabs'
import BadgePill from '@/components/fo/BadgePill'
import TopicCard from '@/components/fo/TopicCard'
import RichBody from '@/components/fo/RichBody'
import { BannedPill, MutedPill, RolePill } from '@/components/fo/StatusPill'
import { MemberActivityChart } from '@/components/fo/ActivityChart'

export default function MemberPage() {
  const { t, i18n } = useTranslation()
  const { slug = '' } = useParams()
  const [tab, setTab] = useState(0)

  const members = useForumStore((s) => s.members)
  const topics = useForumStore((s) => s.topics)
  const replies = useForumStore((s) => s.replies)

  const member = memberBySlug(members, slug)
  usePageTitle(member?.name)

  const ownTopics = useMemo(() => (member ? topicsOfAuthor(topics, member.id) : []), [topics, member])
  const ownReplies = useMemo(() => (member ? repliesOfAuthor(replies, member.id) : []), [replies, member])
  const activity = useMemo(
    () => (member ? activityByMonth(member, topics, replies, 6) : []),
    [member, topics, replies]
  )

  if (!member) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <EmptyState
          icon="user"
          title={t('member.notFoundTitle')}
          description={t('member.notFoundDesc')}
          action={
            <Link to="/" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white">
              {t('notFound.home')}
            </Link>
          }
        />
      </div>
    )
  }

  const stats = [
    { label: t('member.statReputation'), value: formatNumber(member.reputation, i18n.language), icon: 'star' },
    { label: t('member.statTopics'), value: member.topicCount, icon: 'message-square' },
    { label: t('member.statReplies'), value: member.replyCount, icon: 'message-circle' },
    {
      label: t('member.statBest'),
      value: ownReplies.filter((r) => r.best).length,
      icon: 'check-circle',
    },
  ]

  const tabs = [
    {
      label: t('member.tabTopics'),
      icon: 'message-square',
      content:
        ownTopics.length === 0 ? (
          <EmptyState icon="message-square" title={t('member.emptyTopics')} />
        ) : (
          <div className="space-y-3">
            {ownTopics.map((topic) => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        ),
    },
    {
      label: t('member.tabReplies'),
      icon: 'message-circle',
      content:
        ownReplies.length === 0 ? (
          <EmptyState icon="message-circle" title={t('member.emptyReplies')} />
        ) : (
          <div className="space-y-3">
            {ownReplies.map((reply) => {
              const parent = topicById(topics, reply.topicId)
              const when = relativeParts(reply.at)
              return (
                <article key={reply.id} className="surface-card rounded-xl border p-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    {reply.best && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2 py-0.5 font-semibold text-success-700 dark:bg-success-500/15 dark:text-success-500">
                        <IconBase name="check-circle" size={11} strokeWidth={2.4} />
                        {t('topic.bestReply')}
                      </span>
                    )}
                    <span>{t(`time.${when.unit}`, { count: when.count })}</span>
                    <span>· {t('member.replyScore', { value: score(reply) })}</span>
                  </div>
                  {parent && (
                    <h3 className="mt-1.5 text-sm font-semibold text-heading">
                      <Link
                        to={`/topico/${parent.slug}#resposta-${reply.id}`}
                        className="transition hover:text-brand-600 dark:hover:text-brand-400"
                      >
                        {parent.title}
                      </Link>
                    </h3>
                  )}
                  <RichBody text={reply.body} clamp={220} className="mt-1.5" />
                </article>
              )
            })}
          </div>
        ),
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.home'), href: '/', icon: 'grid' },
          { label: t('member.breadcrumb') },
          { label: member.name },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-3">
        <aside className="min-w-0 space-y-6">
          <section className="surface-card rounded-2xl border p-6 text-center">
            <div className="flex justify-center">
              <Avatar src={member.avatar} name={member.name} size="xl" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-heading">{member.name}</h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              <RolePill role={member.role} />
              {member.banned ? (
                <BannedPill />
              ) : isMuted(member) && member.mutedUntil ? (
                <MutedPill until={member.mutedUntil} />
              ) : null}
            </div>
            <p className="mt-4 text-sm text-muted">{member.bio}</p>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
              <IconBase name="calendar" size={13} />
              {t('member.joined', { date: formatDate(member.joinedAt, i18n.language) })}
            </p>
          </section>

          <section className="surface-card rounded-2xl border p-5">
            <h2 className="text-base font-semibold text-heading">{t('member.badgesTitle')}</h2>
            {member.badges.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{t('member.noBadges')}</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {member.badges.map((badge) => (
                  <BadgePill key={badge} name={badge} />
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-muted">{t('member.badgesHint')}</p>
          </section>
        </aside>

        <div className="min-w-0 lg:col-span-2">
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="surface-card rounded-xl border p-4">
                <IconBase name={s.icon} size={18} className="text-brand-500" />
                <p className="mt-2 text-lg font-bold text-heading">{s.value}</p>
                <p className="text-[11px] text-muted">{s.label}</p>
              </div>
            ))}
          </section>

          <section className="surface-card mt-6 rounded-2xl border p-5">
            <h2 className="text-base font-semibold text-heading">{t('member.activityTitle')}</h2>
            <p className="mt-1 text-xs text-muted">{t('member.activityDesc')}</p>
            <div className="mt-3 -mx-2 overflow-x-auto">
              <div className="min-w-[320px] px-2">
                <MemberActivityChart data={activity} />
              </div>
            </div>
          </section>

          <section className="mt-6">
            <Tabs tabs={tabs} value={tab} onChange={setTab} />
          </section>
        </div>
      </div>
    </div>
  )
}

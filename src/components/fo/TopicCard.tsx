import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import VoteControl from './VoteControl'
import { SolvedPill, TopicStatusPill } from './StatusPill'
import { useForumStore } from '@/stores/forum'
import { categoryById, memberById, score } from '@/data/query'
import { formatNumber, relativeParts } from '@/lib/format'
import type { Topic } from '@/data/types'

interface Props {
  topic: Topic
  showCategory?: boolean
  compact?: boolean
}

/** Linha de tópico usada na home, na categoria e nos blocos de destaque. */
export default function TopicCard({ topic, showCategory = true, compact = false }: Props) {
  const { t, i18n } = useTranslation()
  const categories = useForumStore((s) => s.categories)
  const members = useForumStore((s) => s.members)
  const voteTopic = useForumStore((s) => s.voteTopic)
  const vote = useForumStore((s) => s.topicVotes[topic.id] ?? null)

  const category = categoryById(categories, topic.categoryId)
  const author = memberById(members, topic.authorId)
  const last = relativeParts(topic.lastReplyAt)

  return (
    <article className="surface-card flex gap-4 rounded-xl border p-4 transition hover:border-brand-300 dark:hover:border-brand-500/40">
      {!compact && (
        <VoteControl
          score={score(topic)}
          vote={vote}
          onVote={(direction) => voteTopic(topic.id, direction)}
          size="sm"
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {topic.status !== 'aberto' && <TopicStatusPill status={topic.status} />}
          {topic.solved && <SolvedPill />}
          {showCategory && category && (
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

        <h3 className="mt-2 text-base font-semibold text-heading">
          <Link to={`/topico/${topic.slug}`} className="transition hover:text-brand-600 dark:hover:text-brand-400">
            {topic.title}
          </Link>
        </h3>

        {topic.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {topic.tags.map((tag) => (
              <Link
                key={tag}
                to={`/busca?tag=${encodeURIComponent(tag)}`}
                className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600 transition hover:text-brand-600 dark:bg-gray-800 dark:text-gray-300"
              >
                <IconBase name="hash" size={10} strokeWidth={2.4} />
                {tag}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          {author && (
            <Link to={`/membro/${author.slug}`} className="flex items-center gap-2 transition hover:text-brand-600">
              <Avatar src={author.avatar} name={author.name} size="xs" />
              <span className="font-medium">{author.name}</span>
            </Link>
          )}
          <span className="flex items-center gap-1">
            <IconBase name="message-circle" size={13} />
            {t('topic.replies', { count: topic.replyCount })}
          </span>
          <span className="flex items-center gap-1">
            <IconBase name="eye" size={13} />
            {formatNumber(topic.views, i18n.language)}
          </span>
          <span className="flex items-center gap-1">
            <IconBase name="clock" size={13} />
            {t('topic.lastReply', { time: t(`time.${last.unit}`, { count: last.count }) })}
          </span>
        </div>
      </div>
    </article>
  )
}

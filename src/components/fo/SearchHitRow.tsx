import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { SolvedPill } from './StatusPill'
import { useForumStore } from '@/stores/forum'
import { categoryById, memberById } from '@/data/query'
import { relativeParts } from '@/lib/format'
import type { SearchHit } from '@/data/types'

interface Props {
  hit: SearchHit
}

/** Resultado da busca com o trecho destacado e âncora até a resposta. */
export default function SearchHitRow({ hit }: Props) {
  const { t } = useTranslation()
  const categories = useForumStore((s) => s.categories)
  const members = useForumStore((s) => s.members)

  const category = categoryById(categories, hit.topic.categoryId)
  const author = memberById(members, hit.reply ? hit.reply.authorId : hit.topic.authorId)
  const when = relativeParts(hit.reply ? hit.reply.at : hit.topic.at)
  const href = hit.reply ? `/topico/${hit.topic.slug}#resposta-${hit.reply.id}` : `/topico/${hit.topic.slug}`

  return (
    <article className="surface-card rounded-xl border p-4 transition hover:border-brand-300 dark:hover:border-brand-500/40">
      <div className="flex flex-wrap items-center gap-2">
        {category && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
            style={{ backgroundColor: `${category.color}1a`, color: category.color }}
          >
            <IconBase name={category.icon} size={12} strokeWidth={2.2} />
            {category.name}
          </span>
        )}
        {hit.topic.solved && <SolvedPill />}
        {hit.reply && (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <IconBase name="corner-down-right" size={12} />
            {t('search.inReply')}
          </span>
        )}
      </div>

      <h3 className="mt-2 text-base font-semibold text-heading">
        <Link to={href} className="transition hover:text-brand-600 dark:hover:text-brand-400">
          {hit.topic.title}
        </Link>
      </h3>

      <p className="mt-2 min-w-0 text-sm break-words text-muted">
        {hit.snippet.before}
        {hit.snippet.match && (
          <mark className="rounded bg-warning-100 px-0.5 text-heading dark:bg-warning-500/25">
            {hit.snippet.match}
          </mark>
        )}
        {hit.snippet.after}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        {author && (
          <span className="flex items-center gap-2">
            <Avatar src={author.avatar} name={author.name} size="xs" />
            {author.name}
          </span>
        )}
        <span className="flex items-center gap-1">
          <IconBase name="clock" size={13} />
          {t(`time.${when.unit}`, { count: when.count })}
        </span>
        <span className="flex items-center gap-1">
          <IconBase name="message-circle" size={13} />
          {t('topic.replies', { count: hit.topic.replyCount })}
        </span>
      </div>
    </article>
  )
}

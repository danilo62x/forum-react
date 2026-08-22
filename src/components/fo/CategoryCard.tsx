import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import Avatar, { AvatarGroup } from '@/components/ui/Avatar'
import { useForumStore } from '@/stores/forum'
import { memberById } from '@/data/query'
import type { Category } from '@/data/types'

interface Props {
  category: Category
  /** Contagem de respostas da categoria — derivada por quem chama. */
  replyCount?: number
}

export default function CategoryCard({ category, replyCount = 0 }: Props) {
  const { t } = useTranslation()
  const members = useForumStore((s) => s.members)
  const moderators = category.moderatorIds
    .map((id) => memberById(members, id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))

  return (
    <Link
      to={`/categoria/${category.slug}`}
      className="surface-card group flex h-full flex-col rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-theme-md"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${category.color}1a`, color: category.color }}
        >
          <IconBase name={category.icon} size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-heading transition group-hover:text-brand-600 dark:group-hover:text-brand-400">
            {category.name}
          </h3>
          <p className="text-xs text-muted">
            {t('category.topicCount', { count: category.topicCount })} ·{' '}
            {t('category.replyCount', { count: replyCount })}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-3 min-w-0 text-sm text-muted">{category.description}</p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-themed pt-4">
        <div className="flex min-w-0 items-center gap-2">
          <AvatarGroup size="xs">
            {moderators.slice(0, 3).map((m) => (
              <Avatar key={m.id} src={m.avatar} name={m.name} size="xs" />
            ))}
          </AvatarGroup>
          <span className="truncate text-[11px] text-muted">{t('category.moderatedBy')}</span>
        </div>
        {category.staffOnly && (
          <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted">
            <IconBase name="lock" size={12} />
            {t('category.staffOnly')}
          </span>
        )}
      </div>
    </Link>
  )
}

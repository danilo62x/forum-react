import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import BadgePill from './BadgePill'
import { BannedPill, MutedPill, RolePill } from './StatusPill'
import { isMuted } from '@/data/query'
import { formatNumber } from '@/lib/format'
import type { Member } from '@/data/types'

interface Props {
  member: Member
  compact?: boolean
}

export default function MemberCard({ member, compact = false }: Props) {
  const { t, i18n } = useTranslation()
  const muted = isMuted(member)

  if (compact) {
    return (
      <Link
        to={`/membro/${member.slug}`}
        className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-gray-50 dark:hover:bg-white/5"
      >
        <Avatar src={member.avatar} name={member.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-heading">{member.name}</p>
          <p className="truncate text-xs text-muted">
            {t('member.reputation', { value: formatNumber(member.reputation, i18n.language) })}
          </p>
        </div>
        <IconBase name="chevron-right" size={16} className="text-gray-400" />
      </Link>
    )
  }

  return (
    <Link
      to={`/membro/${member.slug}`}
      className="surface-card flex h-full flex-col items-center rounded-2xl border p-5 text-center transition hover:-translate-y-0.5 hover:shadow-theme-md"
    >
      <Avatar src={member.avatar} name={member.name} size="lg" />
      <p className="mt-3 w-full truncate text-sm font-semibold text-heading">{member.name}</p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
        <RolePill role={member.role} />
        {member.banned ? <BannedPill /> : muted && member.mutedUntil ? <MutedPill until={member.mutedUntil} /> : null}
      </div>
      <p className="mt-3 text-lg font-bold text-brand-500">{formatNumber(member.reputation, i18n.language)}</p>
      <p className="text-[11px] tracking-wide text-muted uppercase">{t('member.reputationLabel')}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {member.badges.slice(0, 3).map((badge) => (
          <BadgePill key={badge} name={badge} size="sm" />
        ))}
      </div>
      <div className="mt-auto flex w-full items-center justify-center gap-4 border-t border-themed pt-4 text-xs text-muted">
        <span className="flex items-center gap-1">
          <IconBase name="message-square" size={13} />
          {member.topicCount}
        </span>
        <span className="flex items-center gap-1">
          <IconBase name="message-circle" size={13} />
          {member.replyCount}
        </span>
      </div>
    </Link>
  )
}

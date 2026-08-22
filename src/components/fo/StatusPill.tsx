import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { MemberRole, ReportReason, TopicStatus } from '@/data/types'

const STATUS_COLOR: Record<TopicStatus, 'brand' | 'success' | 'warning' | 'error' | 'gray'> = {
  aberto: 'success',
  fechado: 'gray',
  fixado: 'brand',
  oculto: 'error',
}

const STATUS_ICON: Record<TopicStatus, string> = {
  aberto: 'message-circle',
  fechado: 'lock',
  fixado: 'pin',
  oculto: 'eye-off',
}

export function TopicStatusPill({ status }: { status: TopicStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={STATUS_COLOR[status]} icon={STATUS_ICON[status]}>
      {t(`status.${status}`)}
    </Badge>
  )
}

export function SolvedPill() {
  const { t } = useTranslation()
  return (
    <Badge color="success" icon="check-circle">
      {t('status.solved')}
    </Badge>
  )
}

const ROLE_COLOR: Record<MemberRole, 'brand' | 'warning' | 'gray'> = {
  membro: 'gray',
  moderador: 'brand',
  admin: 'warning',
}

export function RolePill({ role }: { role: MemberRole }) {
  const { t } = useTranslation()
  return (
    <Badge color={ROLE_COLOR[role]} icon={role === 'membro' ? 'user' : 'shield'}>
      {t(`role.${role}`)}
    </Badge>
  )
}

const REASON_COLOR: Record<ReportReason, 'error' | 'warning' | 'gray' | 'brand'> = {
  spam: 'error',
  ofensa: 'warning',
  'fora-do-tema': 'gray',
  duplicado: 'brand',
}

export function ReasonPill({ reason }: { reason: ReportReason }) {
  const { t } = useTranslation()
  return <Badge color={REASON_COLOR[reason]}>{t(`reason.${reason}`)}</Badge>
}

export function MutedPill({ until }: { until: string }) {
  const { t } = useTranslation()
  const days = Math.max(1, Math.ceil((new Date(until).getTime() - Date.now()) / 86400000))
  return (
    <Badge color="warning" icon="volume-x">
      {t('members.mutedFor', { count: days })}
    </Badge>
  )
}

export function BannedPill() {
  const { t } = useTranslation()
  return (
    <Badge color="error" icon="user-x">
      {t('members.banned')}
    </Badge>
  )
}

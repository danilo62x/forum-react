import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { useUiStore } from '@/stores/ui'
import { isMuted } from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import BadgePill from '@/components/fo/BadgePill'
import { BannedPill, MutedPill } from '@/components/fo/StatusPill'
import type { Member, MemberRole } from '@/data/types'

const ROLES: MemberRole[] = ['membro', 'moderador', 'admin']
const MUTE_OPTIONS = [1, 3, 7, 30]

export default function MembersPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('appNav.members'))

  const members = useForumStore((s) => s.members)
  const setMemberRole = useForumStore((s) => s.setMemberRole)
  const muteMember = useForumStore((s) => s.muteMember)
  const unmuteMember = useForumStore((s) => s.unmuteMember)
  const setMemberBanned = useForumStore((s) => s.setMemberBanned)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [stateFilter, setStateFilter] = useState('all')
  const [muteTarget, setMuteTarget] = useState<Member | null>(null)
  const [muteDays, setMuteDays] = useState(7)
  const [banTarget, setBanTarget] = useState<Member | null>(null)

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()
    return members
      .filter((m) => {
        if (roleFilter !== 'all' && m.role !== roleFilter) return false
        if (stateFilter === 'ativos' && (m.banned || isMuted(m))) return false
        if (stateFilter === 'silenciados' && !isMuted(m)) return false
        if (stateFilter === 'banidos' && !m.banned) return false
        if (!term) return true
        return `${m.name} ${m.slug} ${m.bio}`.toLowerCase().includes(term)
      })
      .sort((a, b) => b.reputation - a.reputation)
  }, [members, search, roleFilter, stateFilter])

  const iconBtn =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-500'

  const columns = useMemo<ColumnDef<Member, unknown>[]>(
    () => [
      {
        header: t('membersAdmin.colMember'),
        accessorKey: 'name',
        cell: ({ row }) => {
          const member = row.original
          return (
            <div className="flex min-w-0 items-center gap-3">
              <Avatar src={member.avatar} name={member.name} size="sm" />
              <div className="min-w-0">
                <Link
                  to={`/membro/${member.slug}`}
                  className="block truncate text-sm font-medium text-heading transition hover:text-brand-600"
                >
                  {member.name}
                </Link>
                <p className="truncate text-xs text-muted">
                  {t('membersAdmin.joined', { date: formatDate(member.joinedAt, i18n.language) })}
                </p>
              </div>
            </div>
          )
        },
      },
      {
        header: t('membersAdmin.colRole'),
        accessorKey: 'role',
        cell: ({ row }) => (
          <select
            value={row.original.role}
            onChange={(e) => {
              setMemberRole(row.original.id, e.target.value as MemberRole)
              notifySuccess(t('membersAdmin.roleChanged'))
            }}
            className="focus-ring rounded-lg border border-themed bg-transparent px-2 py-1.5 text-xs text-body"
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {t(`role.${role}`)}
              </option>
            ))}
          </select>
        ),
      },
      {
        header: t('membersAdmin.colReputation'),
        accessorKey: 'reputation',
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums text-heading">
            {formatNumber(row.original.reputation, i18n.language)}
          </span>
        ),
      },
      {
        header: t('membersAdmin.colActivity'),
        accessorFn: (member) => member.topicCount + member.replyCount,
        id: 'activity',
        cell: ({ row }) => (
          <span className="text-xs text-muted">
            {t('membersAdmin.activity', {
              topics: row.original.topicCount,
              replies: row.original.replyCount,
            })}
          </span>
        ),
      },
      {
        header: t('membersAdmin.colBadges'),
        id: 'badges',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex max-w-[220px] flex-wrap gap-1">
            {row.original.badges.slice(0, 2).map((badge) => (
              <BadgePill key={badge} name={badge} size="sm" />
            ))}
            {row.original.badges.length > 2 && (
              <span className="text-[11px] text-muted">+{row.original.badges.length - 2}</span>
            )}
          </div>
        ),
      },
      {
        header: t('common.status'),
        id: 'state',
        enableSorting: false,
        cell: ({ row }) => {
          const member = row.original
          if (member.banned) return <BannedPill />
          if (isMuted(member) && member.mutedUntil) return <MutedPill until={member.mutedUntil} />
          return <span className="text-xs text-success-600 dark:text-success-500">{t('membersAdmin.active')}</span>
        },
      },
      {
        header: t('common.actions'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => {
          const member = row.original
          const muted = isMuted(member)
          return (
            <div className="flex items-center gap-1">
              {muted ? (
                <button
                  type="button"
                  className={iconBtn}
                  title={t('membersAdmin.unmute')}
                  onClick={() => {
                    unmuteMember(member.id)
                    notifySuccess(t('membersAdmin.unmuted'))
                  }}
                >
                  <IconBase name="volume-x" size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  className={iconBtn}
                  title={t('membersAdmin.mute')}
                  onClick={() => {
                    setMuteTarget(member)
                    setMuteDays(7)
                  }}
                >
                  <IconBase name="volume-x" size={15} />
                </button>
              )}
              <button
                type="button"
                className={`${iconBtn} ${member.banned ? 'text-error-500' : ''} hover:text-error-500`}
                title={member.banned ? t('membersAdmin.unban') : t('membersAdmin.ban')}
                onClick={() => {
                  if (member.banned) {
                    setMemberBanned(member.id, false)
                    notifySuccess(t('membersAdmin.unbanned'))
                  } else {
                    setBanTarget(member)
                  }
                }}
              >
                <IconBase name="user-x" size={15} />
              </button>
            </div>
          )
        },
      },
    ],
    [t, i18n.language, setMemberRole, unmuteMember, setMemberBanned, notifySuccess]
  )

  return (
    <>
      <PageHeader
        title={t('membersAdmin.title')}
        subtitle={t('membersAdmin.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('appNav.members') }]}
      />

      <FilterBar search={search} onSearch={setSearch} searchPlaceholder={t('membersAdmin.searchPlaceholder')}>
        <FilterSelect value={roleFilter} onChange={setRoleFilter} label={t('membersAdmin.colRole')}>
          <option value="all">{t('common.all')}</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {t(`role.${role}`)}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={stateFilter} onChange={setStateFilter} label={t('common.status')}>
          <option value="all">{t('common.all')}</option>
          <option value="ativos">{t('membersAdmin.active')}</option>
          <option value="silenciados">{t('membersAdmin.mutedFilter')}</option>
          <option value="banidos">{t('members.banned')}</option>
        </FilterSelect>
      </FilterBar>

      <DataTable columns={columns} data={rows} searchable={false} pageSize={10} />

      <ModalBase
        open={muteTarget !== null}
        onClose={() => setMuteTarget(null)}
        title={t('membersAdmin.muteTitle')}
        subtitle={muteTarget?.name}
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (muteTarget) muteMember(muteTarget.id, muteDays)
                setMuteTarget(null)
                notifySuccess(t('membersAdmin.muted'))
              }}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              {t('common.confirm')}
            </button>
          </>
        )}
      >
        <p className="text-sm text-muted">{t('membersAdmin.muteDesc')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {MUTE_OPTIONS.map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setMuteDays(days)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                muteDays === days ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-themed text-body'
              }`}
            >
              {t('duration.days', { count: days })}
            </button>
          ))}
        </div>
      </ModalBase>

      <ModalBase
        open={banTarget !== null}
        onClose={() => setBanTarget(null)}
        title={t('membersAdmin.banTitle')}
        subtitle={banTarget?.name}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (banTarget) setMemberBanned(banTarget.id, true)
                setBanTarget(null)
                notifySuccess(t('membersAdmin.banned'))
              }}
              className="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white hover:bg-error-600"
            >
              {t('membersAdmin.ban')}
            </button>
          </>
        )}
      >
        <p className="text-sm text-muted">{t('membersAdmin.banDesc')}</p>
      </ModalBase>
    </>
  )
}

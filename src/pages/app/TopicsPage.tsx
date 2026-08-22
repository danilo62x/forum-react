import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { useUiStore } from '@/stores/ui'
import { categoryById, filterTopics, memberById, score } from '@/data/query'
import { relativeParts } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import { TopicStatusPill } from '@/components/fo/StatusPill'
import type { Topic, TopicStatus } from '@/data/types'

const STATUSES: TopicStatus[] = ['aberto', 'fixado', 'fechado', 'oculto']

export default function TopicsPage() {
  const { t } = useTranslation()
  usePageTitle(t('appNav.topics'))
  const [params, setParams] = useSearchParams()

  const topics = useForumStore((s) => s.topics)
  const categories = useForumStore((s) => s.categories)
  const members = useForumStore((s) => s.members)
  const togglePinned = useForumStore((s) => s.togglePinned)
  const toggleClosed = useForumStore((s) => s.toggleClosed)
  const moveTopic = useForumStore((s) => s.moveTopic)
  const removeTopic = useForumStore((s) => s.removeTopic)
  const addTopic = useForumStore((s) => s.addTopic)
  const currentMemberId = useForumStore((s) => s.currentMemberId)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [authorFilter, setAuthorFilter] = useState('all')

  const [moveTarget, setMoveTarget] = useState<Topic | null>(null)
  const [moveTo, setMoveTo] = useState('')
  const [removeTarget, setRemoveTarget] = useState<Topic | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ title: '', categoryId: '', tags: '', body: '' })

  useEffect(() => {
    if (params.get('novo') === '1') {
      setCreateOpen(true)
      const next = new URLSearchParams(params)
      next.delete('novo')
      setParams(next, { replace: true })
    }
  }, [params, setParams])

  const rows = useMemo(
    () =>
      filterTopics(topics, {
        search,
        categoryId: categoryFilter === 'all' ? 'all' : Number(categoryFilter),
        status: statusFilter === 'all' ? 'all' : (statusFilter as TopicStatus),
        authorId: authorFilter === 'all' ? 'all' : Number(authorFilter),
      }).sort((a, b) => b.lastReplyAt.localeCompare(a.lastReplyAt)),
    [topics, search, categoryFilter, statusFilter, authorFilter]
  )

  const iconBtn =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-500'

  const columns = useMemo<ColumnDef<Topic, unknown>[]>(
    () => [
      {
        header: t('topicsAdmin.colTopic'),
        accessorKey: 'title',
        cell: ({ row }) => {
          const topic = row.original
          const category = categoryById(categories, topic.categoryId)
          return (
            <div className="min-w-0 max-w-md">
              <Link
                to={`/app/topicos/${topic.id}`}
                className="line-clamp-2 text-sm font-medium text-heading transition hover:text-brand-600"
              >
                {topic.title}
              </Link>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <TopicStatusPill status={topic.status} />
                {category && <span className="text-xs text-muted">{category.name}</span>}
              </div>
            </div>
          )
        },
      },
      {
        header: t('topicsAdmin.colAuthor'),
        accessorFn: (topic) => memberById(members, topic.authorId)?.name ?? '',
        id: 'author',
        cell: ({ row }) => {
          const author = memberById(members, row.original.authorId)
          if (!author) return <span className="text-xs text-muted">—</span>
          return (
            <div className="flex items-center gap-2">
              <Avatar src={author.avatar} name={author.name} size="xs" />
              <span className="truncate text-sm">{author.name}</span>
            </div>
          )
        },
      },
      {
        header: t('topicsAdmin.colReplies'),
        accessorKey: 'replyCount',
        cell: ({ row }) => <span className="tabular-nums">{row.original.replyCount}</span>,
      },
      {
        header: t('topicsAdmin.colScore'),
        accessorFn: (topic) => score(topic),
        id: 'score',
        cell: ({ row }) => <span className="tabular-nums">{score(row.original)}</span>,
      },
      {
        header: t('topicsAdmin.colLastReply'),
        accessorKey: 'lastReplyAt',
        cell: ({ row }) => {
          const when = relativeParts(row.original.lastReplyAt)
          return <span className="text-xs text-muted">{t(`time.${when.unit}`, { count: when.count })}</span>
        },
      },
      {
        header: t('common.actions'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => {
          const topic = row.original
          return (
            <div className="flex items-center gap-1">
              <button
                type="button"
                className={iconBtn}
                title={topic.status === 'fixado' ? t('moderation.unpin') : t('moderation.pin')}
                onClick={() => {
                  togglePinned(topic.id)
                  notifySuccess(t('moderation.done'))
                }}
              >
                <IconBase name="pin" size={15} />
              </button>
              <button
                type="button"
                className={iconBtn}
                title={topic.status === 'fechado' ? t('moderation.reopen') : t('moderation.close')}
                onClick={() => {
                  toggleClosed(topic.id)
                  notifySuccess(t('moderation.done'))
                }}
              >
                <IconBase name={topic.status === 'fechado' ? 'unlock' : 'lock'} size={15} />
              </button>
              <button
                type="button"
                className={iconBtn}
                title={t('moderation.move')}
                onClick={() => {
                  setMoveTarget(topic)
                  setMoveTo(String(topic.categoryId))
                }}
              >
                <IconBase name="move" size={15} />
              </button>
              <button
                type="button"
                className={`${iconBtn} hover:text-error-500`}
                title={t('common.remove')}
                onClick={() => setRemoveTarget(topic)}
              >
                <IconBase name="trash" size={15} />
              </button>
            </div>
          )
        },
      },
    ],
    [categories, members, t, togglePinned, toggleClosed, notifySuccess]
  )

  const createTopic = () => {
    if (!form.title.trim() || !form.categoryId) return
    addTopic({
      title: form.title.trim(),
      categoryId: Number(form.categoryId),
      authorId: currentMemberId,
      body: form.body.trim() || t('topicsAdmin.emptyBody'),
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    })
    setForm({ title: '', categoryId: '', tags: '', body: '' })
    setCreateOpen(false)
    notifySuccess(t('topicsAdmin.created'))
  }

  const field =
    'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

  return (
    <>
      <PageHeader
        title={t('topicsAdmin.title')}
        subtitle={t('topicsAdmin.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('appNav.topics') }]}
        action={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('topicsAdmin.new')}
          </button>
        }
      />

      <FilterBar search={search} onSearch={setSearch} searchPlaceholder={t('topicsAdmin.searchPlaceholder')}>
        <FilterSelect value={categoryFilter} onChange={setCategoryFilter} label={t('search.category')}>
          <option value="all">{t('common.all')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={statusFilter} onChange={setStatusFilter} label={t('common.status')}>
          <option value="all">{t('common.all')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`status.${s}`)}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={authorFilter} onChange={setAuthorFilter} label={t('topicsAdmin.colAuthor')}>
          <option value="all">{t('common.all')}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </FilterSelect>
      </FilterBar>

      <DataTable columns={columns} data={rows} searchable={false} pageSize={8} />

      {/* Mover de categoria */}
      <ModalBase
        open={moveTarget !== null}
        onClose={() => setMoveTarget(null)}
        title={t('moderation.moveTitle')}
        subtitle={moveTarget?.title}
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (moveTarget) moveTopic(moveTarget.id, Number(moveTo))
                setMoveTarget(null)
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
        <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)} className={field}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </ModalBase>

      {/* Excluir */}
      <ModalBase
        open={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        title={t('moderation.removeTitle')}
        subtitle={removeTarget?.title}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (removeTarget) removeTopic(removeTarget.id)
                setRemoveTarget(null)
                notifySuccess(t('moderation.removed'))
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

      {/* Novo tópico */}
      <ModalBase
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('topicsAdmin.newTitle')}
        subtitle={t('topicsAdmin.newSubtitle')}
        size="lg"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={createTopic}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </>
        )}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('topicsAdmin.fieldTitle')}</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={field}
              placeholder={t('topicsAdmin.fieldTitlePlaceholder')}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('search.category')}</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className={field}
              >
                <option value="">{t('topicsAdmin.pickCategory')}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('topicsAdmin.fieldTags')}</label>
              <input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className={field}
                placeholder={t('topicsAdmin.fieldTagsPlaceholder')}
              />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('topicsAdmin.fieldBody')}</label>
            <textarea
              rows={6}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className={`${field} resize-y`}
              placeholder={t('topicsAdmin.fieldBodyPlaceholder')}
            />
          </div>
        </div>
      </ModalBase>
    </>
  )
}

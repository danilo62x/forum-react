import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useForumStore } from '@/stores/forum'
import { useUiStore } from '@/stores/ui'
import { memberById, slugify } from '@/data/query'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import SwitchToggle from '@/components/ui/SwitchToggle'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import type { Category } from '@/data/types'

const ICONS = ['megaphone', 'help', 'code', 'palette', 'server', 'coffee', 'star', 'zap', 'folder', 'flag']

interface FormState {
  name: string
  description: string
  icon: string
  color: string
  staffOnly: boolean
  moderatorIds: number[]
}

const EMPTY: FormState = {
  name: '',
  description: '',
  icon: 'folder',
  color: '#465fff',
  staffOnly: false,
  moderatorIds: [],
}

export default function CategoriesPage() {
  const { t } = useTranslation()
  usePageTitle(t('appNav.categories'))

  const categories = useForumStore((s) => s.categories)
  const members = useForumStore((s) => s.members)
  const addCategory = useForumStore((s) => s.addCategory)
  const updateCategory = useForumStore((s) => s.updateCategory)
  const removeCategory = useForumStore((s) => s.removeCategory)
  const moveCategoryOrder = useForumStore((s) => s.moveCategoryOrder)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const [editing, setEditing] = useState<Category | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [removeTarget, setRemoveTarget] = useState<Category | null>(null)
  const [moveTo, setMoveTo] = useState('')

  const staff = members.filter((m) => m.role !== 'membro')

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY)
    setFormOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditing(category)
    setForm({
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
      staffOnly: category.staffOnly,
      moderatorIds: [...category.moderatorIds],
    })
    setFormOpen(true)
  }

  const save = () => {
    if (!form.name.trim()) return
    if (editing) {
      updateCategory(editing.id, { ...form, slug: slugify(form.name) })
      notifySuccess(t('categoriesAdmin.updated'))
    } else {
      addCategory({
        ...form,
        slug: slugify(form.name) || `categoria-${categories.length + 1}`,
        order: categories.length + 1,
      })
      notifySuccess(t('categoriesAdmin.created'))
    }
    setFormOpen(false)
  }

  const toggleModerator = (id: number) => {
    setForm((prev) => ({
      ...prev,
      moderatorIds: prev.moderatorIds.includes(id)
        ? prev.moderatorIds.filter((x) => x !== id)
        : [...prev.moderatorIds, id],
    }))
  }

  const field =
    'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

  return (
    <>
      <PageHeader
        title={t('categoriesAdmin.title')}
        subtitle={t('categoriesAdmin.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('appNav.categories') }]}
        action={
          <button
            type="button"
            onClick={openCreate}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('categoriesAdmin.new')}
          </button>
        }
      />

      {categories.length === 0 ? (
        <EmptyState icon="folder" title={t('categoriesAdmin.emptyTitle')} description={t('categoriesAdmin.emptyDesc')} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category, index) => {
            const moderators = category.moderatorIds
              .map((id) => memberById(members, id))
              .filter((m): m is NonNullable<typeof m> => Boolean(m))
            return (
              <article key={category.id} className="surface-card flex flex-col rounded-2xl border p-5">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${category.color}1a`, color: category.color }}
                  >
                    <IconBase name={category.icon} size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-semibold text-heading">{category.name}</h2>
                    <p className="text-xs text-muted">
                      /{category.slug} · {t('category.topicCount', { count: category.topicCount })}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => moveCategoryOrder(category.id, -1)}
                      disabled={index === 0}
                      className="flex h-6 w-6 items-center justify-center rounded border border-themed text-muted disabled:opacity-30"
                      title={t('categoriesAdmin.moveUp')}
                    >
                      <IconBase name="chevron-up" size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCategoryOrder(category.id, 1)}
                      disabled={index === categories.length - 1}
                      className="flex h-6 w-6 items-center justify-center rounded border border-themed text-muted disabled:opacity-30"
                      title={t('categoriesAdmin.moveDown')}
                    >
                      <IconBase name="chevron-down" size={12} />
                    </button>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 min-w-0 text-sm text-muted">{category.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
                  {moderators.map((m) => (
                    <span key={m.id} className="flex items-center gap-1.5 rounded-full border border-themed px-2 py-1">
                      <Avatar src={m.avatar} name={m.name} size="xs" />
                      {m.name}
                    </span>
                  ))}
                  {category.staffOnly && (
                    <span className="flex items-center gap-1 rounded-full bg-warning-50 px-2 py-1 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500">
                      <IconBase name="lock" size={11} />
                      {t('category.staffOnly')}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex items-center gap-2 border-t border-themed pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="edit" size={13} />
                    {t('common.edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRemoveTarget(category)
                      const other = categories.find((c) => c.id !== category.id)
                      setMoveTo(other ? String(other.id) : '')
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
                  >
                    <IconBase name="trash" size={13} />
                    {t('common.remove')}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <ModalBase
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? t('categoriesAdmin.editTitle') : t('categoriesAdmin.newTitle')}
        subtitle={t('categoriesAdmin.formSubtitle')}
        size="lg"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={save} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('common.save')}
            </button>
          </>
        )}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('categoriesAdmin.fieldName')}</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('categoriesAdmin.fieldDesc')}</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={`${field} resize-y`}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('categoriesAdmin.fieldIcon')}</label>
              <div className="flex flex-wrap gap-2">
                {ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setForm({ ...form, icon })}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${
                      form.icon === icon ? 'border-brand-500 text-brand-500' : 'border-themed text-muted'
                    }`}
                  >
                    <IconBase name={icon} size={18} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('categoriesAdmin.fieldColor')}</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="h-10 w-16"
                />
                <span className="text-sm text-muted">{form.color}</span>
              </div>
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('categoriesAdmin.fieldModerators')}</label>
            <div className="flex flex-wrap gap-2">
              {staff.map((m) => {
                const active = form.moderatorIds.includes(m.id)
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleModerator(m.id)}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-themed text-muted'
                    }`}
                  >
                    <Avatar src={m.avatar} name={m.name} size="xs" />
                    {m.name}
                  </button>
                )
              })}
            </div>
          </div>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-themed p-3">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-heading">{t('categoriesAdmin.fieldStaffOnly')}</span>
              <span className="block text-xs text-muted">{t('categoriesAdmin.fieldStaffOnlyHint')}</span>
            </span>
            <SwitchToggle checked={form.staffOnly} onChange={(val) => setForm({ ...form, staffOnly: val })} />
          </label>
        </div>
      </ModalBase>

      <ModalBase
        open={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        title={t('categoriesAdmin.removeTitle')}
        subtitle={removeTarget?.name}
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (removeTarget) removeCategory(removeTarget.id, moveTo ? Number(moveTo) : null)
                setRemoveTarget(null)
                notifySuccess(t('categoriesAdmin.removed'))
              }}
              className="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white hover:bg-error-600"
            >
              {t('common.remove')}
            </button>
          </>
        )}
      >
        <p className="text-sm text-muted">{t('categoriesAdmin.removeDesc')}</p>
        <label className="mt-4 mb-2 block text-sm font-medium text-heading">{t('categoriesAdmin.moveTopicsTo')}</label>
        <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)} className={field}>
          {categories
            .filter((c) => c.id !== removeTarget?.id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </select>
      </ModalBase>
    </>
  )
}

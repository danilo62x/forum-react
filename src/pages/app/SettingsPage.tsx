import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useForumStore } from '@/stores/forum'
import { LANGUAGES } from '@/i18n'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'

const field =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

function Row({
  title,
  desc,
  children,
}: {
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <label className="flex items-center justify-between gap-4 border-b border-themed py-4 last:border-0">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-heading">{title}</span>
        <span className="block text-xs text-muted">{desc}</span>
      </span>
      <span className="shrink-0">{children}</span>
    </label>
  )
}

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('appNav.settings'))

  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const darkMode = useUiStore((s) => s.darkMode)
  const setDarkMode = useUiStore((s) => s.setDarkMode)
  const openCookieBanner = useUiStore((s) => s.openCookieBanner)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const reset = useForumStore((s) => s.reset)

  const [tab, setTab] = useState(0)
  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    role: user?.role ?? '',
    bio: t('settings.defaultBio'),
  })
  const [community, setCommunity] = useState({
    name: 'Ágora',
    tagline: t('settings.defaultTagline'),
    welcome: t('settings.defaultWelcome'),
    publicRead: true,
  })
  const [moderation, setModeration] = useState({
    autoClose: true,
    autoCloseDays: 60,
    preApproval: false,
    newMemberReview: true,
    minReputationToLink: 25,
  })
  const [notifications, setNotifications] = useState({
    reportQueue: true,
    newTopic: true,
    unansweredDigest: true,
    weeklyReport: false,
  })

  const saveProfile = () => {
    updateProfile({ name: profile.name, email: profile.email, role: profile.role })
    notifySuccess(t('settings.saved'))
  }

  const tabs = [
    {
      label: t('settings.tabProfile'),
      icon: 'user',
      content: (
        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center gap-4">
            <Avatar name={profile.name} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-heading">{profile.name}</p>
              <p className="truncate text-xs text-muted">{profile.email}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('settings.name')}</label>
              <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={field} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('auth.email')}</label>
              <input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={field} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('settings.role')}</label>
              <input value={profile.role} onChange={(e) => setProfile({ ...profile, role: e.target.value })} className={field} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-heading">{t('settings.bio')}</label>
              <textarea
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className={`${field} resize-y`}
              />
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={saveProfile}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </div>
        </div>
      ),
    },
    {
      label: t('settings.tabCommunity'),
      icon: 'users',
      content: (
        <div className="surface-card rounded-2xl border p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('settings.communityName')}</label>
              <input value={community.name} onChange={(e) => setCommunity({ ...community, name: e.target.value })} className={field} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('settings.tagline')}</label>
              <input value={community.tagline} onChange={(e) => setCommunity({ ...community, tagline: e.target.value })} className={field} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-heading">{t('settings.welcome')}</label>
              <textarea
                rows={3}
                value={community.welcome}
                onChange={(e) => setCommunity({ ...community, welcome: e.target.value })}
                className={`${field} resize-y`}
              />
            </div>
          </div>
          <div className="mt-2">
            <Row title={t('settings.publicRead')} desc={t('settings.publicReadDesc')}>
              <SwitchToggle checked={community.publicRead} onChange={(val) => setCommunity({ ...community, publicRead: val })} />
            </Row>
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => notifySuccess(t('settings.saved'))}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </div>
        </div>
      ),
    },
    {
      label: t('settings.tabModeration'),
      icon: 'shield-check',
      content: (
        <div className="surface-card rounded-2xl border p-5">
          <Row title={t('settings.autoClose')} desc={t('settings.autoCloseDesc')}>
            <SwitchToggle checked={moderation.autoClose} onChange={(val) => setModeration({ ...moderation, autoClose: val })} />
          </Row>
          {moderation.autoClose && (
            <div className="border-b border-themed py-4">
              <label className="mb-2 block text-sm font-medium text-heading">{t('settings.autoCloseDays')}</label>
              <input
                type="number"
                min={7}
                max={365}
                value={moderation.autoCloseDays}
                onChange={(e) => setModeration({ ...moderation, autoCloseDays: Number(e.target.value) })}
                className={`${field} max-w-[160px]`}
              />
            </div>
          )}
          <Row title={t('settings.preApproval')} desc={t('settings.preApprovalDesc')}>
            <SwitchToggle checked={moderation.preApproval} onChange={(val) => setModeration({ ...moderation, preApproval: val })} />
          </Row>
          <Row title={t('settings.newMemberReview')} desc={t('settings.newMemberReviewDesc')}>
            <SwitchToggle
              checked={moderation.newMemberReview}
              onChange={(val) => setModeration({ ...moderation, newMemberReview: val })}
            />
          </Row>
          <div className="py-4">
            <label className="mb-2 block text-sm font-medium text-heading">{t('settings.minReputation')}</label>
            <p className="mb-2 text-xs text-muted">{t('settings.minReputationDesc')}</p>
            <input
              type="number"
              min={0}
              max={500}
              value={moderation.minReputationToLink}
              onChange={(e) => setModeration({ ...moderation, minReputationToLink: Number(e.target.value) })}
              className={`${field} max-w-[160px]`}
            />
          </div>
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => notifySuccess(t('settings.saved'))}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </div>
        </div>
      ),
    },
    {
      label: t('settings.tabNotifications'),
      icon: 'bell',
      content: (
        <div className="surface-card rounded-2xl border p-5">
          <Row title={t('settings.notifyReports')} desc={t('settings.notifyReportsDesc')}>
            <SwitchToggle
              checked={notifications.reportQueue}
              onChange={(val) => setNotifications({ ...notifications, reportQueue: val })}
            />
          </Row>
          <Row title={t('settings.notifyTopics')} desc={t('settings.notifyTopicsDesc')}>
            <SwitchToggle
              checked={notifications.newTopic}
              onChange={(val) => setNotifications({ ...notifications, newTopic: val })}
            />
          </Row>
          <Row title={t('settings.notifyUnanswered')} desc={t('settings.notifyUnansweredDesc')}>
            <SwitchToggle
              checked={notifications.unansweredDigest}
              onChange={(val) => setNotifications({ ...notifications, unansweredDigest: val })}
            />
          </Row>
          <Row title={t('settings.notifyWeekly')} desc={t('settings.notifyWeeklyDesc')}>
            <SwitchToggle
              checked={notifications.weeklyReport}
              onChange={(val) => setNotifications({ ...notifications, weeklyReport: val })}
            />
          </Row>
        </div>
      ),
    },
    {
      label: t('settings.tabAppearance'),
      icon: 'palette',
      content: (
        <div className="surface-card rounded-2xl border p-5">
          <Row title={t('settings.darkMode')} desc={t('settings.darkModeDesc')}>
            <SwitchToggle checked={darkMode} onChange={setDarkMode} />
          </Row>
          <div className="border-b border-themed py-4">
            <p className="text-sm font-medium text-heading">{t('settings.language')}</p>
            <p className="text-xs text-muted">{t('settings.languageDesc')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => i18n.changeLanguage(lang.code)}
                  className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                    i18n.language === lang.code
                      ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                      : 'border-themed text-body'
                  }`}
                >
                  <span aria-hidden>{lang.flag}</span>
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
          <Row title={t('settings.cookies')} desc={t('settings.cookiesDesc')}>
            <button
              type="button"
              onClick={openCookieBanner}
              className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body"
            >
              {t('settings.cookiesButton')}
            </button>
          </Row>
          <div className="py-4">
            <p className="text-sm font-medium text-heading">{t('settings.resetTitle')}</p>
            <p className="mt-0.5 text-xs text-muted">{t('settings.resetDesc')}</p>
            <button
              type="button"
              onClick={() => {
                reset()
                notifySuccess(t('settings.resetDone'))
              }}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-themed px-4 py-2 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
            >
              <IconBase name="refresh-cw" size={15} />
              {t('settings.resetButton')}
            </button>
          </div>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('appNav.settings') }]}
      />
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
    </>
  )
}

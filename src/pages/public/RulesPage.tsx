import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import Breadcrumb from '@/components/ui/Breadcrumb'
import IconBase from '@/components/ui/IconBase'

const SECTIONS = [
  { key: 's1', icon: 'users' },
  { key: 's2', icon: 'message-square' },
  { key: 's3', icon: 'flag' },
  { key: 's4', icon: 'shield-check' },
  { key: 's5', icon: 'award' },
]

const FAQ = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']

export default function RulesPage() {
  const { t } = useTranslation()
  usePageTitle(t('rules.title'))
  const [open, setOpen] = useState<string | null>('q1')

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: t('nav.home'), href: '/', icon: 'grid' }, { label: t('rules.title') }]} />

      <header className="mt-5">
        <h1 className="text-2xl font-bold text-heading sm:text-title-sm">{t('rules.title')}</h1>
        <p className="mt-3 text-sm text-muted">{t('rules.subtitle')}</p>
        <p className="mt-2 text-xs text-muted">{t('rules.updated')}</p>
      </header>

      <div className="mt-8 space-y-5">
        {SECTIONS.map((section, index) => (
          <section key={section.key} className="surface-card rounded-2xl border p-5 md:p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={section.icon} size={20} />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-heading">
                  {index + 1}. {t(`rules.sections.${section.key}.title`)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {t(`rules.sections.${section.key}.p1`)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {t(`rules.sections.${section.key}.p2`)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {t(`rules.sections.${section.key}.p3`)}
                </p>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-heading">{t('rules.faqTitle')}</h2>
        <p className="mt-1 text-sm text-muted">{t('rules.faqSubtitle')}</p>

        <div className="mt-5 space-y-2">
          {FAQ.map((key) => {
            const isOpen = open === key
            return (
              <div key={key} className="surface-card overflow-hidden rounded-xl border">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : key)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span className="min-w-0 text-sm font-medium text-heading">{t(`rules.faq.${key}.q`)}</span>
                  <IconBase
                    name="chevron-down"
                    size={18}
                    className={`shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-themed px-5 py-4 text-sm leading-relaxed text-body">
                    {t(`rules.faq.${key}.a`)}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-10 rounded-2xl bg-brand-500 p-6 text-white sm:p-8">
        <h2 className="text-lg font-semibold">{t('rules.ctaTitle')}</h2>
        <p className="mt-1 text-sm text-white/80">{t('rules.ctaDesc')}</p>
        <Link
          to="/busca"
          className="mt-4 inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-medium text-brand-600 transition hover:bg-brand-50"
        >
          {t('rules.ctaButton')}
        </Link>
      </section>
    </div>
  )
}

import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

const ICONS: Record<string, string> = {
  equipe: 'shield-check',
  veterano: 'clock',
  'primeiro-topico': 'message-square',
  'dez-respostas': 'message-circle',
  'cinquenta-respostas': 'layers',
  'melhor-resposta': 'check-circle',
  'cem-reputacao': 'star',
  'quinhentos-reputacao': 'award',
}

interface Props {
  /** Chave derivada dos limiares, calculada no store. */
  name: string
  size?: 'sm' | 'md'
}

/** Distintivo do membro — a lista vem sempre calculada, nunca escrita à mão. */
export default function BadgePill({ name, size = 'md' }: Props) {
  const { t } = useTranslation()
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-brand-50 font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 ${pad}`}
      title={t(`badges.${name}.desc`)}
    >
      <IconBase name={ICONS[name] ?? 'award'} size={size === 'sm' ? 11 : 13} strokeWidth={2.2} />
      {t(`badges.${name}.label`)}
    </span>
  )
}

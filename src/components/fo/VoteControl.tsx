import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import type { VoteDirection } from '@/data/types'

interface Props {
  /** Já vem calculado: `upvotes - downvotes`. */
  score: number
  vote: VoteDirection | null
  onVote: (direction: VoteDirection) => void
  orientation?: 'vertical' | 'horizontal'
  size?: 'sm' | 'md'
  disabled?: boolean
}

/**
 * Voto tri-estado: clicar de novo desfaz, clicar no oposto troca. O contador
 * mostrado é sempre o score derivado, nunca um número que só sobe.
 */
export default function VoteControl({
  score,
  vote,
  onVote,
  orientation = 'vertical',
  size = 'md',
  disabled = false,
}: Props) {
  const { t } = useTranslation()
  const box = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'
  const icon = size === 'sm' ? 14 : 16

  const button = (direction: VoteDirection) => {
    const active = vote === direction
    const activeClass =
      direction === 'up'
        ? 'border-success-500 bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
        : 'border-error-500 bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => onVote(direction)}
        aria-pressed={active}
        aria-label={t(direction === 'up' ? 'topic.upvote' : 'topic.downvote')}
        title={t(direction === 'up' ? 'topic.upvote' : 'topic.downvote')}
        className={`flex ${box} items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-40 ${
          active ? activeClass : 'border-themed text-muted hover:text-brand-500'
        }`}
      >
        <IconBase name={direction === 'up' ? 'chevron-up' : 'chevron-down'} size={icon} strokeWidth={2.4} />
      </button>
    )
  }

  const scoreClass =
    vote === 'up'
      ? 'text-success-600 dark:text-success-500'
      : vote === 'down'
        ? 'text-error-600 dark:text-error-500'
        : 'text-heading'

  return (
    <div
      className={`flex shrink-0 items-center gap-1.5 ${orientation === 'vertical' ? 'flex-col' : 'flex-row'}`}
    >
      {button('up')}
      <span className={`text-sm font-semibold tabular-nums ${scoreClass}`}>{score}</span>
      {button('down')}
    </div>
  )
}

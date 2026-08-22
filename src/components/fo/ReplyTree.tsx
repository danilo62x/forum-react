import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import ReplyItem from './ReplyItem'
import { useForumStore } from '@/stores/forum'
import { useUiStore } from '@/stores/ui'
import { buildReplyTree } from '@/data/query'
import type { Topic } from '@/data/types'

interface Props {
  topic: Topic
  canModerate?: boolean
  canReply?: boolean
  /** Âncora vinda da busca ou da fila de denúncias. */
  highlightId?: number | null
  onReply?: (parentId: number) => void
  onReport?: (replyId: number) => void
}

/**
 * Respostas em dois níveis. A melhor resposta sobe para o topo e a sub-thread
 * pode ser recolhida — o estado de recolhida fica na store de UI.
 */
export default function ReplyTree({
  topic,
  canModerate = false,
  canReply = false,
  highlightId = null,
  onReply,
  onReport,
}: Props) {
  const { t } = useTranslation()
  const replies = useForumStore((s) => s.replies)
  const collapsed = useUiStore((s) => s.collapsedThreads)
  const toggleThread = useUiStore((s) => s.toggleThread)

  const nodes = buildReplyTree(replies, topic.id, canModerate)

  if (nodes.length === 0) {
    return (
      <EmptyState
        icon="message-circle"
        title={t('topic.noRepliesTitle')}
        description={t('topic.noRepliesDesc')}
      />
    )
  }

  return (
    <div className="space-y-4">
      {nodes.map((node) => {
        const isCollapsed = collapsed.includes(node.reply.id)
        return (
          <div key={node.reply.id} className="space-y-3">
            <ReplyItem
              reply={node.reply}
              topic={topic}
              depth={0}
              canModerate={canModerate}
              canReply={canReply}
              highlighted={highlightId === node.reply.id}
              onReply={onReply}
              onReport={onReport}
            />

            {node.children.length > 0 && (
              <div className="ml-3 border-l-2 border-themed pl-3 sm:ml-6 sm:pl-5">
                <button
                  type="button"
                  onClick={() => toggleThread(node.reply.id)}
                  className="mb-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted transition hover:text-brand-600"
                >
                  <IconBase name={isCollapsed ? 'chevron-right' : 'chevron-down'} size={13} />
                  {isCollapsed
                    ? t('topic.showThread', { count: node.children.length })
                    : t('topic.hideThread', { count: node.children.length })}
                </button>

                {!isCollapsed && (
                  <div className="space-y-3">
                    {node.children.map((child) => (
                      <ReplyItem
                        key={child.id}
                        reply={child}
                        topic={topic}
                        depth={1}
                        canModerate={canModerate}
                        canReply={canReply}
                        highlighted={highlightId === child.id}
                        onReply={onReply}
                        onReport={onReport}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

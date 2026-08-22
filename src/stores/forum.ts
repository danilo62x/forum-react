import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CATEGORIES, MEMBERS, REPLIES, REPORTS, TOPICS } from '@/data/mock'
import { badgesFor, memberActivity } from '@/data/query'
import type {
  Category,
  Member,
  MemberRole,
  Reply,
  Report,
  ReportReason,
  Topic,
  TopicStatus,
  VoteDirection,
} from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

interface Data {
  categories: Category[]
  topics: Topic[]
  replies: Reply[]
  members: Member[]
  reports: Report[]
}

/**
 * Recalcula tudo que é métrica: contadores de categoria, resumo do tópico e
 * reputação/distintivos do membro. Nada disso é editado à mão em lugar nenhum.
 */
function derive(data: Data): Data {
  const topics = data.topics.map((topic) => {
    const visible = data.replies.filter((r) => r.topicId === topic.id && !r.hidden)
    const best = visible.find((r) => r.best)
    const lastReplyAt = visible.reduce((acc, r) => (r.at > acc ? r.at : acc), topic.at)
    return {
      ...topic,
      replyCount: visible.length,
      lastReplyAt,
      bestReplyId: best ? best.id : null,
      solved: Boolean(best),
    }
  })

  const categories = data.categories
    .map((c) => ({
      ...c,
      topicCount: topics.filter((t) => t.categoryId === c.id && t.status !== 'oculto').length,
    }))
    .sort((a, b) => a.order - b.order)

  const members = data.members.map((m) => {
    const activity = memberActivity(m, topics, data.replies)
    return {
      ...m,
      topicCount: activity.topicCount,
      replyCount: activity.replyCount,
      reputation: activity.reputation,
      badges: badgesFor(m, activity),
    }
  })

  return { categories, topics, replies: data.replies, members, reports: data.reports }
}

export interface NewTopicInput {
  title: string
  categoryId: number
  authorId: number
  body: string
  tags: string[]
  status?: TopicStatus
}

export interface NewCategoryInput {
  name: string
  slug: string
  description: string
  icon: string
  color: string
  order: number
  moderatorIds: number[]
  staffOnly: boolean
}

interface ForumState extends Data {
  /** Membro que representa quem está navegando (conta demo). */
  currentMemberId: number
  /** Voto do usuário por tópico e por resposta — tri-estado. */
  topicVotes: Record<number, VoteDirection>
  replyVotes: Record<number, VoteDirection>

  // Derivação
  refresh: () => void

  // Categorias
  addCategory: (data: NewCategoryInput) => Category
  updateCategory: (id: number, patch: Partial<Category>) => void
  removeCategory: (id: number, moveToId: number | null) => void
  moveCategoryOrder: (id: number, direction: -1 | 1) => void

  // Tópicos
  addTopic: (data: NewTopicInput) => Topic
  updateTopic: (id: number, patch: Partial<Topic>) => void
  removeTopic: (id: number) => void
  setTopicStatus: (id: number, status: TopicStatus) => void
  togglePinned: (id: number) => void
  toggleClosed: (id: number) => void
  moveTopic: (id: number, categoryId: number) => void
  registerView: (id: number) => void

  // Respostas
  addReply: (topicId: number, authorId: number, body: string, parentId: number | null) => Reply | null
  updateReply: (id: number, body: string) => void
  removeReply: (id: number) => void
  setReplyHidden: (id: number, hidden: boolean) => void
  markSpam: (id: number, reporterId: number) => void
  markBest: (topicId: number, replyId: number) => void

  // Votos
  voteTopic: (id: number, direction: VoteDirection) => void
  voteReply: (id: number, direction: VoteDirection) => void
  topicVote: (id: number) => VoteDirection | null
  replyVote: (id: number) => VoteDirection | null

  // Denúncias
  addReport: (
    targetType: Report['targetType'],
    targetId: number,
    reporterId: number,
    reason: ReportReason,
    note: string
  ) => Report
  resolveReport: (id: number) => void
  dismissReport: (id: number) => void
  reopenReport: (id: number) => void

  // Membros
  setMemberRole: (id: number, role: MemberRole) => void
  muteMember: (id: number, days: number) => void
  unmuteMember: (id: number) => void
  setMemberBanned: (id: number, banned: boolean) => void

  reset: () => void
}

const seed = (): Data =>
  derive({
    categories: CATEGORIES.map((c) => ({ ...c, moderatorIds: [...c.moderatorIds] })),
    topics: TOPICS.map((t) => ({ ...t, tags: [...t.tags] })),
    replies: REPLIES.map((r) => ({ ...r })),
    members: MEMBERS.map((m) => ({ ...m, badges: [...m.badges] })),
    reports: REPORTS.map((r) => ({ ...r })),
  })

export const useForumStore = create<ForumState>()(
  persist(
    (set, get) => {
      /** Aplica a mudança e recalcula os derivados numa tacada só. */
      const commit = (patch: Partial<Data>) => {
        const { categories, topics, replies, members, reports } = get()
        set(derive({ categories, topics, replies, members, reports, ...patch }))
      }

      return {
        ...seed(),
        currentMemberId: 1,
        topicVotes: {},
        replyVotes: {},

        refresh() {
          commit({})
        },

        // ---- Categorias ----
        addCategory(data) {
          const category: Category = { ...data, id: nextId(get().categories), topicCount: 0 }
          commit({ categories: [...get().categories, category] })
          return category
        },
        updateCategory(id, patch) {
          commit({ categories: get().categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
        },
        removeCategory(id, moveToId) {
          const categories = get().categories.filter((c) => c.id !== id)
          const fallback = moveToId ?? (categories.length ? categories[0].id : null)
          const topics = fallback
            ? get().topics.map((t) => (t.categoryId === id ? { ...t, categoryId: fallback } : t))
            : get().topics.filter((t) => t.categoryId !== id)
          const keptIds = topics.map((t) => t.id)
          commit({
            categories,
            topics,
            replies: get().replies.filter((r) => keptIds.includes(r.topicId)),
          })
        },
        moveCategoryOrder(id, direction) {
          const rows = [...get().categories].sort((a, b) => a.order - b.order)
          const index = rows.findIndex((c) => c.id === id)
          const target = index + direction
          if (index < 0 || target < 0 || target >= rows.length) return
          const swapped = [...rows]
          const tmp = swapped[index]
          swapped[index] = swapped[target]
          swapped[target] = tmp
          commit({ categories: swapped.map((c, i) => ({ ...c, order: i + 1 })) })
        },

        // ---- Tópicos ----
        addTopic(data) {
          const now = new Date().toISOString()
          const base = data.title
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
          const id = nextId(get().topics)
          const topic: Topic = {
            id,
            slug: base ? `${base}-${id}` : `topico-${id}`,
            title: data.title,
            categoryId: data.categoryId,
            authorId: data.authorId,
            body: data.body,
            at: now,
            tags: data.tags,
            status: data.status ?? 'aberto',
            views: 0,
            upvotes: 0,
            downvotes: 0,
            replyCount: 0,
            lastReplyAt: now,
            bestReplyId: null,
            solved: false,
          }
          commit({ topics: [...get().topics, topic] })
          return topic
        },
        updateTopic(id, patch) {
          commit({ topics: get().topics.map((t) => (t.id === id ? { ...t, ...patch } : t)) })
        },
        removeTopic(id) {
          commit({
            topics: get().topics.filter((t) => t.id !== id),
            replies: get().replies.filter((r) => r.topicId !== id),
            reports: get().reports.filter(
              (r) => !(r.targetType === 'topico' && r.targetId === id)
            ),
          })
        },
        setTopicStatus(id, status) {
          commit({ topics: get().topics.map((t) => (t.id === id ? { ...t, status } : t)) })
        },
        togglePinned(id) {
          commit({
            topics: get().topics.map((t) =>
              t.id === id ? { ...t, status: t.status === 'fixado' ? 'aberto' : 'fixado' } : t
            ),
          })
        },
        toggleClosed(id) {
          commit({
            topics: get().topics.map((t) =>
              t.id === id ? { ...t, status: t.status === 'fechado' ? 'aberto' : 'fechado' } : t
            ),
          })
        },
        moveTopic(id, categoryId) {
          commit({ topics: get().topics.map((t) => (t.id === id ? { ...t, categoryId } : t)) })
        },
        registerView(id) {
          commit({ topics: get().topics.map((t) => (t.id === id ? { ...t, views: t.views + 1 } : t)) })
        },

        // ---- Respostas ----
        addReply(topicId, authorId, body, parentId) {
          const text = body.trim()
          if (!text) return null
          // Limite de dois níveis: responder a uma sub-resposta cai no pai dela.
          let parent = parentId
          if (parent !== null) {
            const target = get().replies.find((r) => r.id === parent)
            parent = target ? (target.parentId ?? target.id) : null
          }
          const reply: Reply = {
            id: nextId(get().replies),
            topicId,
            parentId: parent,
            authorId,
            body: text,
            at: new Date().toISOString(),
            upvotes: 0,
            downvotes: 0,
            best: false,
            hidden: false,
            edited: false,
          }
          commit({ replies: [...get().replies, reply] })
          return reply
        },
        updateReply(id, body) {
          commit({
            replies: get().replies.map((r) => (r.id === id ? { ...r, body, edited: true } : r)),
          })
        },
        removeReply(id) {
          commit({
            replies: get().replies.filter((r) => r.id !== id && r.parentId !== id),
            reports: get().reports.filter(
              (r) => !(r.targetType === 'resposta' && r.targetId === id)
            ),
          })
        },
        setReplyHidden(id, hidden) {
          commit({ replies: get().replies.map((r) => (r.id === id ? { ...r, hidden } : r)) })
        },
        markSpam(id, reporterId) {
          const report: Report = {
            id: nextId(get().reports),
            targetType: 'resposta',
            targetId: id,
            reporterId,
            reason: 'spam',
            note: 'Marcada como spam pela equipe de moderação.',
            at: new Date().toISOString(),
            resolved: true,
          }
          commit({
            replies: get().replies.map((r) => (r.id === id ? { ...r, hidden: true } : r)),
            reports: [...get().reports, report],
          })
        },
        markBest(topicId, replyId) {
          const already = get().replies.find((r) => r.id === replyId)?.best
          commit({
            replies: get().replies.map((r) => {
              if (r.topicId !== topicId) return r
              if (r.id === replyId) return { ...r, best: !already }
              return r.best ? { ...r, best: false } : r
            }),
          })
        },

        // ---- Votos (tri-estado) ----
        voteTopic(id, direction) {
          const current = get().topicVotes[id]
          const votes = { ...get().topicVotes }
          const topics = get().topics.map((t) => {
            if (t.id !== id) return t
            let { upvotes, downvotes } = t
            if (current === direction) {
              if (direction === 'up') upvotes = Math.max(0, upvotes - 1)
              else downvotes = Math.max(0, downvotes - 1)
            } else if (current) {
              if (direction === 'up') {
                upvotes += 1
                downvotes = Math.max(0, downvotes - 1)
              } else {
                downvotes += 1
                upvotes = Math.max(0, upvotes - 1)
              }
            } else if (direction === 'up') upvotes += 1
            else downvotes += 1
            return { ...t, upvotes, downvotes }
          })
          if (current === direction) delete votes[id]
          else votes[id] = direction
          set({ topicVotes: votes })
          commit({ topics })
        },
        voteReply(id, direction) {
          const current = get().replyVotes[id]
          const votes = { ...get().replyVotes }
          const replies = get().replies.map((r) => {
            if (r.id !== id) return r
            let { upvotes, downvotes } = r
            if (current === direction) {
              if (direction === 'up') upvotes = Math.max(0, upvotes - 1)
              else downvotes = Math.max(0, downvotes - 1)
            } else if (current) {
              if (direction === 'up') {
                upvotes += 1
                downvotes = Math.max(0, downvotes - 1)
              } else {
                downvotes += 1
                upvotes = Math.max(0, upvotes - 1)
              }
            } else if (direction === 'up') upvotes += 1
            else downvotes += 1
            return { ...r, upvotes, downvotes }
          })
          if (current === direction) delete votes[id]
          else votes[id] = direction
          set({ replyVotes: votes })
          commit({ replies })
        },
        topicVote(id) {
          return get().topicVotes[id] ?? null
        },
        replyVote(id) {
          return get().replyVotes[id] ?? null
        },

        // ---- Denúncias ----
        addReport(targetType, targetId, reporterId, reason, note) {
          const report: Report = {
            id: nextId(get().reports),
            targetType,
            targetId,
            reporterId,
            reason,
            note,
            at: new Date().toISOString(),
            resolved: false,
          }
          commit({ reports: [...get().reports, report] })
          return report
        },
        /** Resolver aplica a moderação: o alvo sai do ar e a denúncia fecha. */
        resolveReport(id) {
          const report = get().reports.find((r) => r.id === id)
          if (!report) return
          const reports = get().reports.map((r) => (r.id === id ? { ...r, resolved: true } : r))
          if (report.targetType === 'resposta') {
            commit({
              reports,
              replies: get().replies.map((r) =>
                r.id === report.targetId ? { ...r, hidden: true } : r
              ),
            })
          } else {
            commit({
              reports,
              topics: get().topics.map((t) =>
                t.id === report.targetId ? { ...t, status: 'oculto' as TopicStatus } : t
              ),
            })
          }
        },
        /** Descartar só fecha a denúncia: o conteúdo continua no ar. */
        dismissReport(id) {
          commit({ reports: get().reports.map((r) => (r.id === id ? { ...r, resolved: true } : r)) })
        },
        reopenReport(id) {
          commit({ reports: get().reports.map((r) => (r.id === id ? { ...r, resolved: false } : r)) })
        },

        // ---- Membros ----
        setMemberRole(id, role) {
          commit({ members: get().members.map((m) => (m.id === id ? { ...m, role } : m)) })
        },
        muteMember(id, days) {
          const until = new Date()
          until.setDate(until.getDate() + days)
          commit({
            members: get().members.map((m) =>
              m.id === id ? { ...m, mutedUntil: until.toISOString() } : m
            ),
          })
        },
        unmuteMember(id) {
          commit({ members: get().members.map((m) => (m.id === id ? { ...m, mutedUntil: null } : m)) })
        },
        setMemberBanned(id, banned) {
          commit({ members: get().members.map((m) => (m.id === id ? { ...m, banned } : m)) })
        },

        reset() {
          set({ ...seed(), topicVotes: {}, replyVotes: {} })
        },
      }
    },
    {
      name: 'fo-data',
      partialize: (s) => ({
        categories: s.categories,
        topics: s.topics,
        replies: s.replies,
        members: s.members,
        reports: s.reports,
        topicVotes: s.topicVotes,
        replyVotes: s.replyVotes,
        currentMemberId: s.currentMemberId,
      }),
      // O que veio do armazenamento pode ter derivados velhos: recalcula.
      onRehydrateStorage: () => (state) => {
        state?.refresh()
      },
    }
  )
)

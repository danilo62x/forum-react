import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Draft {
  body: string
  /** Resposta a que este rascunho responde — null quando é primeiro nível. */
  parentId: number | null
  at: string
}

const EMPTY: Draft = { body: '', parentId: null, at: '' }

interface ComposerState {
  /** Um rascunho em aberto por tópico, guardado no navegador. */
  drafts: Record<number, Draft>

  draftOf: (topicId: number) => Draft
  setBody: (topicId: number, body: string) => void
  setParent: (topicId: number, parentId: number | null) => void
  clearDraft: (topicId: number) => void
  hasDraft: (topicId: number) => boolean
  draftCount: () => number
}

export const useComposerStore = create<ComposerState>()(
  persist(
    (set, get) => ({
      drafts: {},

      draftOf(topicId) {
        return get().drafts[topicId] ?? EMPTY
      },
      setBody(topicId, body) {
        const current = get().draftOf(topicId)
        set({
          drafts: {
            ...get().drafts,
            [topicId]: { ...current, body, at: new Date().toISOString() },
          },
        })
      },
      setParent(topicId, parentId) {
        const current = get().draftOf(topicId)
        set({
          drafts: {
            ...get().drafts,
            [topicId]: { ...current, parentId, at: new Date().toISOString() },
          },
        })
      },
      clearDraft(topicId) {
        const next = { ...get().drafts }
        delete next[topicId]
        set({ drafts: next })
      },
      hasDraft(topicId) {
        return Boolean(get().drafts[topicId]?.body.trim())
      },
      draftCount() {
        return Object.values(get().drafts).filter((d) => d.body.trim()).length
      },
    }),
    { name: 'fo-composer', partialize: (s) => ({ drafts: s.drafts }) }
  )
)

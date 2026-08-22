import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: number
  message: string
  type: ToastType
  duration: number
}

let toastId = 0

interface UiState {
  darkMode: boolean
  sidebarCollapsed: boolean
  sidebarMobileOpen: boolean
  toasts: Toast[]
  cookiesAccepted: boolean
  showCookieBanner: boolean
  /** Ids das respostas de primeiro nível com a sub-thread recolhida. */
  collapsedThreads: number[]

  toggleDarkMode: () => void
  setDarkMode: (val: boolean) => void
  applyTheme: () => void
  toggleSidebar: () => void
  toggleSidebarMobile: (val?: boolean) => void
  notify: (message: string, type?: ToastType, duration?: number) => void
  notifySuccess: (message: string) => void
  notifyError: (message: string) => void
  notifyWarning: (message: string) => void
  dismissToast: (id: number) => void
  acceptCookies: () => void
  declineCookies: () => void
  openCookieBanner: () => void
  closeCookieBanner: () => void
  toggleThread: (replyId: number) => void
  expandThread: (replyId: number) => void
  isThreadCollapsed: (replyId: number) => boolean
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      darkMode: false,
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      toasts: [],
      cookiesAccepted: false,
      showCookieBanner: false,
      collapsedThreads: [],

      toggleDarkMode() {
        set({ darkMode: !get().darkMode })
        get().applyTheme()
      },
      setDarkMode(val) {
        set({ darkMode: val })
        get().applyTheme()
      },
      applyTheme() {
        const root = document.documentElement
        if (get().darkMode) root.classList.add('dark')
        else root.classList.remove('dark')
      },
      toggleSidebar() {
        set({ sidebarCollapsed: !get().sidebarCollapsed })
      },
      toggleSidebarMobile(val) {
        set({ sidebarMobileOpen: val !== undefined ? val : !get().sidebarMobileOpen })
      },
      notify(message, type = 'info', duration = 4000) {
        const id = ++toastId
        set({ toasts: [...get().toasts, { id, message, type, duration }] })
        setTimeout(() => get().dismissToast(id), duration)
      },
      notifySuccess(message) {
        get().notify(message, 'success')
      },
      notifyError(message) {
        get().notify(message, 'error')
      },
      notifyWarning(message) {
        get().notify(message, 'warning')
      },
      dismissToast(id) {
        set({ toasts: get().toasts.filter((t) => t.id !== id) })
      },
      acceptCookies() {
        set({ cookiesAccepted: true, showCookieBanner: false })
      },
      declineCookies() {
        set({ cookiesAccepted: false, showCookieBanner: false })
      },
      openCookieBanner() {
        set({ showCookieBanner: true })
      },
      closeCookieBanner() {
        set({ showCookieBanner: false })
      },
      toggleThread(replyId) {
        const open = get().collapsedThreads
        set({
          collapsedThreads: open.includes(replyId)
            ? open.filter((id) => id !== replyId)
            : [...open, replyId],
        })
      },
      expandThread(replyId) {
        set({ collapsedThreads: get().collapsedThreads.filter((id) => id !== replyId) })
      },
      isThreadCollapsed(replyId) {
        return get().collapsedThreads.includes(replyId)
      },
    }),
    {
      name: 'fo-ui',
      partialize: (s) => ({
        darkMode: s.darkMode,
        sidebarCollapsed: s.sidebarCollapsed,
        cookiesAccepted: s.cookiesAccepted,
        collapsedThreads: s.collapsedThreads,
      }),
    }
  )
)

import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Fórum público
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const CategoryPage = lazy(() => import('@/pages/public/CategoryPage'))
const TopicPage = lazy(() => import('@/pages/public/TopicPage'))
const MemberPage = lazy(() => import('@/pages/public/MemberPage'))
const SearchPage = lazy(() => import('@/pages/public/SearchPage'))
const RulesPage = lazy(() => import('@/pages/public/RulesPage'))

// Autenticação (layout em branco)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))

// Área de moderação
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const TopicsPage = lazy(() => import('@/pages/app/TopicsPage'))
const TopicDetailPage = lazy(() => import('@/pages/app/TopicDetailPage'))
const ReportsPage = lazy(() => import('@/pages/app/ReportsPage'))
const CategoriesPage = lazy(() => import('@/pages/app/CategoriesPage'))
const MembersPage = lazy(() => import('@/pages/app/MembersPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div
      className="flex h-screen w-full items-center justify-center"
      style={{ backgroundColor: 'var(--tx-body-bg)' }}
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Ágora — Comunidade & Fórum'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Fórum público */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/categoria/:slug" element={<CategoryPage />} />
          <Route path="/topico/:slug" element={<TopicPage />} />
          <Route path="/membro/:slug" element={<MemberPage />} />
          <Route path="/busca" element={<SearchPage />} />
          <Route path="/regras" element={<RulesPage />} />
        </Route>

        {/* Autenticação */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* Moderação */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="topicos" element={<TopicsPage />} />
          <Route path="topicos/:id" element={<TopicDetailPage />} />
          <Route path="denuncias" element={<ReportsPage />} />
          <Route path="categorias" element={<CategoriesPage />} />
          <Route path="membros" element={<MembersPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

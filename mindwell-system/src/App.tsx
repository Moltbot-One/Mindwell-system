import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useAccessibilityStore } from '@/stores/accessibilityStore'
import MainLayout from '@/components/layout/MainLayout'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Home from '@/pages/Home'
import AssessmentCenter from '@/pages/AssessmentCenter'
import AssessmentTaking from '@/pages/AssessmentTaking'
import AssessmentResult from '@/pages/AssessmentResult'
import ActionAbility from '@/pages/ActionAbility'
import Reports from '@/pages/Reports'
import Knowledge from '@/pages/Knowledge'
import ArticleDetail from '@/pages/ArticleDetail'
import SmartQA from '@/pages/SmartQA'
import Profile from '@/pages/Profile'
import Accessibility from '@/pages/Accessibility'
import Support from '@/pages/Support'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

function AppRoutes() {
  const theme = useAccessibilityStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark')
    document.documentElement.classList.add(theme)
  }, [theme])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/assessment" element={<AssessmentCenter />} />
        <Route path="/assessment/:id" element={<AssessmentTaking />} />
        <Route path="/assessment/:id/result" element={<AssessmentResult />} />
        <Route path="/action" element={<ActionAbility />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/knowledge" element={<Knowledge />} />
        <Route path="/knowledge/:id" element={<ArticleDetail />} />
        <Route path="/qa" element={<SmartQA />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/accessibility" element={<Accessibility />} />
        <Route path="/support" element={<Support />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  )
}

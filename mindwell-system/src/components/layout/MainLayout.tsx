import { useState, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import { Phone, X } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuthStore } from '@/stores/authStore'
import { useAccessibilityStore } from '@/stores/accessibilityStore'

const routeLabels: Record<string, string> = {
  '/': '首页',
  '/assessment': '评估中心',
  '/action': '行动能力',
  '/reports': '报告中心',
  '/knowledge': '知识库',
  '/qa': '智能问答',
  '/support': '辅助支持',
  '/accessibility': '无障碍设置',
  '/profile': '用户中心',
}

export default function MainLayout() {
  const location = useLocation()
  const loadUser = useAuthStore((s) => s.loadUser)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const initialized = useAuthStore((s) => s.initialized)
  const theme = useAccessibilityStore((s) => s.theme)
  const [showEmergency, setShowEmergency] = useState(false)

  useEffect(() => {
    if (isAuthenticated && !initialized) {
      loadUser()
    }
  }, [isAuthenticated, initialized])

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark')
    document.documentElement.classList.add(theme)
  }, [theme])

  const pathParts = location.pathname.split('/').filter(Boolean)
  const breadcrumbs = pathParts.map((_, index) => {
    const path = '/' + pathParts.slice(0, index + 1).join('/')
    return { path, label: routeLabels[path] || pathParts[index] }
  })

  return (
    <div className="flex h-screen overflow-hidden bg-surface dark:bg-surface-dark">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center h-14 px-6 bg-white dark:bg-surface-card-dark border-b border-gray-200 dark:border-gray-700 shrink-0">
          <nav className="flex items-center gap-2 text-sm" aria-label="面包屑">
            <Link to="/" className="text-gray-400 hover:text-primary transition-default">
              首页
            </Link>
            {breadcrumbs.map((crumb) => (
              <span key={crumb.path} className="flex items-center gap-2">
                <span className="text-gray-300">/</span>
                <Link
                  to={crumb.path}
                  className="text-gray-500 dark:text-gray-400 hover:text-primary transition-default"
                >
                  {crumb.label}
                </Link>
              </span>
            ))}
          </nav>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      <button
        onClick={() => setShowEmergency(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-danger rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-default hover:scale-105 z-50"
        aria-label="紧急求助"
      >
        <Phone size={24} />
        <span className="absolute w-14 h-14 rounded-full bg-danger/40 animate-pulse-ring" />
      </button>

      {showEmergency && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]" onClick={() => setShowEmergency(false)}>
          <div
            className="bg-white dark:bg-surface-card-dark rounded-2xl p-8 max-w-sm w-full mx-4 shadow-xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="紧急求助"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-danger">紧急求助</h3>
              <button
                onClick={() => setShowEmergency(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-default"
                aria-label="关闭"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <a
                href="tel:4001619995"
                className="block w-full py-3 px-4 bg-danger text-white text-center rounded-xl font-bold hover:bg-danger-500 transition-default"
              >
                全国24小时心理援助热线
                <br />
                400-161-9995
              </a>
              <a
                href="tel:01082951332"
                className="block w-full py-3 px-4 bg-primary text-white text-center rounded-xl font-bold hover:bg-primary-500 transition-default"
              >
                北京心理危机干预中心
                <br />
                010-82951332
              </a>
              <a
                href="tel:4008211215"
                className="block w-full py-3 px-4 bg-accent text-white text-center rounded-xl font-bold hover:bg-accent-500 transition-default"
              >
                生命热线
                <br />
                400-821-1215
              </a>
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
                紧急情况请拨打120或前往最近的医院急诊科
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

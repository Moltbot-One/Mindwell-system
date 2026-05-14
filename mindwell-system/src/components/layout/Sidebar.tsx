import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home,
  ClipboardCheck,
  Activity,
  FileText,
  BookOpen,
  MessageCircle,
  Heart,
  Settings,
  User,
  Phone,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

const navItems = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/assessment', icon: ClipboardCheck, label: '评估中心' },
  { to: '/action', icon: Activity, label: '行动能力' },
  { to: '/reports', icon: FileText, label: '报告中心' },
  { to: '/knowledge', icon: BookOpen, label: '知识库' },
  { to: '/qa', icon: MessageCircle, label: '智能问答' },
  { to: '/support', icon: Heart, label: '辅助支持' },
  { to: '/accessibility', icon: Settings, label: '无障碍设置' },
  { to: '/profile', icon: User, label: '用户中心' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleEmergency = () => {
    window.open('tel:4001619995')
  }

  return (
    <aside
      className={`flex flex-col h-screen bg-white dark:bg-surface-card-dark border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
      role="navigation"
      aria-label="主导航"
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
        {!collapsed && (
          <h1 className="text-lg font-bold text-primary truncate">MindWell</h1>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-default text-gray-500"
          aria-label={collapsed ? '展开导航' : '收起导航'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl transition-default text-sm font-medium ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary dark:text-primary-200'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon size={20} className="shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-200 dark:border-gray-700 p-2 space-y-1">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-default"
          title={collapsed ? '退出登录' : undefined}
        >
          <LogOut size={20} className="shrink-0" />
          {!collapsed && <span>退出登录</span>}
        </button>

        <button
          onClick={handleEmergency}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-bold bg-danger-50 dark:bg-danger-900/30 text-danger dark:text-danger-300 hover:bg-danger-100 dark:hover:bg-danger-900/50 transition-default"
          title={collapsed ? '紧急求助' : undefined}
          aria-label="紧急求助热线"
        >
          <Phone size={20} className="shrink-0" />
          {!collapsed && <span>紧急求助</span>}
        </button>
      </div>
    </aside>
  )
}

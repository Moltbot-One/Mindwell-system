import { useState, useEffect } from 'react'
import { User, Save, Clock, Heart, Settings } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { userApi } from '@/services/user'
import { assessmentApi } from '@/services/assessment'
import { knowledgeApi } from '@/services/knowledge'

interface ProfileData {
  user_id: number
  phone: string
  name: string
  role: string
  gender: string | null
  birth_date: string | null
  special_needs: string | null
  medical_history: string | null
  emergency_contact: string | null
}

interface AssessmentHistory {
  id: number
  questionnaire_name: string
  status: string
  total_score?: number
  risk_level?: string
  started_at: string
  completed_at: string | null
}

interface FavoriteArticle {
  id: number
  title: string
  category_name: string
  created_at: string
}

type TabKey = 'profile' | 'history' | 'favorites' | 'settings'

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  const [activeTab, setActiveTab] = useState<TabKey>('profile')
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [history, setHistory] = useState<AssessmentHistory[]>([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    name: '',
    gender: '',
    birth_date: '',
    special_needs: '',
    medical_history: '',
    emergency_contact: '',
  })

  const [passwordForm, setPasswordForm] = useState({
    current: '',
    newPass: '',
    confirm: '',
  })

  const [notifSettings, setNotifSettings] = useState({
    assessment: true,
    report: true,
    tips: true,
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const pRes = await userApi.getProfile()
      const pData = pRes.data
      setProfile(pData)
      setForm({
        name: pData.name || '',
        gender: pData.gender || '',
        birth_date: pData.birth_date || '',
        special_needs: pData.special_needs || '',
        medical_history: pData.medical_history || '',
        emergency_contact: pData.emergency_contact || '',
      })

      const hRes = await assessmentApi.getAssessmentHistory()
      setHistory(hRes.data || [])
    } catch {
    }
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    setMessage('')
    try {
      await userApi.updateProfile(form)
      setMessage('保存成功')
      setTimeout(() => setMessage(''), 3000)
    } catch {
      setMessage('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const tabs: { key: TabKey; icon: typeof User; label: string }[] = [
    { key: 'profile', icon: User, label: '个人档案' },
    { key: 'history', icon: Clock, label: '评估历史' },
    { key: 'favorites', icon: Heart, label: '收藏管理' },
    { key: 'settings', icon: Settings, label: '账户设置' },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">用户中心</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">管理您的个人信息和设置</p>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-default ${
              activeTab === tab.key
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {message && (
        <div className={`p-3 rounded-xl text-sm ${message.includes('成功') ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-danger-50 dark:bg-danger-900/30 text-danger'}`}>
          {message}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="card-base space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">姓名</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">手机号</label>
              <input
                type="text"
                value={profile?.phone || ''}
                disabled
                className="w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-400 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">性别</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary"
              >
                <option value="">请选择</option>
                <option value="male">男</option>
                <option value="female">女</option>
                <option value="other">其他</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">出生日期</label>
              <input
                type="date"
                value={form.birth_date}
                onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">特殊需求</label>
              <textarea
                value={form.special_needs}
                onChange={(e) => setForm({ ...form, special_needs: e.target.value })}
                rows={2}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary resize-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">病史</label>
              <textarea
                value={form.medical_history}
                onChange={(e) => setForm({ ...form, medical_history: e.target.value })}
                rows={2}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary resize-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">紧急联系人</label>
              <input
                type="text"
                value={form.emergency_contact}
                onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })}
                placeholder="姓名 + 电话"
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white placeholder-gray-400 transition-default focus:border-primary"
              />
            </div>
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary-500 transition-default disabled:opacity-50 flex items-center gap-2"
          >
            <Save size={16} />
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="card-base text-center text-gray-400 py-8">暂无评估记录</div>
          ) : (
            history.map((item, index) => (
              <div key={item.id} className="card-base flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 dark:text-white">{item.questionnaire_name}</p>
                  <p className="text-sm text-gray-400 mt-0.5">
                    {item.status === 'completed' ? `完成于 ${item.completed_at}` : `开始于 ${item.started_at}`}
                  </p>
                  {item.total_score !== undefined && (
                    <p className="text-sm text-gray-500 mt-1">
                      得分：{item.total_score} | 风险等级：{item.risk_level}
                    </p>
                  )}
                </div>
                <div className="shrink-0">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    item.status === 'completed'
                      ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-300'
                      : 'bg-accent-50 dark:bg-accent-900/30 text-accent-600 dark:text-accent-300'
                  }`}>
                    {item.status === 'completed' ? '已完成' : '进行中'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'favorites' && (
        <div className="card-base text-center text-gray-400 py-8">
          <Heart size={40} className="mx-auto mb-3 text-gray-300 dark:text-gray-600" />
          <p>收藏的文章将显示在这里</p>
          <p className="text-sm mt-1">在知识库中浏览文章并点击收藏按钮</p>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="card-base">
            <h3 className="font-bold text-gray-800 dark:text-white mb-4">修改密码</h3>
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">当前密码</label>
                <input type="password" value={passwordForm.current} onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">新密码</label>
                <input type="password" value={passwordForm.newPass} onChange={(e) => setPasswordForm({ ...passwordForm, newPass: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5">确认新密码</label>
                <input type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white transition-default focus:border-primary" />
              </div>
              <button className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary-500 transition-default">
                修改密码
              </button>
            </div>
          </div>

          <div className="card-base">
            <h3 className="font-bold text-gray-800 dark:text-white mb-4">通知偏好</h3>
            <div className="space-y-3">
              {[
                { key: 'assessment' as const, label: '评估提醒', desc: '定期提醒您进行心理健康评估' },
                { key: 'report' as const, label: '报告通知', desc: '评估报告生成后通知您' },
                { key: 'tips' as const, label: '健康小贴士', desc: '每日推送心理健康小贴士' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div>
                    <p className="font-medium text-sm text-gray-700 dark:text-gray-200">{item.label}</p>
                    <p className="text-xs text-gray-400">{item.desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifSettings({ ...notifSettings, [item.key]: !notifSettings[item.key] })}
                    className={`w-11 h-6 rounded-full transition-default relative ${
                      notifSettings[item.key] ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                    role="switch"
                    aria-checked={notifSettings[item.key]}
                    aria-label={item.label}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-default ${
                      notifSettings[item.key] ? 'left-5.5' : 'left-0.5'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

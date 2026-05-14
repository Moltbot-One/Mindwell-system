import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ClipboardCheck,
  Brain,
  Moon,
  Activity,
  TrendingUp,
  AlertCircle,
  Phone,
  ChevronRight,
  Lightbulb,
} from 'lucide-react'
import HealthScore from '@/components/HealthScore'
import StatCard from '@/components/StatCard'
import RiskBadge from '@/components/RiskBadge'
import { assessmentApi } from '@/services/assessment'

interface AssessmentHistory {
  id: number
  questionnaire_name: string
  questionnaire_code: string
  status: string
  total_score?: number
  risk_level?: string
  completed_at: string | null
  started_at: string
}

const quickAssessments = [
  { code: 'PHQ-9', name: 'PHQ-9 抑郁症筛查', icon: Brain, color: 'bg-primary-50 text-primary dark:bg-primary-900/30 dark:text-primary-200', category: '情绪' },
  { code: 'GAD-7', name: 'GAD-7 焦虑症筛查', icon: Activity, color: 'bg-accent-50 text-accent-600 dark:bg-accent-900/30 dark:text-accent-300', category: '情绪' },
  { code: 'PSQI', name: 'PSQI 睡眠质量评估', icon: Moon, color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300', category: '睡眠' },
  { code: 'PSS-10', name: 'PSS-10 压力知觉量表', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300', category: '压力' },
]

const healthTips = [
  '每天保持7-8小时充足睡眠，有助于情绪稳定和认知功能恢复。',
  '规律运动可以促进大脑释放内啡肽，有效改善情绪状态。',
  '与家人朋友保持联系，社交支持是心理健康的重要保护因素。',
  '学会正念冥想，每天5-10分钟的练习可以显著减轻焦虑。',
  '均衡饮食对心理健康至关重要，多摄入富含Omega-3的食物。',
]

export default function Home() {
  const navigate = useNavigate()
  const [history, setHistory] = useState<AssessmentHistory[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const res = await assessmentApi.getAssessmentHistory()
      setHistory(res.data || [])
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const latestResult = history.find((h) => h.status === 'completed' && h.total_score !== undefined)
  const healthScore = latestResult ? Math.max(0, 100 - (latestResult.total_score || 0) * 2) : 75

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">健康概览</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">关注您的心理健康状态</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-base flex flex-col items-center justify-center">
          <HealthScore score={healthScore} size={140} label="综合健康评分" />
          {latestResult && (
            <div className="mt-3 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                最近评估：{latestResult.questionnaire_name}
              </p>
              <RiskBadge level={latestResult.risk_level || '正常'} size="sm" />
            </div>
          )}
        </div>

        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <StatCard icon={ClipboardCheck} label="已完成评估" value={history.filter(h => h.status === 'completed').length} subtext="次" />
          <StatCard icon={AlertCircle} label="待完成评估" value={history.filter(h => h.status === 'in_progress').length} subtext="次" color="text-accent" />
          <StatCard icon={TrendingUp} label="评估次数" value={history.length} subtext="本月" />
          <StatCard icon={Brain} label="健康趋势" value="稳定" subtext="近30天" color="text-green-600" />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">快捷评估</h2>
          <Link to="/assessment" className="text-sm text-primary hover:text-primary-500 transition-default flex items-center gap-1">
            查看全部 <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickAssessments.map((item) => (
            <button
              key={item.code}
              onClick={() => navigate('/assessment')}
              className="card-base hover-lift text-left group"
            >
              <div className={`inline-flex p-3 rounded-xl mb-3 ${item.color}`}>
                <item.icon size={24} />
              </div>
              <h3 className="font-medium text-gray-800 dark:text-white text-sm group-hover:text-primary transition-default">
                {item.name}
              </h3>
              <p className="text-xs text-gray-400 mt-1">{item.category}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-base">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">评估提醒</h2>
          {history.length === 0 ? (
            <p className="text-gray-400 text-sm py-4 text-center">暂无评估记录</p>
          ) : (
            <div className="space-y-3">
              {history.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-default cursor-pointer"
                  onClick={() => item.status === 'completed'
                    ? navigate(`/assessment/${item.id}/result`)
                    : navigate(`/assessment/${item.id}`)
                  }
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">
                      {item.questionnaire_name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.completed_at || item.started_at}
                    </p>
                  </div>
                  {item.status === 'completed' ? (
                    <RiskBadge level={item.risk_level || '正常'} size="sm" />
                  ) : (
                    <span className="px-2 py-0.5 text-xs bg-accent-50 dark:bg-accent-900/30 text-accent-600 dark:text-accent-300 rounded-full">
                      进行中
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-base">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb size={20} className="text-accent" />
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">健康小贴士</h2>
          </div>
          <div className="space-y-3">
            {healthTips.map((tip, index) => (
              <div key={index} className="flex gap-3 p-3 rounded-xl bg-accent-50/50 dark:bg-accent-900/10">
                <span className="shrink-0 w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-xs font-bold">
                  {index + 1}
                </span>
                <p className="text-sm text-gray-600 dark:text-gray-300">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-base bg-gradient-to-r from-danger-50 to-danger-100 dark:from-danger-900/20 dark:to-danger-900/10 border border-danger-200 dark:border-danger-800/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-danger rounded-xl">
              <Phone className="text-white" size={24} />
            </div>
            <div>
              <h3 className="font-bold text-danger dark:text-danger-300">需要帮助？</h3>
              <p className="text-sm text-danger/70 dark:text-danger-400 mt-0.5">
                24小时心理援助热线：400-161-9995
              </p>
            </div>
          </div>
          <a
            href="tel:4001619995"
            className="px-6 py-2.5 bg-danger text-white rounded-xl font-medium hover:bg-danger-500 transition-default"
          >
            立即拨打
          </a>
        </div>
      </div>
    </div>
  )
}

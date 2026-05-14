import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Users, Play, ClipboardCheck, History } from 'lucide-react'
import EmptyState from '@/components/EmptyState'
import RiskBadge from '@/components/RiskBadge'
import { assessmentApi } from '@/services/assessment'

interface Questionnaire {
  id: number
  name: string
  code: string
  category: string
  description: string
  estimated_minutes: number
  question_count: number
}

interface AssessmentHistory {
  id: number
  questionnaire_name: string
  questionnaire_code: string
  category: string
  status: string
  progress: number
  total_score?: number
  risk_level?: string
  started_at: string
  completed_at: string | null
}

const categories = [
  { key: '', label: '全部' },
  { key: '情绪', label: '情绪' },
  { key: '压力', label: '压力' },
  { key: '睡眠', label: '睡眠' },
  { key: '认知', label: '认知' },
  { key: '综合', label: '综合' },
]

export default function AssessmentCenter() {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState('')
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([])
  const [history, setHistory] = useState<AssessmentHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState<number | null>(null)

  useEffect(() => {
    loadData()
  }, [activeCategory])

  const loadData = async () => {
    setLoading(true)
    try {
      const [qRes, hRes] = await Promise.all([
        assessmentApi.getQuestionnaires(activeCategory || undefined),
        assessmentApi.getAssessmentHistory(),
      ])
      setQuestionnaires(qRes.data || [])
      setHistory(hRes.data || [])
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const handleStart = async (questionnaireId: number) => {
    setStarting(questionnaireId)
    try {
      const res = await assessmentApi.createAssessment(questionnaireId)
      navigate(`/assessment/${res.data.id}`)
    } catch (err) {
      alert(err instanceof Error ? err.message : '创建评估失败')
    } finally {
      setStarting(null)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">评估中心</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">选择量表开始心理健康评估</p>
      </div>

      <div className="flex gap-2 flex-wrap" role="tablist" aria-label="量表分类">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            role="tab"
            aria-selected={activeCategory === cat.key}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-default ${
              activeCategory === cat.key
                ? 'bg-primary text-white'
                : 'bg-white dark:bg-surface-card-dark text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-base animate-pulse">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-4" />
              <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          ))}
        </div>
      ) : questionnaires.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="暂无量表" description="当前分类下没有可用量表" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {questionnaires.map((q) => (
            <div key={q.id} className="card-base hover-lift flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-gray-800 dark:text-white">{q.name}</h3>
                <span className="px-2 py-0.5 text-xs bg-primary-50 dark:bg-primary-900/30 text-primary dark:text-primary-200 rounded-full shrink-0">
                  {q.category}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex-1">{q.description}</p>
              <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                <span className="flex items-center gap-1">
                  <Clock size={14} /> {q.estimated_minutes}分钟
                </span>
                <span className="flex items-center gap-1">
                  <ClipboardCheck size={14} /> {q.question_count}题
                </span>
                <span className="flex items-center gap-1">
                  <Users size={14} /> 通用
                </span>
              </div>
              <button
                onClick={() => handleStart(q.id)}
                disabled={starting === q.id}
                className="w-full py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-500 transition-default disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Play size={16} />
                {starting === q.id ? '创建中...' : '开始评估'}
              </button>
            </div>
          ))}
        </div>
      )}

      <div>
        <div className="flex items-center gap-2 mb-4">
          <History size={20} className="text-primary" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">评估历史</h2>
        </div>
        {history.length === 0 ? (
          <EmptyState icon={History} title="暂无评估记录" description="完成评估后，记录将显示在这里" />
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div
                key={item.id}
                className="card-base flex items-center justify-between cursor-pointer hover-lift"
                onClick={() => {
                  if (item.status === 'completed') {
                    navigate(`/assessment/${item.id}/result`)
                  } else {
                    navigate(`/assessment/${item.id}`)
                  }
                }}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 dark:text-white">{item.questionnaire_name}</p>
                  <p className="text-sm text-gray-400 mt-0.5">{item.started_at}</p>
                </div>
                <div className="flex items-center gap-3">
                  {item.status === 'completed' ? (
                    <RiskBadge level={item.risk_level || '正常'} size="sm" />
                  ) : (
                    <span className="px-3 py-1 text-xs bg-accent-50 dark:bg-accent-900/30 text-accent-600 dark:text-accent-300 rounded-full">
                      进行中 {Math.round(item.progress * 100)}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

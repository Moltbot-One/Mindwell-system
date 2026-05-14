import { useState, useEffect } from 'react'
import { Activity, Play, Dumbbell, Calendar } from 'lucide-react'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts'
import EmptyState from '@/components/EmptyState'
import { actionApi } from '@/services/action'

interface Dimension {
  id: string
  name: string
  description: string
  items: { id: string; name: string; description: string }[]
}

interface TrainingPlan {
  id: number
  name: string
  targetDimension: string
  level: string
  description: string
  exercises: { name: string; description: string; duration: string; frequency: string }[]
}

interface HistoryItem {
  id: number
  adl_score: number
  motor_score: number
  cognitive_score: number
  social_score: number
  total_score: number
  level: string
  suggestions: { dimension: string; score: number; level: string; suggestion: string }[]
  created_at: string
}

const dimensionIcons: Record<string, string> = {
  adl: '🏠',
  motor: '🏃',
  cognitive: '🧠',
  social: '👥',
}

const dimensionColors: Record<string, string> = {
  adl: 'from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-900/10',
  motor: 'from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-900/10',
  cognitive: 'from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-900/10',
  social: 'from-accent-50 to-accent-100 dark:from-accent-900/20 dark:to-accent-900/10',
}

export default function ActionAbility() {
  const [dimensions, setDimensions] = useState<Dimension[]>([])
  const [plans, setPlans] = useState<TrainingPlan[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [scores, setScores] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [assessing, setAssessing] = useState(false)
  const [latestResult, setLatestResult] = useState<HistoryItem | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [dRes, pRes, hRes] = await Promise.all([
        actionApi.getDimensions(),
        actionApi.getTrainingPlans(),
        actionApi.getHistory(),
      ])
      setDimensions(dRes.data || [])
      setPlans(pRes.data || [])
      const hData = hRes.data || []
      setHistory(hData)
      if (hData.length > 0) setLatestResult(hData[0])
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const handleAssess = async () => {
    setAssessing(true)
    try {
      await actionApi.assess(scores)
      const hRes = await actionApi.getHistory()
      const hData = hRes.data || []
      setHistory(hData)
      if (hData.length > 0) setLatestResult(hData[0])
    } catch (err) {
      alert(err instanceof Error ? err.message : '评估失败')
    } finally {
      setAssessing(false)
    }
  }

  const radarData = latestResult
    ? [
        { subject: 'ADL', score: latestResult.adl_score },
        { subject: '运动功能', score: latestResult.motor_score },
        { subject: '认知功能', score: latestResult.cognitive_score },
        { subject: '社会功能', score: latestResult.social_score },
      ]
    : []

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">行动能力分析</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">评估和改善您的日常生活能力</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {dimensions.map((dim) => (
          <div key={dim.id} className={`card-base bg-gradient-to-br ${dimensionColors[dim.id] || ''}`}>
            <div className="text-2xl mb-2">{dimensionIcons[dim.id]}</div>
            <h3 className="font-bold text-gray-800 dark:text-white text-sm">{dim.name}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{dim.description}</p>
            <div className="mt-3 space-y-2">
              {dim.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={scores[item.id] ?? 50}
                    onChange={(e) => setScores({ ...scores, [item.id]: Number(e.target.value) })}
                    className="flex-1 accent-primary h-1.5"
                    aria-label={item.name}
                  />
                  <span className="text-xs text-gray-500 w-8 text-right">{scores[item.id] ?? 50}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleAssess}
          disabled={assessing}
          className="px-8 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-500 transition-default disabled:opacity-50 flex items-center gap-2"
        >
          <Play size={18} />
          {assessing ? '评估中...' : '开始评估'}
        </button>
      </div>

      {latestResult && (
        <div className="card-base">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">评估结果</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" className="text-sm fill-gray-600 dark:fill-gray-300" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar name="得分" dataKey="score" stroke="#4F7C8A" fill="#4F7C8A" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {latestResult.suggestions?.map((sug, i) => (
                <div key={i} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-gray-700 dark:text-gray-200">{sug.dimension}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary">
                      {sug.level}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{sug.suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Dumbbell size={20} className="text-primary" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">康复训练方案</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plans.map((plan) => (
            <div key={plan.id} className="card-base hover-lift">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">{dimensionIcons[plan.targetDimension]}</span>
                <h3 className="font-bold text-gray-800 dark:text-white">{plan.name}</h3>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{plan.description}</p>
              <div className="space-y-2">
                {plan.exercises.map((ex, i) => (
                  <div key={i} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                    <p className="font-medium text-sm text-gray-700 dark:text-gray-200">{ex.name}</p>
                    <p className="text-xs text-gray-400 mt-1">{ex.description}</p>
                    <div className="flex gap-4 mt-1 text-xs text-gray-400">
                      <span>{ex.duration}</span>
                      <span>{ex.frequency}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={20} className="text-primary" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">评估历史</h2>
        </div>
        {history.length === 0 ? (
          <EmptyState icon={Calendar} title="暂无评估记录" description="完成评估后，记录将显示在这里" />
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div key={item.id} className="card-base flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">
                    综合评分：{item.total_score.toFixed(0)} - {item.level}
                  </p>
                  <p className="text-sm text-gray-400 mt-0.5">{item.created_at}</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs px-2 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary">
                    ADL {item.adl_score}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600">
                    运动 {item.motor_score}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600">
                    认知 {item.cognitive_score}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-accent-50 dark:bg-accent-900/30 text-accent-600">
                    社交 {item.social_score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

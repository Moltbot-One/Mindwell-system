import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FileText, Share2, ArrowLeft, AlertTriangle, Info, CheckCircle } from 'lucide-react'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts'
import RiskBadge from '@/components/RiskBadge'
import { assessmentApi } from '@/services/assessment'

interface AssessmentResultData {
  id: number
  total_score: number
  risk_level: string
  dimensions: { name: string; score: number; description: string }[] | null
  analysis: string
  suggestions: { title: string; description: string }[] | null
  questionnaire_name: string
  questionnaire_code: string
  category: string
  report_id?: number
}

const suggestionIcons: Record<number, typeof AlertTriangle> = {
  0: AlertTriangle,
  1: Info,
  2: CheckCircle,
}

const suggestionColors: Record<number, string> = {
  0: 'bg-danger-50 dark:bg-danger-900/20 border-danger-200 dark:border-danger-800/30',
  1: 'bg-accent-50 dark:bg-accent-900/20 border-accent-200 dark:border-accent-800/30',
  2: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/30',
}

const suggestionLabels: Record<number, string> = {
  0: '必须关注',
  1: '重要提醒',
  2: '一般建议',
}

export default function AssessmentResult() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [result, setResult] = useState<AssessmentResultData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) loadResult()
  }, [id])

  const loadResult = async () => {
    try {
      const res = await assessmentApi.getResult(Number(id))
      setResult(res.data)
    } catch {
      alert('加载结果失败')
      navigate('/assessment')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto animate-pulse space-y-6 p-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
        <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    )
  }

  if (!result) return null

  const radarData = (result.dimensions || []).map((d) => ({
    subject: d.name,
    score: d.score,
    fullMark: 20,
  }))

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <button
        onClick={() => navigate('/assessment')}
        className="flex items-center gap-2 text-gray-500 hover:text-primary transition-default"
      >
        <ArrowLeft size={20} /> 返回评估中心
      </button>

      <div className="card-base text-center">
        <h1 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
          {result.questionnaire_name} 评估结果
        </h1>
        <div className="flex items-center justify-center gap-6 mt-6">
          <div>
            <p className="text-6xl font-bold text-primary">{result.total_score}</p>
            <p className="text-sm text-gray-400 mt-1">总分</p>
          </div>
          <div className="h-16 w-px bg-gray-200 dark:bg-gray-700" />
          <div>
            <RiskBadge level={result.risk_level} size="lg" />
            <p className="text-sm text-gray-400 mt-2">风险等级</p>
          </div>
        </div>
      </div>

      {radarData.length > 0 && (
        <div className="card-base">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">维度分析</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" className="text-sm fill-gray-600 dark:fill-gray-300" />
                <PolarRadiusAxis angle={30} domain={[0, 'auto']} />
                <Radar
                  name="得分"
                  dataKey="score"
                  stroke="#4F7C8A"
                  fill="#4F7C8A"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {(result.dimensions || []).map((dim, i) => (
              <div key={i} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-200 text-sm">{dim.name}</span>
                  <span className="text-primary font-bold">{dim.score}</span>
                </div>
                <p className="text-xs text-gray-400">{dim.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card-base">
        <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-3">详细分析</h2>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{result.analysis}</p>
      </div>

      {result.suggestions && result.suggestions.length > 0 && (
        <div className="card-base">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">个性化建议</h2>
          <div className="space-y-3">
            {result.suggestions.map((sug, i) => {
              const level = i < 1 ? 0 : i < 3 ? 1 : 2
              const Icon = suggestionIcons[level]
              return (
                <div key={i} className={`p-4 rounded-xl border ${suggestionColors[level]}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={18} className="shrink-0" />
                    <span className="font-bold text-sm text-gray-700 dark:text-gray-200">
                      {suggestionLabels[level]}：{sug.title}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 ml-7">{sug.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/reports')}
          className="flex-1 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-500 transition-default flex items-center justify-center gap-2"
        >
          <FileText size={18} /> 查看报告
        </button>
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href)
            alert('链接已复制到剪贴板')
          }}
          className="px-6 py-3 border border-gray-200 dark:border-gray-600 rounded-xl font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-default flex items-center gap-2"
        >
          <Share2 size={18} /> 分享
        </button>
      </div>
    </div>
  )
}

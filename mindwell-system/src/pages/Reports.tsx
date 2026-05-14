import { useState, useEffect } from 'react'
import { FileText, Download, Share2, Eye, X } from 'lucide-react'
import EmptyState from '@/components/EmptyState'
import RiskBadge from '@/components/RiskBadge'
import { reportApi } from '@/services/report'

interface Report {
  id: number
  result_id: number
  report_type: string
  status: string
  questionnaire_name: string
  questionnaire_code: string
  total_score: number
  risk_level: string
  generated_at: string
}

interface ReportDetail {
  id: number
  report_type: string
  status: string
  content: any
  questionnaire_name: string
  questionnaire_code: string
  total_score: number
  risk_level: string
  dimensions: { name: string; score: number; description: string }[] | null
  analysis: string
  suggestions: { title: string; description: string }[] | null
  generated_at: string
}

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([])
  const [selectedReport, setSelectedReport] = useState<ReportDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [showDetail, setShowDetail] = useState(false)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      const res = await reportApi.getReports()
      setReports(res.data || [])
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const handleView = async (id: number) => {
    try {
      const res = await reportApi.getReport(id)
      setSelectedReport(res.data)
      setShowDetail(true)
    } catch {
      alert('加载报告失败')
    }
  }

  const handleShare = async (id: number) => {
    try {
      const res = await reportApi.shareReport(id)
      const url = `${window.location.origin}${res.data.shareUrl}`
      await navigator.clipboard.writeText(url)
      alert('分享链接已复制到剪贴板')
    } catch {
      alert('分享失败')
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto animate-pulse space-y-4 p-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">报告中心</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">查看和管理您的评估报告</p>
      </div>

      {reports.length === 0 ? (
        <EmptyState icon={FileText} title="暂无报告" description="完成评估后，系统将自动生成报告" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report) => (
            <div key={report.id} className="card-base hover-lift">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                  <FileText size={20} className="text-primary" />
                </div>
                <RiskBadge level={report.risk_level} size="sm" />
              </div>
              <h3 className="font-bold text-gray-800 dark:text-white mb-1">
                {report.questionnaire_name}
              </h3>
              <p className="text-sm text-gray-400 mb-1">
                总分：{report.total_score}
              </p>
              <p className="text-xs text-gray-400 mb-4">
                生成时间：{report.generated_at}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleView(report.id)}
                  className="flex-1 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-500 transition-default flex items-center justify-center gap-1"
                >
                  <Eye size={14} /> 查看
                </button>
                <button
                  onClick={() => handleShare(report.id)}
                  className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-default"
                  aria-label="分享"
                >
                  <Share2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDetail && selectedReport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowDetail(false)}>
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 shadow-xl animate-fade-in" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="报告详情">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">{selectedReport.questionnaire_name} 评估报告</h2>
              <button onClick={() => setShowDetail(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="关闭">
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">{selectedReport.total_score}</p>
                <p className="text-xs text-gray-400">总分</p>
              </div>
              <RiskBadge level={selectedReport.risk_level} size="lg" />
            </div>

            {selectedReport.dimensions && selectedReport.dimensions.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bold text-gray-800 dark:text-white mb-3">维度分析</h3>
                <div className="grid grid-cols-2 gap-3">
                  {selectedReport.dimensions.map((dim, i) => (
                    <div key={i} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{dim.name}</span>
                        <span className="text-sm font-bold text-primary">{dim.score}</span>
                      </div>
                      <p className="text-xs text-gray-400">{dim.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedReport.analysis && (
              <div className="mb-6">
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">分析</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{selectedReport.analysis}</p>
              </div>
            )}

            {selectedReport.suggestions && selectedReport.suggestions.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-800 dark:text-white mb-3">建议</h3>
                <div className="space-y-2">
                  {selectedReport.suggestions.map((sug, i) => (
                    <div key={i} className="p-3 rounded-xl bg-accent-50/50 dark:bg-accent-900/10">
                      <p className="font-medium text-sm text-gray-700 dark:text-gray-200">{sug.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{sug.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

import { api } from './api'

interface Report {
  id: number
  result_id: number
  user_id: number
  report_type: string
  status: string
  content: unknown
  questionnaire_name: string
  questionnaire_code: string
  total_score: number
  risk_level: string
  generated_at: string
}

interface ReportDetail extends Report {
  dimensions: { name: string; score: number; description: string }[] | null
  analysis: string
  suggestions: { title: string; description: string }[] | null
}

export const reportApi = {
  getReports: () =>
    api.get<Report[]>('/api/reports'),

  getReport: (id: number) =>
    api.get<ReportDetail>(`/api/reports/${id}`),

  shareReport: (id: number) =>
    api.post<{ shareToken: string; shareUrl: string }>(`/api/reports/${id}/share`),
}

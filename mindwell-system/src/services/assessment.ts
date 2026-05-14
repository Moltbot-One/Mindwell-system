import { api } from './api'

interface Questionnaire {
  id: number
  name: string
  code: string
  category: string
  description: string
  estimated_minutes: number
  question_count: number
  status: string
  scoring_rule: string | null
}

interface Question {
  id: number
  content: string
  sort_order: number
  options: { value: number; label: string }[] | null
  scoring: { min: number; max: number } | null
}

interface QuestionnaireDetail extends Questionnaire {
  questions: Question[]
}

interface Assessment {
  id: number
  questionnaire_id: number
  questionnaire_name: string
  questionnaire_code: string
  category: string
  status: string
  progress: number
  started_at: string
  completed_at: string | null
  total_score?: number
  risk_level?: string
}

interface AssessmentResult {
  id: number
  assessment_id: number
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

export const assessmentApi = {
  getQuestionnaires: (category?: string) =>
    api.get<Questionnaire[]>(`/api/questionnaires${category ? `?category=${category}` : ''}`),

  getQuestionnaire: (id: number) =>
    api.get<QuestionnaireDetail>(`/api/questionnaires/${id}`),

  createAssessment: (questionnaireId: number) =>
    api.post<{ id: number; questionnaire_id: number; status: string; progress: number }>('/api/assessments', { questionnaire_id: questionnaireId }),

  getAssessmentHistory: () =>
    api.get<Assessment[]>('/api/assessments/history'),

  getAssessment: (id: number) =>
    api.get<Assessment & { answers: unknown[] }>(`/api/assessments/${id}`),

  saveProgress: (id: number, answers: unknown[], progress: number) =>
    api.put<{ id: number; progress: number }>(`/api/assessments/${id}/progress`, { answers, progress }),

  submitAssessment: (id: number, answers: { question_id: number; answer_value: string | number; answer_time_ms?: number }[]) =>
    api.post<AssessmentResult>(`/api/assessments/${id}/submit`, { answers }),

  getResult: (id: number) =>
    api.get<AssessmentResult>(`/api/assessments/${id}/result`),
}

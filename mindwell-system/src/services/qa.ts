import { api } from './api'

interface QAResponse {
  question: string
  answer: string
  matchedQuestion: string
  category: string
}

interface QAHistoryItem {
  id: number
  question: string
  answer: string
  created_at: string
}

export const qaApi = {
  ask: (question: string) =>
    api.post<QAResponse>('/api/qa/ask', { question }),

  getHistory: () =>
    api.get<QAHistoryItem[]>('/api/qa/history'),
}

import { api } from './api'

interface Dimension {
  id: string
  name: string
  description: string
  items: { id: string; name: string; description: string }[]
}

interface ActionAssessResult {
  adlScore: number
  motorScore: number
  cognitiveScore: number
  socialScore: number
  totalScore: number
  level: string
  suggestions: { dimension: string; score: number; level: string; suggestion: string }[]
}

interface TrainingPlan {
  id: number
  name: string
  targetDimension: string
  level: string
  description: string
  exercises: { name: string; description: string; duration: string; frequency: string }[]
}

interface ActionHistoryItem {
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

export const actionApi = {
  getDimensions: () =>
    api.get<Dimension[]>('/api/action/dimensions'),

  assess: (scores: Record<string, number>) =>
    api.post<ActionAssessResult>('/api/action/assess', { scores }),

  getHistory: () =>
    api.get<ActionHistoryItem[]>('/api/action/history'),

  getTrainingPlans: (dimension?: string) =>
    api.get<TrainingPlan[]>(`/api/action/training-plans${dimension ? `?dimension=${dimension}` : ''}`),
}

import { api } from './api'

interface UserProfile {
  user_id: number
  phone: string
  name: string
  role: string
  gender: string | null
  birth_date: string | null
  special_needs: string | null
  medical_history: string | null
  emergency_contact: string | null
  created_at: string
}

interface UserSettings {
  id: number
  user_id: number
  font_size: string
  high_contrast: number
  simplified_mode: number
  theme: string
  language: string
}

export const userApi = {
  getProfile: () =>
    api.get<UserProfile>('/api/users/profile'),

  updateProfile: (data: Partial<UserProfile>) =>
    api.put<UserProfile>('/api/users/profile', data),

  updateSettings: (data: Partial<UserSettings>) =>
    api.put<UserSettings>('/api/users/settings', data),
}

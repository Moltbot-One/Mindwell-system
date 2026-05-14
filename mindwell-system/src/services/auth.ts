import { api } from './api'

interface LoginResponse {
  token: string
  user: { id: number; phone: string; name: string; role: string }
}

interface UserResponse {
  id: number
  phone: string
  name: string
  role: string
  status: string
  created_at: string
}

export const authApi = {
  login: (phone: string, password: string) =>
    api.post<LoginResponse>('/api/auth/login', { phone, password }),

  register: (phone: string, password: string, name: string) =>
    api.post<LoginResponse>('/api/auth/register', { phone, password, name }),

  getMe: () => api.get<UserResponse>('/api/auth/me'),
}

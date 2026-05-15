import { create } from 'zustand'
import { authApi } from '@/services/auth'

interface User {
  id: number
  phone: string
  name: string
  role: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  initialized: boolean
  login: (phone: string, password: string) => Promise<void>
  register: (phone: string, password: string, name: string) => Promise<void>
  logout: () => void
  loadUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  initialized: false,

  login: async (phone: string, password: string) => {
    set({ loading: true })
    try {
      const res = await authApi.login(phone, password)
      const { token, user } = res.data!
      localStorage.setItem('token', token)
      set({ user, token, isAuthenticated: true, loading: false, initialized: true })
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  register: async (phone: string, password: string, name: string) => {
    set({ loading: true })
    try {
      const res = await authApi.register(phone, password, name)
      const { token, user } = res.data!
      localStorage.setItem('token', token)
      set({ user, token, isAuthenticated: true, loading: false, initialized: true })
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false, initialized: true })
  },

  loadUser: async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      set({ user: null, token: null, isAuthenticated: false, initialized: true })
      return
    }
    try {
      const res = await authApi.getMe()
      set({ user: res.data as any, isAuthenticated: true, initialized: true })
    } catch {
      localStorage.removeItem('token')
      set({ user: null, token: null, isAuthenticated: false, initialized: true })
    }
  },
}))

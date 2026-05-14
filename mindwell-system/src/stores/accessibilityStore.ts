import { create } from 'zustand'

type FontSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl'
type Theme = 'light' | 'dark'

interface AccessibilityState {
  fontSize: FontSize
  highContrast: boolean
  simplifiedMode: boolean
  theme: Theme
  setFontSize: (size: FontSize) => void
  toggleHighContrast: () => void
  toggleSimplifiedMode: () => void
  setTheme: (theme: Theme) => void
}

const fontSizeMap: Record<FontSize, string> = {
  xs: '12px',
  sm: '14px',
  base: '16px',
  lg: '18px',
  xl: '20px',
}

export const useAccessibilityStore = create<AccessibilityState>((set, get) => ({
  fontSize: (localStorage.getItem('fontSize') as FontSize) || 'base',
  highContrast: localStorage.getItem('highContrast') === 'true',
  simplifiedMode: localStorage.getItem('simplifiedMode') === 'true',
  theme: (localStorage.getItem('theme') as Theme) || 'light',

  setFontSize: (size: FontSize) => {
    localStorage.setItem('fontSize', size)
    document.documentElement.style.fontSize = fontSizeMap[size]
    set({ fontSize: size })
  },

  toggleHighContrast: () => {
    const newVal = !get().highContrast
    localStorage.setItem('highContrast', String(newVal))
    document.documentElement.classList.toggle('high-contrast', newVal)
    set({ highContrast: newVal })
  },

  toggleSimplifiedMode: () => {
    const newVal = !get().simplifiedMode
    localStorage.setItem('simplifiedMode', String(newVal))
    set({ simplifiedMode: newVal })
  },

  setTheme: (theme: Theme) => {
    localStorage.setItem('theme', theme)
    document.documentElement.classList.remove('light', 'dark')
    document.documentElement.classList.add(theme)
    set({ theme })
  },
}))

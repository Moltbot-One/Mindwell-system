import { useAccessibilityStore } from '@/stores/accessibilityStore'
import { Sun, Moon, Eye, Type, Keyboard, Brain } from 'lucide-react'

type FontSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl'

const fontSizes: { key: FontSize; label: string; size: string }[] = [
  { key: 'xs', label: '极小', size: '12px' },
  { key: 'sm', label: '小', size: '14px' },
  { key: 'base', label: '标准', size: '16px' },
  { key: 'lg', label: '大', size: '18px' },
  { key: 'xl', label: '极大', size: '20px' },
]

const shortcuts = [
  { keys: 'Alt + 1', desc: '跳转到首页' },
  { keys: 'Alt + 2', desc: '跳转到评估中心' },
  { keys: 'Alt + 3', desc: '跳转到行动能力' },
  { keys: 'Alt + H', desc: '打开紧急求助' },
  { keys: 'Alt + A', desc: '增加字体大小' },
  { keys: 'Alt + D', desc: '减小字体大小' },
  { keys: 'Alt + T', desc: '切换主题' },
  { keys: 'Esc', desc: '关闭弹窗' },
]

export default function Accessibility() {
  const { fontSize, highContrast, simplifiedMode, theme, setFontSize, toggleHighContrast, toggleSimplifiedMode, setTheme } = useAccessibilityStore()

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">无障碍设置</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">根据您的需求调整显示和操作方式</p>
      </div>

      <div className="card-base">
        <div className="flex items-center gap-2 mb-6">
          <Eye size={20} className="text-primary" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">视觉辅助</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
              <Type size={16} className="inline mr-1" />
              字体大小
            </label>
            <div className="flex items-center gap-2">
              {fontSizes.map((fs) => (
                <button
                  key={fs.key}
                  onClick={() => setFontSize(fs.key)}
                  className={`flex-1 py-3 rounded-xl text-center transition-default font-medium ${
                    fontSize === fs.key
                      ? 'bg-primary text-white'
                      : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                  style={{ fontSize: fs.size }}
                  aria-pressed={fontSize === fs.key}
                >
                  {fs.label}
                </button>
              ))}
            </div>
            <div className="mt-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <p className="text-gray-600 dark:text-gray-300" style={{ fontSize: fontSizes.find(f => f.key === fontSize)?.size }}>
                预览效果：这是一段示例文字，展示当前字体大小的显示效果。MindWell致力于为您提供舒适的使用体验。
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
            <div>
              <p className="font-medium text-gray-700 dark:text-gray-200">高对比度模式</p>
              <p className="text-xs text-gray-400 mt-0.5">增强文字与背景的对比度，提高可读性</p>
            </div>
            <button
              onClick={toggleHighContrast}
              className={`w-11 h-6 rounded-full transition-default relative ${
                highContrast ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
              }`}
              role="switch"
              aria-checked={highContrast}
              aria-label="高对比度模式"
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-default ${
                highContrast ? 'left-5.5' : 'left-0.5'
              }`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
            <div className="flex items-center gap-3">
              {theme === 'light' ? <Sun size={20} className="text-accent" /> : <Moon size={20} className="text-indigo-400" />}
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-200">主题切换</p>
                <p className="text-xs text-gray-400 mt-0.5">当前：{theme === 'light' ? '浅色模式' : '深色模式'}</p>
              </div>
            </div>
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="px-4 py-2 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 transition-default"
            >
              切换为{theme === 'light' ? '深色' : '浅色'}模式
            </button>
          </div>
        </div>
      </div>

      <div className="card-base">
        <div className="flex items-center gap-2 mb-6">
          <Keyboard size={20} className="text-primary" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">操作辅助</h2>
        </div>

        <div className="space-y-2">
          {shortcuts.map((sc, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <span className="text-sm text-gray-600 dark:text-gray-300">{sc.desc}</span>
              <kbd className="px-2 py-1 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded-lg text-xs font-mono text-gray-600 dark:text-gray-300">
                {sc.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>

      <div className="card-base">
        <div className="flex items-center gap-2 mb-6">
          <Brain size={20} className="text-primary" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">认知辅助</h2>
        </div>

        <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
          <div>
            <p className="font-medium text-gray-700 dark:text-gray-200">简化模式</p>
            <p className="text-xs text-gray-400 mt-0.5">简化界面元素，减少视觉干扰，便于集中注意力</p>
          </div>
          <button
            onClick={toggleSimplifiedMode}
            className={`w-11 h-6 rounded-full transition-default relative ${
              simplifiedMode ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
            }`}
            role="switch"
            aria-checked={simplifiedMode}
            aria-label="简化模式"
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-default ${
              simplifiedMode ? 'left-5.5' : 'left-0.5'
            }`} />
          </button>
        </div>
      </div>

      <div className="card-base">
        <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">实时预览</h2>
        <div className="p-6 rounded-xl bg-gray-50 dark:bg-gray-700/50 space-y-4" style={{ fontSize: fontSizes.find(f => f.key === fontSize)?.size }}>
          <div className="card-base">
            <h3 className="font-bold text-gray-800 dark:text-white">示例卡片标题</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2">这是简化模式关闭时的界面效果，展示了完整的视觉元素和交互细节。</p>
            <button className="mt-3 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-500 transition-default">
              示例按钮
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

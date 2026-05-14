interface RiskBadgeProps {
  level: string
  size?: 'sm' | 'md' | 'lg'
}

const levelConfig: Record<string, { bg: string; text: string; label: string }> = {
  '正常': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300', label: '正常' },
  '轻度抑郁': { bg: 'bg-accent-50 dark:bg-accent-900/30', text: 'text-accent-600 dark:text-accent-300', label: '轻度' },
  '轻度焦虑': { bg: 'bg-accent-50 dark:bg-accent-900/30', text: 'text-accent-600 dark:text-accent-300', label: '轻度' },
  '中度抑郁': { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-300', label: '中度' },
  '中度焦虑': { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-300', label: '中度' },
  '中重度抑郁': { bg: 'bg-danger-50 dark:bg-danger-900/30', text: 'text-danger dark:text-danger-300', label: '中重度' },
  '重度抑郁': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', label: '重度' },
  '重度焦虑': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', label: '重度' },
  '低压力': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300', label: '低' },
  '中等压力': { bg: 'bg-accent-50 dark:bg-accent-900/30', text: 'text-accent-600 dark:text-accent-300', label: '中等' },
  '高压力': { bg: 'bg-danger-50 dark:bg-danger-900/30', text: 'text-danger dark:text-danger-300', label: '高' },
  '睡眠质量好': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300', label: '良好' },
  '睡眠质量差': { bg: 'bg-accent-50 dark:bg-accent-900/30', text: 'text-accent-600 dark:text-accent-300', label: '较差' },
  '睡眠质量很差': { bg: 'bg-danger-50 dark:bg-danger-900/30', text: 'text-danger dark:text-danger-300', label: '差' },
  '睡眠质量极差': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', label: '极差' },
  '优秀': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300', label: '优秀' },
  '良好': { bg: 'bg-primary-50 dark:bg-primary-900/30', text: 'text-primary dark:text-primary-200', label: '良好' },
  '一般': { bg: 'bg-accent-50 dark:bg-accent-900/30', text: 'text-accent-600 dark:text-accent-300', label: '一般' },
  '较差': { bg: 'bg-danger-50 dark:bg-danger-900/30', text: 'text-danger dark:text-danger-300', label: '较差' },
  '需要帮助': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', label: '需帮助' },
  '需要改善': { bg: 'bg-danger-50 dark:bg-danger-900/30', text: 'text-danger dark:text-danger-300', label: '需改善' },
}

const sizeMap = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
}

export default function RiskBadge({ level, size = 'md' }: RiskBadgeProps) {
  const config = levelConfig[level] || { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-600 dark:text-gray-300', label: level }

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${config.bg} ${config.text} ${sizeMap[size]}`}
      role="status"
      aria-label={`风险等级: ${level}`}
    >
      {config.label}
    </span>
  )
}

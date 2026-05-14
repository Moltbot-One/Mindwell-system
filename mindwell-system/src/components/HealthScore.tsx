interface HealthScoreProps {
  score: number
  maxScore?: number
  size?: number
  label?: string
}

export default function HealthScore({ score, maxScore = 100, size = 120, label }: HealthScoreProps) {
  const percentage = Math.min(Math.max((score / maxScore) * 100, 0), 100)
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  const getColor = () => {
    if (percentage >= 80) return '#4F7C8A'
    if (percentage >= 60) return '#E8B87D'
    if (percentage >= 40) return '#D4654A'
    return '#DC2626'
  }

  return (
    <div className="flex flex-col items-center gap-2" role="img" aria-label={`健康评分: ${score}分`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-200 dark:text-gray-700"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span className="text-2xl font-bold" style={{ color: getColor() }}>{score}</span>
        <span className="text-xs text-gray-400">/{maxScore}</span>
      </div>
      {label && <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>}
    </div>
  )
}

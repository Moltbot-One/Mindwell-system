import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  subtext?: string
  color?: string
}

export default function StatCard({ icon: Icon, label, value, subtext, color = 'text-primary' }: StatCardProps) {
  return (
    <div className="card-base hover-lift" role="article" aria-label={`${label}: ${value}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  )
}

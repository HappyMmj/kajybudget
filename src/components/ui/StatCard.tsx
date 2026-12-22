import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  subtitle: string
  icon: LucideIcon
  variant?: 'default' | 'emerald' | 'blue' | 'red'
}

const variantStyles = {
  default: {
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
    valueText: 'text-gray-900 dark:text-white',
  },
  emerald: {
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
    valueText: 'text-emerald-600 dark:text-emerald-400',
  },
  blue: {
    iconBg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400',
    valueText: 'text-blue-600 dark:text-blue-400',
  },
  red: {
    iconBg: 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400',
    valueText: 'text-red-600 dark:text-red-400',
  },
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
}: StatCardProps) {
  const styles = variantStyles[variant]

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 border border-gray-100 dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500 dark:text-slate-400">
          {title}
        </span>
        <div className={`p-2 rounded-lg ${styles.iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className={`text-2xl font-bold mt-3 ${styles.valueText}`}>{value}</p>
      <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{subtitle}</p>
    </div>
  )
}

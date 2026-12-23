'use client'
// Graphique en barres comparatif (Revenus verts vs Dépenses rouges)


export interface MonthlyStatPoint {
  monthKey: string // Format YYYY-MM
  label: string    // Ex: "Déc 2026"
  shortLabel: string // Ex: "Déc"
  income: number
  expense: number
  netBalance: number
}

interface IncomeExpenseChartProps {
  data: MonthlyStatPoint[]
  currency: string
  periodSubtitle: string
}

export default function IncomeExpenseChart({
  data,
  currency,
  periodSubtitle,
}: IncomeExpenseChartProps) {
  const maxValue = Math.max(
    1,
    ...data.flatMap((d) => [d.income, d.expense])
  )

  const formatShort = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`
    if (val >= 1_000) return `${Math.round(val / 1_000)}k`
    return String(val)
  }

  const formatFull = (val: number) =>
    `${new Intl.NumberFormat('fr-FR').format(Math.round(val))} ${currency}`

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
      {/* En-tête + Légende */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-6">
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Revenus vs Dépenses
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            {periodSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-gray-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Revenus
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            Dépenses
          </span>
        </div>
      </div>

      {/* Zone graphique en barres */}
      <div className="relative h-64 flex items-end gap-2 sm:gap-4 pt-6 pb-2">
        {/* Lignes horizontales de repère */}
        <div className="absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none">
          {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
            <div
              key={ratio}
              className="flex items-center gap-2 w-full border-b border-dashed border-gray-100 dark:border-slate-800/80"
            >
              <span className="text-[10px] text-gray-400 dark:text-slate-500 w-10 text-right pr-1 -mt-3">
                {formatShort(maxValue * ratio)}
              </span>
            </div>
          ))}
        </div>

        {/* Colonnes par mois */}
        <div className="relative z-10 flex-1 h-full flex items-end justify-around pl-10 pb-6 gap-1 sm:gap-3">
          {data.map((point) => {
            const incomeHeight = Math.round((point.income / maxValue) * 100)
            const expenseHeight = Math.round((point.expense / maxValue) * 100)

            return (
              <div
                key={point.monthKey}
                className="group relative flex-1 h-full flex flex-col items-center justify-end"
              >
                {/* Infobulle au survol */}
                <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 z-20 whitespace-nowrap rounded-lg bg-gray-900 dark:bg-slate-800 px-2.5 py-1.5 text-[11px] text-white shadow-lg">
                  <p className="font-semibold mb-0.5">{point.label}</p>
                  <p className="text-emerald-400">+{formatFull(point.income)}</p>
                  <p className="text-red-400">-{formatFull(point.expense)}</p>
                </div>

                {/* Paire de barres (Revenu / Dépense) */}
                <div className="w-full h-full flex items-end justify-center gap-1 sm:gap-1.5">
                  <div
                    style={{ height: `${Math.max(incomeHeight, point.income > 0 ? 4 : 0)}%` }}
                    className="w-2.5 sm:w-4 rounded-t-md bg-emerald-500 hover:bg-emerald-400 transition-all duration-300"
                  />
                  <div
                    style={{ height: `${Math.max(expenseHeight, point.expense > 0 ? 4 : 0)}%` }}
                    className="w-2.5 sm:w-4 rounded-t-md bg-red-500 hover:bg-red-400 transition-all duration-300"
                  />
                </div>

                {/* Libellé du mois */}
                <span className="absolute -bottom-6 text-[11px] font-medium text-gray-500 dark:text-slate-400">
                  {point.shortLabel}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

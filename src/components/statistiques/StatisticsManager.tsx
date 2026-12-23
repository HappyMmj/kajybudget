'use client'

// Orchestrateur : Sélecteur de période, Export CSV, Graphiques & Top Catégories

import { useState, useMemo } from 'react'
import { getCategoryIcon } from '@/lib/category-icons'
import IncomeExpenseChart, { MonthlyStatPoint } from './IncomeExpenseChart'
import NetBalanceChart from './NetBalanceChart'
import { Calendar, Download } from 'lucide-react'

export interface StatTransaction {
  id: string
  amount: number
  type: 'expense' | 'income'
  description: string | null
  date: string
  category_id: string | null
  categories: {
    id: string
    name: string
    icon: string
  } | null
}

interface StatisticsManagerProps {
  transactions: StatTransaction[]
  currency: string
}

export default function StatisticsManager({
  transactions,
  currency,
}: StatisticsManagerProps) {
  const [monthsCount, setMonthsCount] = useState<number>(6)

  const formatAmount = (val: number) =>
    `${new Intl.NumberFormat('fr-FR').format(Math.round(val))} ${currency}`

  // Calcul des données mensuelles + évolution du solde net cumulé
  const { monthlyData, periodSubtitle, periodStartKey } = useMemo(() => {
    const now = new Date()
    const keys: string[] = []

    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      keys.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      )
    }

    const startKey = keys[0]

    // Solde cumulé avant le début de la période affichée
    let runningBalance = transactions
      .filter((t) => t.date.slice(0, 7) < startKey)
      .reduce(
        (acc, t) =>
          t.type === 'income' ? acc + Number(t.amount) : acc - Number(t.amount),
        0
      )

    const points: MonthlyStatPoint[] = keys.map((monthKey) => {
      const [y, m] = monthKey.split('-').map(Number)
      const dateObj = new Date(y, m - 1, 1)

      const shortRaw = new Intl.DateTimeFormat('fr-FR', {
        month: 'short',
      })
        .format(dateObj)
        .replace('.', '')
      const shortLabel = shortRaw.charAt(0).toUpperCase() + shortRaw.slice(1)

      const fullRaw = new Intl.DateTimeFormat('fr-FR', {
        month: 'long',
        year: 'numeric',
      }).format(dateObj)
      const label = fullRaw.charAt(0).toUpperCase() + fullRaw.slice(1)

      const monthTxs = transactions.filter((t) => t.date.startsWith(monthKey))
      const income = monthTxs
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0)
      const expense = monthTxs
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0)

      runningBalance += income - expense

      return {
        monthKey,
        label,
        shortLabel,
        income,
        expense,
        netBalance: runningBalance,
      }
    })

    const subtitle =
      points.length > 0
        ? `${points[0].shortLabel} - ${points[points.length - 1].label}`
        : ''

    return {
      monthlyData: points,
      periodSubtitle: subtitle,
      periodStartKey: startKey,
    }
  }, [transactions, monthsCount])

  // Top Catégories de Dépenses sur la période sélectionnée
  const { topCategories, totalPeriodExpenses } = useMemo(() => {
    const periodExpenses = transactions.filter(
      (t) => t.type === 'expense' && t.date.slice(0, 7) >= periodStartKey
    )

    const total = periodExpenses.reduce((sum, t) => sum + Number(t.amount), 0)

    const grouped = new Map<
      string,
      { id: string; name: string; icon: string; total: number }
    >()

    periodExpenses.forEach((tx) => {
      const catId = tx.category_id || 'uncategorized'
      const catName = tx.categories?.name || 'Sans catégorie'
      const catIcon = tx.categories?.icon || 'tag'

      const existing = grouped.get(catId)
      if (existing) {
        existing.total += Number(tx.amount)
      } else {
        grouped.set(catId, {
          id: catId,
          name: catName,
          icon: catIcon,
          total: Number(tx.amount),
        })
      }
    })

    const sorted = Array.from(grouped.values())
      .sort((a, b) => b.total - a.total)
      .map((item) => ({
        ...item,
        percent: total > 0 ? Math.round((item.total / total) * 100) : 0,
      }))

    return { topCategories: sorted, totalPeriodExpenses: total }
  }, [transactions, periodStartKey])

  // Export CSV des transactions de la période
  const handleExportCSV = () => {
    const periodTxs = transactions.filter(
      (t) => t.date.slice(0, 7) >= periodStartKey
    )

    const headers = ['Date', 'Type', 'Catégorie', 'Description', `Montant (${currency})`]
    const rows = periodTxs.map((t) => [
      t.date,
      t.type === 'income' ? 'Revenu' : 'Dépense',
      `"${(t.categories?.name || 'Sans catégorie').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.type === 'income' ? t.amount : -t.amount,
    ])

    const csvContent =
      '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `kajybudge_rapport_${monthsCount}mois.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* En-tête : Titre + Sélecteur de période + Export CSV */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Statistiques Financières
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Analysez vos flux de trésorerie et votre progression
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sélecteur d'horizon : 3 / 6 / 12 mois */}
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <select
              value={monthsCount}
              onChange={(e) => setMonthsCount(Number(e.target.value))}
              aria-label="Période d'analyse"
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-8 py-2 text-sm font-medium text-gray-700 dark:text-slate-200 focus:border-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value={3}>3 derniers mois</option>
              <option value={6}>6 derniers mois</option>
              <option value={12}>12 derniers mois</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
          >
            <Download className="h-4 w-4" />
            Exporter rapport (CSV)
          </button>
        </div>
      </div>

      {/* Grille 2 colonnes : Revenus vs Dépenses | Évolution Solde Net */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <IncomeExpenseChart
          data={monthlyData}
          currency={currency}
          periodSubtitle={periodSubtitle}
        />
        <NetBalanceChart
          data={monthlyData}
          currency={currency}
          periodSubtitle={periodSubtitle}
        />
      </div>

      {/* Top Catégories de Dépenses */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Top Catégories de Dépenses
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              Répartition sur les {monthsCount} derniers mois ({periodSubtitle})
            </p>
          </div>
          <span className="text-sm font-semibold text-gray-700 dark:text-slate-300">
            Total : {formatAmount(totalPeriodExpenses)}
          </span>
        </div>

        {topCategories.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500 dark:text-slate-400">
            Aucune dépense enregistrée sur cette période.
          </p>
        ) : (
          <div className="space-y-4">
            {topCategories.map((cat) => {
              const iconConfig = getCategoryIcon(cat.icon)
              const Icon = iconConfig.icon

              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconConfig.bgClass} ${iconConfig.textClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {cat.name}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatAmount(cat.total)}
                      </span>
                      <span className="ml-2 text-xs text-gray-500 dark:text-slate-400">
                        ({cat.percent}%)
                      </span>
                    </div>
                  </div>
                                    {/* Barre de progression de la catégorie */}
                  <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}



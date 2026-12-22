'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getCategoryIcon } from '@/lib/category-icons'
import BudgetModal, {
  BudgetItem,
  ExpenseCategoryOption,
} from './BudgetModal'
import { Plus, Search, Calendar, Pencil, Trash2 } from 'lucide-react'

export interface ExpenseTx {
  category_id: string | null
  amount: number
  date: string
}

interface BudgetsManagerProps {
  initialBudgets: BudgetItem[]
  expenseTransactions: ExpenseTx[]
  expenseCategories: ExpenseCategoryOption[]
  currency: string
}

export default function BudgetsManager({
  initialBudgets,
  expenseTransactions,
  expenseCategories,
  currency,
}: BudgetsManagerProps) {
  const router = useRouter()
  const supabase = createClient()

  const [selectedMonth, setSelectedMonth] = useState(() =>
    new Date().toISOString().slice(0, 7)
  )
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [budgetToEdit, setBudgetToEdit] = useState<BudgetItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const formatAmount = (amount: number) =>
    `${new Intl.NumberFormat('fr-FR').format(Math.round(amount))} ${currency}`

    const [selectedYear, selectedMonthNum] = selectedMonth.split('-').map(Number)

  const monthsList = [
    { value: 1, label: 'Janvier' },
    { value: 2, label: 'Février' },
    { value: 3, label: 'Mars' },
    { value: 4, label: 'Avril' },
    { value: 5, label: 'Mai' },
    { value: 6, label: 'Juin' },
    { value: 7, label: 'Juillet' },
    { value: 8, label: 'Août' },
    { value: 9, label: 'Septembre' },
    { value: 10, label: 'Octobre' },
    { value: 11, label: 'Novembre' },
    { value: 12, label: 'Décembre' },
  ]

  // Plage dynamique : de 2024 jusqu'à 5 ans dans le futur (ex: 2024 -> 2031)
  const currentYear = new Date().getFullYear()
  const yearsList = Array.from(
    { length: currentYear + 5 - 2024 + 1 },
    (_, idx) => 2024 + idx
  )

  // Liste déroulante des 12 derniers mois + mois existants
  const monthOptions = useMemo(() => {
    const set = new Set<string>()
    const now = new Date()
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      set.add(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      )
    }
    initialBudgets.forEach((b) => set.add(b.month))

    return Array.from(set)
      .sort((a, b) => b.localeCompare(a))
      .map((value) => {
        const [y, m] = value.split('-')
        const label = new Intl.DateTimeFormat('fr-FR', {
          month: 'long',
          year: 'numeric',
        }).format(new Date(Number(y), Number(m) - 1, 1))
        return {
          value,
          label: label.charAt(0).toUpperCase() + label.slice(1),
        }
      })
  }, [initialBudgets])

  // Budgets du mois sélectionné + calcul de la consommation réelle par catégorie
  const monthBudgetsWithStats = useMemo(() => {
    const monthBudgets = initialBudgets.filter((b) => b.month === selectedMonth)
    const monthExpenses = expenseTransactions.filter((t) =>
      t.date.startsWith(selectedMonth)
    )

    return monthBudgets.map((budget) => {
      const spent = monthExpenses
        .filter((t) => t.category_id === budget.category_id)
        .reduce((sum, t) => sum + Number(t.amount), 0)

      const limit = Number(budget.limit_amount)
      const percentage = limit > 0 ? Math.round((spent / limit) * 100) : spent > 0 ? 100 : 0
      const remaining = limit - spent

      return {
        ...budget,
        spent,
        limit,
        percentage,
        remaining,
      }
    })
  }, [initialBudgets, expenseTransactions, selectedMonth])

  // Calcul des 3 KPIs globaux du mois
  const summary = useMemo(() => {
    const totalAllocated = monthBudgetsWithStats.reduce(
      (sum, b) => sum + b.limit,
      0
    )
    const totalSpent = monthBudgetsWithStats.reduce(
      (sum, b) => sum + b.spent,
      0
    )
    const totalRemaining = totalAllocated - totalSpent
    const globalPercent =
      totalAllocated > 0
        ? Math.min(100, Math.round((totalSpent / totalAllocated) * 1000) / 10)
        : 0
    const alertCount = monthBudgetsWithStats.filter(
      (b) => b.percentage >= 75
    ).length

    return {
      totalAllocated,
      totalSpent,
      totalRemaining,
      globalPercent,
      activeCount: monthBudgetsWithStats.length,
      alertCount,
    }
  }, [monthBudgetsWithStats])

  const filteredBudgets = monthBudgetsWithStats.filter((b) =>
    (b.categories?.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const existingCategoryIds = monthBudgetsWithStats.map((b) => b.category_id)

  const handleDelete = async (budget: BudgetItem) => {
    if (
      !window.confirm(
        `Supprimer le budget pour "${budget.categories?.name || 'cette catégorie'}" ?`
      )
    )
      return

    setDeletingId(budget.id)
    await supabase.from('budgets').delete().eq('id', budget.id)
    setDeletingId(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* En-tête : Titre + Sélecteur mois + Bouton + Recherche */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Budgets Mensuels
            </h1>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              Définissez et suivez vos limites de dépenses par catégorie
            </p>
          </div>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          <div className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5">
            <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
            <select
              value={selectedMonthNum}
              onChange={(e) =>
                setSelectedMonth(
                  `${selectedYear}-${String(e.target.value).padStart(2, '0')}`
                )
              }
              aria-label="Mois"
              className="bg-transparent text-sm font-medium text-gray-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              {monthsList.map((m) => (
                <option
                  key={m.value}
                  value={m.value}
                  className="bg-white dark:bg-slate-900"
                >
                  {m.label}
                </option>
              ))}
            </select>

            <span className="text-gray-300 dark:text-slate-700">|</span>

            <select
              value={selectedYear}
              onChange={(e) =>
                setSelectedMonth(
                  `${e.target.value}-${String(selectedMonthNum).padStart(2, '0')}`
                )
              }
              aria-label="Année"
              className="bg-transparent text-sm font-medium text-gray-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              {yearsList.map((y) => (
                <option
                  key={y}
                  value={y}
                  className="bg-white dark:bg-slate-900"
                >
                  {y}
                </option>
              ))}
            </select>
          </div>


          <div className="relative flex-1 sm:w-56">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrer une catégorie..."
              className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setBudgetToEdit(null)
              setModalOpen(true)
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            Définir un budget
          </button>
        </div>

        
      </div>

      {/* 3 Cartes KPIs supérieures */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* KPI 1 : Budget Total Alloué */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 border border-gray-100 dark:border-slate-800 shadow-sm">
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
            Budget Total Alloué
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {formatAmount(summary.totalAllocated)}
          </p>
          <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-slate-800 mt-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${summary.globalPercent}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">
            Utilisé : {formatAmount(summary.totalSpent)} ({summary.globalPercent}%)
          </p>
        </div>

        {/* KPI 2 : Reste à dépenser */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 border border-gray-100 dark:border-slate-800 shadow-sm">
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
            Reste à dépenser
          </p>
          <p
            className={`text-2xl font-bold mt-2 ${
              summary.totalRemaining >= 0
                ? 'text-gray-900 dark:text-white'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatAmount(summary.totalRemaining)}
          </p>
          <div className="mt-3">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                summary.totalRemaining < 0
                  ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400'
                  : summary.globalPercent >= 75
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {summary.totalRemaining < 0
                ? 'Budget dépassé'
                : summary.globalPercent >= 75
                ? 'Vigilance requise'
                : 'En bonne voie'}
            </span>
          </div>
        </div>

        {/* KPI 3 : Catégories suivies */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 border border-gray-100 dark:border-slate-800 shadow-sm">
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
            Catégories suivies
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {summary.activeCount}{' '}
            {summary.activeCount > 1 ? 'budgets actifs' : 'budget actif'}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
            {summary.alertCount > 0
              ? `${summary.alertCount} alerte${summary.alertCount > 1 ? 's' : ''} (≥ 75%)`
              : 'Aucune alerte de dépassement'}
          </p>
        </div>
      </div>



      {/* Grille des budgets par catégorie */}
      {filteredBudgets.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-10 text-center shadow-sm">
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Aucun budget défini pour cette période.
          </p>
          <button
            type="button"
            onClick={() => {
              setBudgetToEdit(null)
              setModalOpen(true)
            }}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
          >
            <Plus className="h-4 w-4" />
            Définir mon premier budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBudgets.map((budget) => {
            const iconConfig = getCategoryIcon(budget.categories?.icon || 'tag'
            )
            const Icon = iconConfig.icon
            const isOver = budget.percentage >= 100
            const isWarning = budget.percentage >= 75 && budget.percentage < 100

            const barColor = isOver
              ? 'bg-red-600'
              : isWarning
              ? 'bg-amber-500'
              : 'bg-emerald-600'

            const badgeStyle = isOver
              ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400'
              : isWarning
              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
              : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'

            return (
              <div
                key={budget.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  {/* En-tête carte : Icône + Nom + Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconConfig.bgClass} ${iconConfig.textClass}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          {budget.categories?.name}
                        </h3>
                        <span
                          className={`inline-block mt-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${badgeStyle}`}
                        >
                          {isOver
                            ? 'Dépassé'
                            : isWarning
                            ? 'Attention (≥ 75%)'
                            : 'Maîtrisé'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setBudgetToEdit(budget)
                          setModalOpen(true)
                        }}
                        title="Modifier le plafond"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === budget.id}
                        onClick={() => handleDelete(budget)}
                        title="Supprimer le budget"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Montants : Dépensé / Plafond */}
                  <div className="mt-4 flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {formatAmount(budget.spent)}
                    </span>
                    <span className="text-gray-500 dark:text-slate-400">
                      / {formatAmount(budget.limit)}
                    </span>
                  </div>

                  {/* Barre de progression */}
                  <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-slate-800 mt-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${Math.min(100, budget.percentage)}%` }}
                    />
                  </div>
                </div>

                {/* Pied de carte : Reste ou Dépassement + Pourcentage */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-800 text-xs">
                  <span
                    className={
                      budget.remaining < 0
                        ? 'font-medium text-red-600 dark:text-red-400'
                        : 'text-gray-500 dark:text-slate-400'
                    }
                  >
                    {budget.remaining < 0
                      ? `Dépassement de ${formatAmount(Math.abs(budget.remaining))}`
                      : `Reste ${formatAmount(budget.remaining)}`}
                  </span>
                  <span className="font-bold text-gray-700 dark:text-slate-300">
                    {budget.percentage}%
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modale Création / Édition */}
      <BudgetModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => router.refresh()}
        expenseCategories={expenseCategories}
        existingCategoryIds={existingCategoryIds}
        selectedMonth={selectedMonth}
        currency={currency}
        budgetToEdit={budgetToEdit}
      />
    </div>
  )
}

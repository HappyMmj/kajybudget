'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Loader2, AlertCircle } from 'lucide-react'

export interface ExpenseCategoryOption {
  id: string
  name: string
  icon: string
}

export interface BudgetItem {
  id: string
  category_id: string
  limit_amount: number
  month: string
  categories: {
    id: string
    name: string
    icon: string
  } | null
}

interface BudgetModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  expenseCategories: ExpenseCategoryOption[]
  existingCategoryIds: string[]
  selectedMonth: string
  currency: string
  budgetToEdit?: BudgetItem | null
}

export default function BudgetModal({
  isOpen,
  onClose,
  onSuccess,
  expenseCategories,
  existingCategoryIds,
  selectedMonth,
  currency,
  budgetToEdit,
}: BudgetModalProps) {
  const supabase = createClient()

  const [categoryId, setCategoryId] = useState('')
  const [limitAmount, setLimitAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Règle 10 : En création, ne proposer que les catégories 'expense' pas encore budgétées ce mois-ci
  const availableCategories = budgetToEdit
    ? expenseCategories
    : expenseCategories.filter((c) => !existingCategoryIds.includes(c.id))

  useEffect(() => {
    if (!isOpen) return

    if (budgetToEdit) {
      setCategoryId(budgetToEdit.category_id)
      setLimitAmount(String(budgetToEdit.limit_amount))
    } else {
      const firstAvailable = expenseCategories.find(
        (c) => !existingCategoryIds.includes(c.id)
      )
      setCategoryId(firstAvailable?.id || '')
      setLimitAmount('')
    }
    setError(null)
  }, [isOpen, budgetToEdit, expenseCategories, existingCategoryIds])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const numericLimit = parseFloat(limitAmount)

    // Règle 11 : Plafond >= 0
    if (isNaN(numericLimit) || numericLimit < 0) {
      setError('Le plafond budgétaire doit être supérieur ou égal à 0.')
      return
    }

    if (!categoryId) {
      setError('Veuillez sélectionner une catégorie de dépense.')
      return
    }

    setLoading(true)
    setError(null)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError('Session expirée. Veuillez vous reconnecter.')
      setLoading(false)
      return
    }

    if (budgetToEdit) {
      const { error: updateError } = await supabase
        .from('budgets')
        .update({ limit_amount: numericLimit })
        .eq('id', budgetToEdit.id)

      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }
    } else {
      const { error: insertError } = await supabase.from('budgets').insert({
        user_id: user.id,
        category_id: categoryId,
        limit_amount: numericLimit,
        month: selectedMonth,
      })

      if (insertError) {
        setError(
          insertError.code === '23505'
            ? 'Un budget existe déjà pour cette catégorie sur ce mois.'
            : insertError.message
        )
        setLoading(false)
        return
      }
    }

    setLoading(false)
    onSuccess()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {budgetToEdit ? 'Modifier le plafond' : 'Définir un budget'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/50 p-3 text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Période ciblée
            </label>
            <input
              type="text"
              disabled
              value={selectedMonth}
              className="w-full rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 py-2 text-sm text-gray-500 dark:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Catégorie de dépense
            </label>
            <select
              disabled={!!budgetToEdit || availableCategories.length === 0}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-60"
            >
              {availableCategories.length === 0 ? (
                <option value="">
                  Toutes vos catégories de dépenses ont déjà un budget
                </option>
              ) : (
                availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Plafond mensuel ({currency})
            </label>
            <input
              type="number"
              step="any"
              min="0"
              required
              value={limitAmount}
              onChange={(e) => setLimitAmount(e.target.value)}
              placeholder="300 000"
              className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm font-semibold text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || (!budgetToEdit && availableCategories.length === 0)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {budgetToEdit ? 'Mettre à jour' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

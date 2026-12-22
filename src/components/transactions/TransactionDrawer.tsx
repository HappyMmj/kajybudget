'use client'

// KPIs, Filtres, Tableau paginé, Suppression & Ouverture Drawer


import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Loader2, AlertCircle, MinusCircle, PlusCircle } from 'lucide-react'

export interface CategoryOption {
  id: string
  name: string
  type: 'expense' | 'income'
  icon: string
}

export interface TransactionItem {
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

interface TransactionDrawerProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  categories: CategoryOption[]
  currency: string
  transactionToEdit?: TransactionItem | null
}

export default function TransactionDrawer({
  isOpen,
  onClose,
  onSuccess,
  categories,
  currency,
  transactionToEdit,
}: TransactionDrawerProps) {
  const supabase = createClient()

  const [type, setType] = useState<'expense' | 'income'>('expense')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Règle 8 : Filtrer uniquement les catégories correspondant au type sélectionné
  const availableCategories = categories.filter((c) => c.type === type)

  useEffect(() => {
    if (!isOpen) return

    if (transactionToEdit) {
      setType(transactionToEdit.type)
      setAmount(String(transactionToEdit.amount))
      setCategoryId(transactionToEdit.category_id || '')
      setDate(transactionToEdit.date)
      setDescription(transactionToEdit.description || '')
    } else {
      const defaultType = 'expense'
      setType(defaultType)
      setAmount('')
      const firstCat = categories.find((c) => c.type === defaultType)
      setCategoryId(firstCat?.id || '')
      setDate(new Date().toISOString().slice(0, 10))
      setDescription('')
    }
    setError(null)
  }, [isOpen, transactionToEdit, categories])

  // Met à jour la catégorie sélectionnée quand on bascule Dépense <-> Revenu
  const handleTypeChange = (newType: 'expense' | 'income') => {
    setType(newType)
    const matching = categories.filter((c) => c.type === newType)
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id || '')
    }
  }

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const numericAmount = parseFloat(amount)

    // Règle 7 : Montant strictement positif
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Le montant doit être strictement supérieur à 0.')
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

    const payload = {
      type,
      amount: numericAmount,
      category_id: categoryId || null,
      date,
      description: description.trim() || null,
    }

    if (transactionToEdit) {
      const { error: updateError } = await supabase
        .from('transactions')
        .update(payload)
        .eq('id', transactionToEdit.id)

      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }
    } else {
      const { error: insertError } = await supabase.from('transactions').insert({
        ...payload,
        user_id: user.id,
      })

      if (insertError) {
        setError(insertError.message)
        setLoading(false)
        return
      }
    }

    setLoading(false)
    onSuccess()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-gray-100 dark:border-slate-800 flex flex-col justify-between p-6 max-h-[90vh] overflow-y-auto">
        <div>
          {/* En-tête du Drawer */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-slate-800">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {transactionToEdit
                ? 'Modifier la transaction'
                : 'Ajouter une transaction'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form id="tx-form" onSubmit={handleSubmit} className="space-y-5 mt-5">
            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/50 p-3 text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Type : Dépense / Revenu */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                Type
              </label>
              <div className="grid grid-cols-2 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleTypeChange('expense')}
                  className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition ${
                    type === 'expense'
                      ? 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 font-semibold'
                      : 'bg-white dark:bg-slate-900 text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <MinusCircle className="h-4 w-4" />
                  Dépense
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('income')}
                  className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium border-l border-gray-200 dark:border-slate-700 transition ${
                    type === 'income'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'bg-white dark:bg-slate-900 text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <PlusCircle className="h-4 w-4" />
                  Revenu
                </button>
              </div>
            </div>

            {/* Montant */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Montant ({currency})
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="45 000"
                className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm font-semibold text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Catégorie filtrée selon le type (Règle 8) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Catégorie
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">-- Sans catégorie --</option>
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Courses Supermarché, Salaire..."
                className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </form>
        </div>
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-slate-800 mt-6">
          <button
            type="submit"
            form="tx-form"
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Enregistrer la transaction
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}



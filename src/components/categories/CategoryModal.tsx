'use client'
//Modale Création & Modification (Nom, Type, Choix d'icône/couleur)

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CATEGORY_ICONS } from '@/lib/category-icons'
import { X, Loader2, AlertCircle } from 'lucide-react'

export interface CategoryItem {
  id: string
  name: string
  type: 'expense' | 'income'
  icon: string
  transactionCount: number
  budgetCount: number
}

interface CategoryModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  defaultType: 'expense' | 'income'
  categoryToEdit?: CategoryItem | null
}

export default function CategoryModal({
  isOpen,
  onClose,
  onSuccess,
  defaultType,
  categoryToEdit,
}: CategoryModalProps) {
  const supabase = createClient()

  const [name, setName] = useState('')
  const [type, setType] = useState<'expense' | 'income'>(defaultType)
  const [icon, setIcon] = useState('tag')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name)
      setType(categoryToEdit.type)
      setIcon(categoryToEdit.icon)
    } else {
      setName('')
      setType(defaultType)
      setIcon(defaultType === 'expense' ? 'utensils' : 'wallet')
    }
    setError(null)
  }, [categoryToEdit, defaultType, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return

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

    if (categoryToEdit) {
      const { error: updateError } = await supabase
        .from('categories')
        .update({ name: trimmedName, type, icon })
        .eq('id', categoryToEdit.id)

      if (updateError) {
        setError(
          updateError.code === '23505'
            ? 'Une catégorie avec ce nom existe déjà pour ce type.'
            : updateError.message
        )
        setLoading(false)
        return
      }
    } else {
      const { error: insertError } = await supabase.from('categories').insert({
        user_id: user.id,
        name: trimmedName,
        type,
        icon,
      })

      if (insertError) {
        setError(
          insertError.code === '23505'
            ? 'Une catégorie avec ce nom existe déjà pour ce type.'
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
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {categoryToEdit ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/50 p-3 text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* Correction repérable : bloquer le changement de type si des données sont liées. */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Type
            </label>
            <div className="grid grid-cols-2 rounded-lg bg-gray-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                disabled={!!categoryToEdit && (categoryToEdit.transactionCount > 0 || categoryToEdit.budgetCount > 0)}
                onClick={() => setType('expense')}
                className={`rounded-md py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  type === 'expense'
                    ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm'
                    : 'text-gray-500 dark:text-slate-400'
                }`}
              >
                Dépense
              </button>
              <button
                type="button"
                disabled={!!categoryToEdit && (categoryToEdit.transactionCount > 0 || categoryToEdit.budgetCount > 0)}
                onClick={() => setType('income')}
                className={`rounded-md py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  type === 'income'
                    ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-gray-500 dark:text-slate-400'
                }`}
              >
                Revenu
              </button>
            </div>
            {!!categoryToEdit && (categoryToEdit.transactionCount > 0 || categoryToEdit.budgetCount > 0) && (
              <p className="mt-1.5 text-xs text-gray-500 dark:text-slate-400">
                Le type ne peut pas être changé tant que des transactions ou budgets utilisent cette catégorie.
              </p>
            )}
          </div>

          {/* Nom */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Nom de la catégorie
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Alimentation, Freelance..."
              className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Sélecteur d'icône & couleur */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Icône et couleur
            </label>
            <div className="grid grid-cols-6 gap-2">
              {CATEGORY_ICONS.map((item) => {
                const Icon = item.icon
                const selected = icon === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIcon(item.id)}
                    title={item.label}
                    className={`flex h-10 w-full items-center justify-center rounded-xl transition ${
                      item.bgClass
                    } ${item.textClass} ${
                      selected
                        ? 'ring-2 ring-emerald-600 dark:ring-emerald-400 scale-105'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                )
              })}
            </div>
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
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {categoryToEdit ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

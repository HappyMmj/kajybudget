'use client'
//Recherche en direct, 2 panneaux (Dépenses/Revenus), cartes & suppression



import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import CategoryModal, { CategoryItem } from './CategoryModal'
import CategorySection from './CategorySection'
import { Search, Plus } from 'lucide-react'

interface CategoriesManagerProps {
  initialCategories: CategoryItem[]
  loadError?: string | null
}

export default function CategoriesManager({
  initialCategories,
  loadError = null,
}: CategoriesManagerProps) {
  const router = useRouter()
  const supabase = createClient()

  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [defaultType, setDefaultType] = useState<'expense' | 'income'>('expense')
  const [categoryToEdit, setCategoryToEdit] = useState<CategoryItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const filtered = initialCategories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  )

  const expenses = filtered.filter((c) => c.type === 'expense')
  const incomes = filtered.filter((c) => c.type === 'income')

  const openCreateModal = (type: 'expense' | 'income') => {
    setCategoryToEdit(null)
    setDefaultType(type)
    setModalOpen(true)
  }

  const openEditModal = (category: CategoryItem) => {
    setCategoryToEdit(category)
    setDefaultType(category.type)
    setModalOpen(true)
  }

  // Correction repérable : avertir de la suppression en cascade des budgets.
  const handleDelete = async (category: CategoryItem) => {
    const confirmMsg =
      category.transactionCount > 0
        ? `Supprimer "${category.name}" ? Les ${category.transactionCount} transaction(s) liée(s) seront conservées sans catégorie.${category.budgetCount > 0 ? ` Les ${category.budgetCount} budget(s) lié(s) seront supprimés.` : ''}`
        : `Supprimer la catégorie "${category.name}" ?${category.budgetCount > 0 ? ` Les ${category.budgetCount} budget(s) lié(s) seront supprimés.` : ''}`

    if (!window.confirm(confirmMsg)) return

    setDeletingId(category.id)
    setDeleteError(null)
    const { error } = await supabase.from('categories').delete().eq('id', category.id)
    setDeletingId(null)
    if (error) {
      setDeleteError(`Suppression impossible : ${error.message}`)
      return
    }
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Correction repérable : afficher séparément les erreurs de lecture et de suppression. */}
      {(loadError || deleteError) && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {loadError ? `Chargement des catégories impossible : ${loadError}` : deleteError}
        </div>
      )}
      {/* Barre d'en-tête avec Recherche & Bouton principal */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Gestion des Catégories
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Organisez vos dépenses et revenus par catégories personnalisées
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher..."
              className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={() => openCreateModal('expense')}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            Nouvelle catégorie
          </button>
        </div>
      </div>

      {/* Correction repérable : chaque panneau est rendu par CategorySection. */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <CategorySection
          title="Dépenses"
          items={expenses}
          deletingId={deletingId}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
        <CategorySection
          title="Revenus"
          items={incomes}
          deletingId={deletingId}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
      </div>

      {/* Modale Création / Édition */}
      <CategoryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => router.refresh()}
        defaultType={defaultType}
        categoryToEdit={categoryToEdit}
      />
    </div>
  )
}

import { getCategoryIcon } from '@/lib/category-icons'
import { Pencil, Trash2 } from 'lucide-react'
import type { CategoryItem } from './CategoryModal'

interface CategorySectionProps {
  title: string
  items: CategoryItem[]
  deletingId: string | null
  onEdit: (category: CategoryItem) => void
  onDelete: (category: CategoryItem) => void
}

// Correction repérable : composant dédié à l'affichage d'un panneau de catégories.
export default function CategorySection({
  title,
  items,
  deletingId,
  onEdit,
  onDelete,
}: CategorySectionProps) {
  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
          <span className="rounded-full bg-gray-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-gray-600 dark:text-slate-300">
            {items.length} {items.length > 1 ? 'catégories' : 'catégorie'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((category) => {
            const iconConfig = getCategoryIcon(category.icon)
            const Icon = iconConfig.icon

            return (
              <div
                key={category.id}
                className="group flex items-center justify-between rounded-xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-950/50 p-3.5 hover:border-emerald-300 dark:hover:border-emerald-800 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconConfig.bgClass} ${iconConfig.textClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {category.name}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                      {category.transactionCount}{' '}
                      {category.transactionCount > 1 ? 'transactions' : 'transaction'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button
                    type="button"
                    onClick={() => onEdit(category)}
                    title="Modifier"
                    aria-label={`Modifier ${category.name}`}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === category.id}
                    onClick={() => onDelete(category)}
                    title="Supprimer"
                    aria-label={`Supprimer ${category.name}`}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

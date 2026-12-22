'use client'
// Panneau latéral droit (Ajout & Édition + Règles 7 & 8)



import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getCategoryIcon } from '@/lib/category-icons'
import StatCard from '@/components/ui/StatCard'
import TransactionDrawer, {
  CategoryOption,
  TransactionItem,
} from './TransactionDrawer'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Wallet,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface TransactionsManagerProps {
  initialTransactions: TransactionItem[]
  categories: CategoryOption[]
  currency: string
}

const ITEMS_PER_PAGE = 8

export default function TransactionsManager({
  initialTransactions,
  categories,
  currency,
}: TransactionsManagerProps) {
  const router = useRouter()
  const supabase = createClient()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState(() =>
    new Date().toISOString().slice(0, 7)
  )
  const [currentPage, setCurrentPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [txToEdit, setTxToEdit] = useState<TransactionItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const formatAmount = (amount: number) =>
    `${new Intl.NumberFormat('fr-FR').format(amount)} ${currency}`

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00')
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date)
  }

  const { totalBalance, periodIncome, periodExpense } = useMemo(() => {
    const allIncome = initialTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0)
    const allExpense = initialTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0)

    const periodTxs = selectedMonth
      ? initialTransactions.filter((t) => t.date.startsWith(selectedMonth))
      : initialTransactions

    const pIncome = periodTxs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0)
    const pExpense = periodTxs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0)

    return {
      totalBalance: allIncome - allExpense,
      periodIncome: pIncome,
      periodExpense: pExpense,
    }
  }, [initialTransactions, selectedMonth])

  const filteredTransactions = useMemo(() => {
    return initialTransactions.filter((tx) => {
      const matchesMonth = selectedMonth
        ? tx.date.startsWith(selectedMonth)
        : true
      const matchesCategory =
        selectedCategory === 'all' ? true : tx.category_id === selectedCategory
      const matchesSearch = search.trim()
        ? (tx.description || '').toLowerCase().includes(search.toLowerCase()) ||
          (tx.categories?.name || '').toLowerCase().includes(search.toLowerCase())
        : true

      return matchesMonth && matchesCategory && matchesSearch
    })
  }, [initialTransactions, selectedMonth, selectedCategory, search])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)
  )
  const safePage = Math.min(currentPage, totalPages)
  const paginatedTransactions = filteredTransactions.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  )

  const openCreate = () => {
    setTxToEdit(null)
    setDrawerOpen(true)
  }

  const openEdit = (tx: TransactionItem) => {
    setTxToEdit(tx)
    setDrawerOpen(true)
  }

  const handleDelete = async (tx: TransactionItem) => {
    if (
      !window.confirm(
        `Supprimer la transaction "${tx.description || tx.categories?.name || 'Sans libellé'}" ?`
      )
    )
      return

    setDeletingId(tx.id)
    await supabase.from('transactions').delete().eq('id', tx.id)
    setDeletingId(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Transactions
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Gérez et suivez vos dépenses et revenus
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Solde Total"
          value={formatAmount(totalBalance)}
          subtitle="Cumul global"
          icon={Wallet}
          variant={totalBalance >= 0 ? 'default' : 'red'}
        />
        <StatCard
          title={`Revenus (${selectedMonth || 'Total'})`}
          value={`+${formatAmount(periodIncome)}`}
          subtitle="Entrées sur la période"
          icon={TrendingUp}
          variant="emerald"
        />
        <StatCard
          title={`Dépenses (${selectedMonth || 'Total'})`}
          value={`-${formatAmount(periodExpense)}`}
          subtitle="Sorties sur la période"
          icon={TrendingDown}
          variant="red"
        />
      </div>

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Rechercher une transaction..."
            className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setCurrentPage(1)
            }}
            className="rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-700 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <input
              type="month"
              value={selectedMonth}
              placeholder='anner-mois'
              onChange={(e) => {
                setSelectedMonth(e.target.value)
                setCurrentPage(1)
              }}
              className="rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-700 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
            />
            {selectedMonth && (
              <button
                type="button"
                onClick={() => setSelectedMonth('')}
                className="text-xs text-gray-500 hover:text-emerald-600 dark:text-slate-400 px-1.5"
                title="Afficher tous les mois"
              >
                Tout
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
          >
            <Plus className="h-4 w-4" />
            Ajouter
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-950/50 text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">
                <th className="py-3.5 px-6">Date</th>
                <th className="py-3.5 px-6">Description</th>
                <th className="py-3.5 px-6">Catégorie</th>
                <th className="py-3.5 px-6">Type</th>
                <th className="py-3.5 px-6 text-right">Montant</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
              {paginatedTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-gray-500 dark:text-slate-400"
                  >
                    Aucune transaction trouvée pour ces critères.
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((tx) => {
                  const iconConfig = getCategoryIcon(
                    tx.categories?.icon || 'tag'
                  )
                  const Icon = iconConfig.icon

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="py-3.5 px-6 whitespace-nowrap text-gray-500 dark:text-slate-400">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-gray-900 dark:text-white">
                        {tx.description || tx.categories?.name || 'Sans libellé'}
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        {tx.categories ? (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${iconConfig.bgClass} ${iconConfig.textClass}`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            {tx.categories.name}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-gray-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-gray-500 dark:text-slate-400">
                            Sans catégorie
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            tx.type === 'income'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                              : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400'
                          }`}
                        >
                          {tx.type === 'income' ? 'Revenu' : 'Dépense'}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-6 whitespace-nowrap text-right font-semibold ${
                          tx.type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatAmount(Number(tx.amount))}
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(tx)}
                            title="Modifier"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === tx.id}
                            onClick={() => handleDelete(tx)}
                            title="Supprimer"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pied de tableau : Pagination */}
        {filteredTransactions.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 dark:border-slate-800 text-xs text-gray-500 dark:text-slate-400">
            <p>
              Affichage de {(safePage - 1) * ITEMS_PER_PAGE + 1}-
              {Math.min(
                safePage * ITEMS_PER_PAGE,
                filteredTransactions.length
              )}{' '}
              sur {filteredTransactions.length} transactions
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                aria-label="Page précédente"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-medium text-gray-700 dark:text-slate-300">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                aria-label="Page suivante"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Panneau latéral droit (Ajout / Édition) */}
      <TransactionDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSuccess={() => router.refresh()}
        categories={categories}
        currency={currency}
        transactionToEdit={txToEdit}
      />
    </div>
  )
}

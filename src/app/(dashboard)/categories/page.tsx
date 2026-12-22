import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
// Correction repérable : import par défaut, comme l'export du composant.
import CategoriesManager from '@/components/categories/CategoriesManager'
import { CategoryItem } from '@/components/categories/CategoryModal'

export const metadata = {
  title: 'Catégories — KajyBudge',
}

export default async function CategoriesPage() {
  await connection()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Correction repérable : charger les budgets liés et garder l'erreur de lecture.
  const { data: rawCategories, error: categoriesError } = await supabase
    .from('categories')
    .select('id, name, type, icon, transactions(count), budgets(count)')
    .order('created_at', { ascending: true })

  const categories: CategoryItem[] = (rawCategories || []).map((cat) => ({
    id: cat.id,
    name: cat.name,
    type: cat.type as 'expense' | 'income',
    icon: cat.icon,
    transactionCount: cat.transactions?.[0]?.count ?? 0,
    budgetCount: cat.budgets?.[0]?.count ?? 0,
  }))

  // Correction repérable : distinguer l'erreur de chargement d'une liste vide.
  return (
    <CategoriesManager
      initialCategories={categories}
      loadError={categoriesError?.message ?? null}
    />
  )
}

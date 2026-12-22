import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server'
import BudgetsManager, { ExpenseTx } from '@/components/budgets/BudgetsManager'
import {
  BudgetItem,
  ExpenseCategoryOption,
} from '@/components/budgets/BudgetModal'

export const metadata = {
  title: 'Budgets Mensuels — KajyBudge',
}

export default async function BudgetsPage() {
  await connection()

  const { user, profile } = await getCurrentUserProfile()
  if (!user) redirect('/login')

  const supabase = await createClient()

  // Chargement parallèle des budgets, des dépenses et des catégories de type 'expense' (Règle 9)
  const [
    { data: rawBudgets },
    { data: rawExpenses },
    { data: rawExpenseCategories },
  ] = await Promise.all([
    supabase
      .from('budgets')
      .select('id, category_id, limit_amount, month, categories(id, name, icon)')
      .order('created_at', { ascending: true }),
    supabase
      .from('transactions')
      .select('category_id, amount, date')
      .eq('type', 'expense'),
    supabase
      .from('categories')
      .select('id, name, icon')
      .eq('type', 'expense')
      .order('name', { ascending: true }),
  ])

  const budgets: BudgetItem[] = (rawBudgets || []).map((b) => ({
    id: b.id,
    category_id: b.category_id,
    limit_amount: Number(b.limit_amount),
    month: b.month,
    categories: b.categories as BudgetItem['categories'],
  }))

  const expenseTransactions: ExpenseTx[] = (rawExpenses || []).map((tx) => ({
    category_id: tx.category_id,
    amount: Number(tx.amount),
    date: tx.date,
  }))

  const expenseCategories: ExpenseCategoryOption[] = (
    rawExpenseCategories || []
  ).map((cat) => ({
    id: cat.id,
    name: cat.name,
    icon: cat.icon,
  }))

  return (
    <BudgetsManager
      initialBudgets={budgets}
      expenseTransactions={expenseTransactions}
      expenseCategories={expenseCategories}
      currency={profile?.currency || 'MGA'}
    />
  )
}

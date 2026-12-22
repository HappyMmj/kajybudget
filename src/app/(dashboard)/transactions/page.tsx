import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server'
import TransactionsManager from '@/components/transactions/TransactionsManager'
import {
  CategoryOption,
  TransactionItem,
} from '@/components/transactions/TransactionDrawer'

export const metadata = {
  title: 'Transactions — KajyBudge',
}

export default async function TransactionsPage() {
  await connection()

  const { user, profile } = await getCurrentUserProfile()
  if (!user) redirect('/login')

  const supabase = await createClient()

  const [{ data: rawTransactions }, { data: rawCategories }] =
    await Promise.all([
      supabase
        .from('transactions')
        .select('id, amount, type, description, date, category_id, categories(id, name, icon)')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('categories')
        .select('id, name, type, icon')
        .order('name', { ascending: true }),
    ])

  const transactions: TransactionItem[] = (rawTransactions || []).map((tx) => ({
    id: tx.id,
    amount: Number(tx.amount),
    type: tx.type as 'expense' | 'income',
    description: tx.description,
    date: tx.date,
    category_id: tx.category_id,
    categories: tx.categories as TransactionItem['categories'],
  }))

  const categories: CategoryOption[] = (rawCategories || []).map((cat) => ({
    id: cat.id,
    name: cat.name,
    type: cat.type as 'expense' | 'income',
    icon: cat.icon,
  }))

  return (
    <TransactionsManager
      initialTransactions={transactions}
      categories={categories}
      currency={profile?.currency || 'MGA'}
    />
  )
}

// Server Component : charge profil, transactions et catégories

import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server'
import StatisticsManager, {
  StatTransaction,
} from '@/components/statistiques/StatisticsManager'

export const metadata = {
  title: 'Statistiques — KajyBudge',
}

export default async function StatistiquesPage() {
  await connection()

  const { user, profile } = await getCurrentUserProfile()
  if (!user) redirect('/login')

  const supabase = await createClient()

  const { data: rawTransactions } = await supabase
    .from('transactions')
    .select('id, amount, type, description, date, category_id, categories(id, name, icon)')
    .order('date', { ascending: true })

  const transactions: StatTransaction[] = (rawTransactions || []).map((tx) => ({
    id: tx.id,
    amount: Number(tx.amount),
    type: tx.type as 'expense' | 'income',
    description: tx.description,
    date: tx.date,
    category_id: tx.category_id,
    categories: tx.categories as StatTransaction['categories'],
  }))

  return (
    <StatisticsManager
      transactions={transactions}
      currency={profile?.currency || 'MGA'}
    />
  )
}

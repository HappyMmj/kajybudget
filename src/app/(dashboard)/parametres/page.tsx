import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server'
import SettingsManager from '@/components/parametres/SettingsManager'
import { ExportableTransaction } from '@/lib/export-csv'

export const metadata = {
  title: 'Paramètres — KajyBudge',
}

export default async function ParametresPage() {
  await connection()

  const { user, profile } = await getCurrentUserProfile()
  if (!user) redirect('/login')

  const supabase = await createClient()

  const { data: rawTransactions } = await supabase
    .from('transactions')
    .select('date, type, amount, description, categories(name)')
    .order('date', { ascending: false })

  const allTransactions: ExportableTransaction[] = (
    rawTransactions || []
  ).map((tx) => ({
    date: tx.date,
    type: tx.type as 'expense' | 'income',
    amount: Number(tx.amount),
    description: tx.description,
    categories: tx.categories as ExportableTransaction['categories'],
  }))

  return (
    <SettingsManager
      userId={user.id}
      email={user.email || ''}
      initialFullName={profile?.full_name || ''}
      initialCurrency={profile?.currency || 'MGA'}
      initialTheme={profile?.theme || 'light'}
      allTransactions={allTransactions}
    />
  )
}

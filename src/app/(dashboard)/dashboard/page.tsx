import { createClient } from '@/lib/supabase/server'
import {connection} from 'next/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Wallet, TrendingUp, TrendingDown, Plus, ArrowUpRight, ArrowDownRight,MoveRight  } from 'lucide-react'
import StatCard from '@/components/ui/StatCard'
import ThemeToggle from '@/components/ui/ThemeToggle'

export default async function DashboardPage() {
    await connection()
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    // 1. Récupération du profil (pour la devise MGA)
    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, currency, theme')
        .eq('id', user.id)
        .single()

    const currency = profile?.currency || 'MGA'
    const currentTheme = profile?.theme || 'light'

    // 2. Récupération de toutes les transactions avec le nom de leur catégorie
    const { data: transactions } = await supabase
        .from('transactions')
        .select('*, categories(name)')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })

    const allTransactions = transactions || []

    // 3. Calcul dynamique du Solde Global (Règle 12)
    const totalIncome = allTransactions
        .filter((t) => t.type === 'income')
        .reduce((acc, t) => acc + Number(t.amount), 0)

    const totalExpense = allTransactions
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => acc + Number(t.amount), 0)

    const currentBalance = totalIncome - totalExpense

    // 4. Calcul des Revenus & Dépenses du mois en cours (YYYY-MM)
    const currentMonth = new Date().toISOString().slice(0, 7)
    const monthTransactions = allTransactions.filter((t) =>
        t.date.startsWith(currentMonth)
    )

    const monthlyIncome = monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((acc, t) => acc + Number(t.amount), 0)

    const monthlyExpense = monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => acc + Number(t.amount), 0)

    // 5. Les 5 dernières opérations
    const recentTransactions = allTransactions.slice(0, 5)

    const formatAmount = (amount: number) =>
        `${new Intl.NumberFormat('fr-FR').format(amount)} ${currency}`

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Bonjour, {profile?.full_name || 'Bienvenue'}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                        Voici un aperçu de vos finances ce mois-ci.
                    </p>
                </div>
                <div className='flex items-center gap-3'>
                    <ThemeToggle currentTheme={currentTheme}/>
                    <Link
                    href="/transactions"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
                >
                    <Plus className="h-4 w-4" />
                    Nouvelle transaction
                </Link>
                </div>
            </div>

            {/* 3 Indicateurs Clés (KPIs) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                    title="Solde actuel"
                    value={formatAmount(currentBalance)}
                    subtitle="Cumul global"
                    icon={Wallet}
                    variant={currentBalance >= 0 ? 'default' : 'red'}
                />
                <StatCard
                    title="Revenus du mois"
                    value={`+${formatAmount(monthlyIncome)}`}
                    subtitle={`Période : ${currentMonth}`}
                    icon={TrendingUp}
                    variant="blue"
                />
                <StatCard
                    title="Dépenses du mois"
                    value={`-${formatAmount(monthlyExpense)}`}
                    subtitle={`Période : ${currentMonth}`}
                    icon={TrendingDown}
                    variant="red"
                />
            </div>


            {/* 5 Dernières Opérations */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800">
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                        5 dernières opérations
                    </h2>
                    <div>
                        <Link
                        href="/transactions"
                        className="flex  text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                    >
                        Voir tout <MoveRight className='ml-2 w-4' />
                    </Link>
                    
                    </div>
                    
                </div>

                {recentTransactions.length === 0 ? (
                    <div className="p-8 text-center">
                        <p className="text-sm text-gray-500 dark:text-slate-400">
                            Aucune transaction enregistrée pour le moment.
                        </p>
                        <Link
                            href="/transactions"
                            className="inline-block mt-3 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                            Ajouter votre première opération
                        </Link>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100 dark:divide-slate-800">
                        {recentTransactions.map((tx) => (
                            <div
                                key={tx.id}
                                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`p-2 rounded-lg ${tx.type === 'income'
                                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                                                : 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400'
                                            }`}
                                    >
                                        {tx.type === 'income' ? (
                                            <ArrowUpRight className="h-4 w-4" />
                                        ) : (
                                            <ArrowDownRight className="h-4 w-4" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {tx.description || tx.categories?.name || 'Sans libellé'}
                                        </p>
                                        <p className="text-xs text-gray-400 dark:text-slate-500">
                                            {tx.categories?.name || 'Sans catégorie'} • {tx.date}
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`text-sm font-semibold ${tx.type === 'income'
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : 'text-red-600 dark:text-red-400'
                                        }`}
                                >
                                    {tx.type === 'income' ? '+' : '-'}
                                    {formatAmount(Number(tx.amount))}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

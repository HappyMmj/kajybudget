// Ce layout enveloppe toutes les pages situées dans (dashboard)/. Il récupère le profil de l'utilisateur côté serveur

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/layout/Sidebar'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()

    const displayName = profile?.full_name || user.email || 'Utilisateur'

    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50 dark:bg-slate-950 transition-colors">
            <Sidebar userName={displayName} />
            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
                {children}
            </main>
        </div>

    )
}

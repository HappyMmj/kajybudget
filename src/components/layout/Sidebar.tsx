'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Tags,
  BarChart3,
  Settings,
  LogOut,
  Wallet,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

interface SidebarProps {
  userName: string
}

const navItems = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/budgets', label: 'Budgets', icon: PieChart },
  { href: '/categories', label: 'Catégories', icon: Tags },
  { href: '/statistiques', label: 'Statistiques', icon: BarChart3 },
  { href: '/parametres', label: 'Paramètres', icon: Settings },
]

export default function Sidebar({ userName }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      {/* En-tête Mobile */}
      <div className="lg:hidden flex items-center justify-between bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-0 sticky top-0 z-30">
        <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Wallet className="h-4 w-4" />
          </div>
          <span>KajyBudge</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          aria-label="Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Overlay Mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/40 dark:bg-black/60 z-30 lg:hidden"
        />
      )}

      {/* Sidebar principale */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-56 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo Desktop */}
          <div className="hidden lg:flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-slate-800">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-gray-900 dark:text-white block leading-none">
                KajyBudge
              </span>
              <span className="text-xs text-gray-400 dark:text-slate-500">
                Finances personnelles
              </span>
            </div>
          </div>

          {/* Liens de navigation */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                      : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${
                      isActive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-gray-400 dark:text-slate-500'
                    }`}
                  />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Profil & Déconnexion */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-800">
          <div className="px-3 py-2 mb-2">
            <p className="text-xs text-gray-400 dark:text-slate-500">
              Connecté en tant que
            </p>
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate">
              {userName}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition"
          >
            <LogOut className="h-5 w-5" />
            Se déconnecter
          </button>
        </div>
      </aside>
    </>
  )
}

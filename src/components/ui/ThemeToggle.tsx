'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Sun, Moon, Loader2 } from 'lucide-react'

interface ThemeToggleProps {
  currentTheme: string
}

export default function ThemeToggle({ currentTheme }: ThemeToggleProps) {
  const router = useRouter()
  const supabase = createClient()

  const isDark = currentTheme === 'dark'

  const toggleTheme = async () => {
    const nextTheme = isDark ? 'light' : 'dark'

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      await supabase
        .from('profiles')
        .update({ theme: nextTheme })
        .eq('id', user.id)
    }

    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
     
      aria-label="Changer le thème"
      title={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      className="inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
    >
      {isDark ? (
        <Sun className="h-5 w-5 text-amber-400" />
      ) : (
        <Moon className="h-5 w-5 text-slate-600" />
      )}
    </button>
  )
}

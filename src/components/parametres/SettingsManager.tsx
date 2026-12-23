'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  exportTransactionsToCSV,
  ExportableTransaction,
} from '@/lib/export-csv'
import ChangePasswordModal from './ChangePasswordModal'
import {
  Sun,
  Moon,
  KeyRound,
  Download,
  AlertTriangle,
  Loader2,
  CheckCircle2,
} from 'lucide-react'

interface SettingsManagerProps {
  userId: string
  email: string
  initialFullName: string
  initialCurrency: string
  initialTheme: string
  allTransactions: ExportableTransaction[]
}

const CURRENCIES = [
  { code: 'MGA', label: 'Ariary malgache (MGA - Ar)' },
  { code: 'EUR', label: 'Euro (EUR - €)' },
  { code: 'USD', label: 'Dollar américain (USD - $)' },
  { code: 'GBP', label: 'Livre sterling (GBP - £)' },
]

export default function SettingsManager({
  userId,
  email,
  initialFullName,
  initialCurrency,
  initialTheme,
  allTransactions,
}: SettingsManagerProps) {
  const router = useRouter()
  const supabase = createClient()

  // Carte 1 : Profil
  const [fullName, setFullName] = useState(initialFullName)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)

  // Carte 2 : Préférences
  const [currency, setCurrency] = useState(initialCurrency)
  const [theme, setTheme] = useState(initialTheme)
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [prefsSaved, setPrefsSaved] = useState(false)

  // Carte 3 : Sécurité & Données
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)

  // Initiales pour l'avatar
  const initials = (fullName || email || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileSaved(false)

    await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() || null })
      .eq('id', userId)

    setSavingProfile(false)
    setProfileSaved(true)
    router.refresh()
    setTimeout(() => setProfileSaved(false), 3000)
  }

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingPrefs(true)
    setPrefsSaved(false)

    await supabase
      .from('profiles')
      .update({ currency, theme })
      .eq('id', userId)

    setSavingPrefs(false)
    setPrefsSaved(true)
    router.refresh()
    setTimeout(() => setPrefsSaved(false), 3000)
  }

  const handleExportAllCSV = () => {
    exportTransactionsToCSV(
      allTransactions,
      currency,
      `kajybudge_historique_complet_${new Date().toISOString().slice(0, 10)}.csv`
    )
  }

  const handleDeleteAccount = async () => {
    const confirmation = window.prompt(
      'Action irréversible : toutes vos transactions, catégories et budgets seront définitivement supprimés.\n\nTapez SUPPRIMER en majuscules pour confirmer :'
    )

    if (confirmation !== 'SUPPRIMER') return

    setDeletingAccount(true)
    const { error } = await supabase.rpc('delete_own_account')

    if (error) {
      alert(`Erreur lors de la suppression : ${error.message}`)
      setDeletingAccount(false)
      return
    }

    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="space-y-6 ">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Paramètres
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Gérez vos informations personnelles, vos préférences et la sécurité de votre compte
        </p>
      </div>

    <div className='space-y-6 ml-[7%] mr-[10%]'>
      {/* CARTE 1 : Profil Utilisateur */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-sm space-y-6"
      >
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Profil Utilisateur
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            Mettez à jour vos informations personnelles
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar Initiales */}
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 text-xl font-bold border border-emerald-200 dark:border-emerald-800">
            {initials}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Nom complet
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Votre nom complet"
                className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Adresse email
              </label>
              <input
                type="email"
                disabled
                value={email}
                className="w-full rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/50 px-3 py-2 text-sm text-gray-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100 dark:border-slate-800">
          {profileSaved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Profil enregistré
            </span>
          )}
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            Enregistrer les modifications
          </button>
        </div>
      </form>

      {/* CARTE 2 : Préférences de l'application */}
      <form
        onSubmit={handleSavePreferences}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-sm space-y-6"
      >
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Préférences de l&apos;application
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            Personnalisez votre expérience d&apos;affichage et votre devise
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Devise principale */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Devise principale
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Mode d'affichage (Thème) */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Mode d&apos;affichage (Thème)
            </label>
            <div className="grid grid-cols-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 rounded-md py-1.5 text-sm font-medium transition ${
                  theme === 'light'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-white'
                }`}
              >
                <Sun className="h-4 w-4" />
                Clair
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 rounded-md py-1.5 text-sm font-medium transition ${
                  theme === 'dark'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-white'
                }`}
              >
                <Moon className="h-4 w-4" />
                Sombre
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100 dark:border-slate-800">
          {prefsSaved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Préférences enregistrées
            </span>
          )}
          <button
            type="submit"
            disabled={savingPrefs}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            {savingPrefs && <Loader2 className="h-4 w-4 animate-spin" />}
            Enregistrer les préférences
          </button>
        </div>
      </form>

      {/* CARTE 3 : Sécurité & Données */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Sécurité &amp; Données
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            Gérez la sécurité de votre compte et vos données personnelles
          </p>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {/* Ligne 1 : Mot de passe */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 mt-0.5">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Mot de passe
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Modifier votre mot de passe pour sécuriser votre compte
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition shrink-0"
            >
              Changer le mot de passe
            </button>
          </div>

          {/* Ligne 2 : Exporter CSV */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 mt-0.5">
                <Download className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Exporter les données
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Télécharger l&apos;ensemble de votre historique de transactions en format CSV ({allTransactions.length} opérations)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportAllCSV}
              className="rounded-lg border border-gray-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition shrink-0"
            >
              Exporter mes données CSV
            </button>
          </div>

          {/* Ligne 3 : Supprimer le compte */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 mt-0.5">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                  Supprimer le compte
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Supprimer définitivement votre compte et toutes vos données (action irréversible)
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={deletingAccount}
              onClick={handleDeleteAccount}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition shrink-0"
            >
              {deletingAccount && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Supprimer mon compte
            </button>
          </div>
        </div>
      </div>

      {/* Modale Changement de mot de passe */}
      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
    </div>
  )
}

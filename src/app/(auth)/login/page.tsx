import { Metadata } from 'next'
import { Wallet } from 'lucide-react'
import AuthTabs from '@/components/auth/AuthTabs'

export const metadata: Metadata = {
  title: 'Connexion — KajyBudge',
  description: 'Connectez-vous ou créez votre compte KajyBudge',
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md mb-3">
            <Wallet className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">KajyBudge</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gérez vos finances personnelles en toute simplicité
          </p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100">
          <AuthTabs />
        </div>
      </div>
    </div>
  )
}

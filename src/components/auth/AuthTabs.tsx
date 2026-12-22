// gere le basculement entre connexion / Inscription / mot de passe Oublier

'use client'

import { useState } from 'react'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import ForgotPasswordForm from './ForgotPasswordForm'

type AuthMode = 'login' | 'register' | 'forgot'

export default function AuthTabs() {
  const [mode, setMode] = useState<AuthMode>('login')

  return (
    <div>
      {mode !== 'forgot' && (
        <div className="grid grid-cols-2 rounded-lg bg-gray-100 p-1 mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-md py-2 text-sm font-medium transition ${
              mode === 'login'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-md py-2 text-sm font-medium transition ${
              mode === 'register'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Inscription
          </button>
        </div>
      )}

      {mode === 'login' && (
        <LoginForm onForgotPassword={() => setMode('forgot')} />
      )}
      {mode === 'register' && <RegisterForm />}
      {mode === 'forgot' && (
        <ForgotPasswordForm onBackToLogin={() => setMode('login')} />
      )}
    </div>
  )
}

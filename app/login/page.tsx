'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError('Fel e-post eller lösenord')
      } else {
        router.push('/')
        router.refresh()
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } },
      })
      if (error) {
        setError(error.message)
      } else {
        setError('')
        setMode('login')
        setError('Konto skapat! Logga in nedan.')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">EventStream</h1>
          <p className="text-gray-400 mt-2">Live event streaming</p>
        </div>

        <div className="bg-gray-900 rounded-2xl p-8 shadow-xl">
          <h2 className="text-xl font-semibold mb-6">
            {mode === 'login' ? 'Logga in' : 'Skapa konto'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm text-gray-400 mb-1">Namn</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  required
                  className="w-full bg-gray-800 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="Ditt namn"
                />
              </div>
            )}
            <div>
              <label className="block text-sm text-gray-400 mb-1">E-post</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full bg-gray-800 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 border border-gray-700 focus:outline-none focus:border-blue-500"
                placeholder="din@epost.se"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Lösenord</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full bg-gray-800 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 border border-gray-700 focus:outline-none focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className={`text-sm ${error.includes('skapat') ? 'text-green-400' : 'text-red-400'}`}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {loading ? 'Vänta...' : mode === 'login' ? 'Logga in' : 'Skapa konto'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-4">
            {mode === 'login' ? (
              <>Inget konto?{' '}
                <button onClick={() => setMode('signup')} className="text-blue-400 hover:underline">
                  Registrera dig
                </button>
              </>
            ) : (
              <>Har redan konto?{' '}
                <button onClick={() => setMode('login')} className="text-blue-400 hover:underline">
                  Logga in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}

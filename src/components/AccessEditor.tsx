import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { UserX, UserPlus } from 'lucide-react'

interface AccessRow {
  id: string
  user_id: string
  profiles: { display_name: string; email: string } | null
}

export default function AccessEditor({ eventId, initialAccess }: { eventId: string; initialAccess: AccessRow[] }) {
  const [access, setAccess] = useState<AccessRow[]>(initialAccess)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function addUser() {
    setError('')
    if (!email.trim()) return
    setLoading(true)
    const { data: profile } = await supabase.from('profiles').select('id,display_name,email').eq('email', email.trim().toLowerCase()).single()
    if (!profile) { setError('Ingen användare hittades med den e-postadressen.'); setLoading(false); return }
    const { data: newAccess, error: err } = await supabase.from('event_access').insert({ event_id: eventId, user_id: profile.id }).select('id,user_id,profiles(display_name,email)').single()
    if (err) setError(err.code === '23505' ? 'Användaren har redan tillgång.' : err.message)
    else if (newAccess) { setAccess(prev => [...prev, newAccess as unknown as AccessRow]); setEmail('') }
    setLoading(false)
  }

  return (
    <div className="max-w-lg space-y-4">
      <div className="flex gap-2">
        <input value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && addUser()}
          placeholder="E-postadress..." className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500" />
        <button onClick={addUser} disabled={loading || !email.trim()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm px-3 py-2 rounded-lg transition-colors">
          <UserPlus size={14} /> Lägg till
        </button>
      </div>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <div className="bg-gray-900 rounded-xl overflow-hidden">
        {access.length === 0
          ? <p className="text-gray-500 text-sm px-4 py-6 text-center">Inga användare har specifik åtkomst till detta event.</p>
          : <ul className="divide-y divide-gray-800">
              {access.map(row => (
                <li key={row.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm text-white">{row.profiles?.display_name || '—'}</p>
                    <p className="text-xs text-gray-400">{row.profiles?.email}</p>
                  </div>
                  <button onClick={async () => { await supabase.from('event_access').delete().eq('id', row.id); setAccess(prev => prev.filter(a => a.id !== row.id)) }}
                    className="text-gray-500 hover:text-red-400 transition-colors"><UserX size={15} /></button>
                </li>
              ))}
            </ul>}
      </div>
    </div>
  )
}

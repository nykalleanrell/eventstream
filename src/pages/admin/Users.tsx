import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Profile } from '@/lib/types'

export default function AdminUsers() {
  const [users, setUsers] = useState<Profile[]>([])

  useEffect(() => {
    supabase.from('profiles').select('*').order('created_at', { ascending: false }).then(({ data }) => setUsers((data || []) as Profile[]))
  }, [])

  async function toggleAdmin(user: Profile) {
    const newVal = !user.is_admin
    await supabase.from('profiles').update({ is_admin: newVal }).eq('id', user.id)
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_admin: newVal } : u))
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Användare</h1>
      <div className="bg-gray-900 rounded-xl overflow-hidden max-w-3xl">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800 text-left">
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Namn</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">E-post</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Registrerad</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Admin</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-b border-gray-800 last:border-0">
                <td className="px-4 py-3 text-sm text-white">{user.display_name}</td>
                <td className="px-4 py-3 text-sm text-gray-400">{user.email}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{new Date(user.created_at).toLocaleDateString('sv-SE')}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleAdmin(user)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${user.is_admin ? 'bg-blue-600' : 'bg-gray-700'}`}>
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${user.is_admin ? 'translate-x-4' : 'translate-x-1'}`} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import { createClient } from '@/lib/supabase/server'
import { Profile } from '@/lib/types'
import AdminToggle from './AdminToggle'

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const users = (data || []) as Profile[]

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
                <td className="px-4 py-3 text-sm text-gray-500">
                  {new Date(user.created_at).toLocaleDateString('sv-SE')}
                </td>
                <td className="px-4 py-3">
                  <AdminToggle userId={user.id} isAdmin={user.is_admin} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

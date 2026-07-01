import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { Calendar, Users, Eye, EyeOff } from 'lucide-react'

export default function AdminDashboard() {
  const [eventCount, setEventCount] = useState(0)
  const [userCount, setUserCount] = useState(0)
  const [recent, setRecent] = useState<{ id: string; name: string; slug: string; is_public: boolean; date: string }[]>([])

  useEffect(() => {
    supabase.from('events').select('*', { count: 'exact', head: true }).then(({ count }) => setEventCount(count ?? 0))
    supabase.from('profiles').select('*', { count: 'exact', head: true }).then(({ count }) => setUserCount(count ?? 0))
    supabase.from('events').select('id,name,slug,is_public,date').order('date', { ascending: false }).limit(5).then(({ data }) => setRecent(data || []))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Översikt</h1>
      <div className="grid grid-cols-2 gap-4 mb-8 max-w-md">
        <div className="bg-gray-900 rounded-xl p-5">
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-1"><Calendar size={14} /> Event</div>
          <p className="text-3xl font-bold text-white">{eventCount}</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-5">
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-1"><Users size={14} /> Användare</div>
          <p className="text-3xl font-bold text-white">{userCount}</p>
        </div>
      </div>
      <div className="bg-gray-900 rounded-xl p-6 max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">Senaste event</h2>
          <Link to="/admin/events" className="text-sm text-blue-400 hover:underline">Se alla →</Link>
        </div>
        <div className="space-y-2">
          {recent.map(e => (
            <div key={e.id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
              <div>
                <Link to={`/admin/events/${e.id}`} className="text-white hover:text-blue-400 font-medium text-sm">{e.name}</Link>
                <p className="text-xs text-gray-500">{new Date(e.date).toLocaleDateString('sv-SE')}</p>
              </div>
              <div className="flex items-center gap-2">
                {e.is_public
                  ? <span className="flex items-center gap-1 text-xs text-green-400"><Eye size={12} /> Publik</span>
                  : <span className="flex items-center gap-1 text-xs text-gray-500"><EyeOff size={12} /> Privat</span>}
                <Link to={`/event/${e.slug}`} className="text-xs text-gray-400 hover:text-white transition-colors">Förhandsgranska →</Link>
              </div>
            </div>
          ))}
          {!recent.length && <p className="text-gray-500 text-sm">Inga event skapade ännu.</p>}
        </div>
      </div>
    </div>
  )
}

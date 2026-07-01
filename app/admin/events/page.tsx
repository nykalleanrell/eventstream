import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Eye, EyeOff, ExternalLink } from 'lucide-react'
import { Event } from '@/lib/types'

export default async function AdminEventsPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('events')
    .select('*')
    .order('date', { ascending: false })

  const events = (data || []) as Event[]

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Event</h1>
        <Link
          href="/admin/events/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={16} /> Nytt event
        </Link>
      </div>

      <div className="bg-gray-900 rounded-xl overflow-hidden max-w-4xl">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800 text-left">
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Namn</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Datum</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Vimeo ID</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500 text-sm">
                  Inga event ännu.{' '}
                  <Link href="/admin/events/new" className="text-blue-400 hover:underline">Skapa ett</Link>
                </td>
              </tr>
            )}
            {events.map(event => (
              <tr key={event.id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: event.brand_accent_color }}
                    />
                    <Link href={`/admin/events/${event.id}`} className="text-white font-medium hover:text-blue-400 text-sm">
                      {event.name}
                    </Link>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">
                  {new Date(event.date).toLocaleDateString('sv-SE')}
                </td>
                <td className="px-4 py-3">
                  {event.is_public ? (
                    <span className="inline-flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
                      <Eye size={11} /> Publik
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded-full">
                      <EyeOff size={11} /> Privat
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-gray-400 font-mono">
                  {event.vimeo_id || '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 justify-end">
                    <Link
                      href={`/event/${event.slug}`}
                      className="text-gray-400 hover:text-white transition-colors"
                      title="Öppna event"
                    >
                      <ExternalLink size={14} />
                    </Link>
                    <Link
                      href={`/admin/events/${event.id}`}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      Redigera
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

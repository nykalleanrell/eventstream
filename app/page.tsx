import { createClient } from '@/lib/supabase/server'
import { Event } from '@/lib/types'
import Link from 'next/link'
import { Calendar, Lock, Globe } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let events: Event[] = []

  if (user) {
    const { data: accessRows } = await supabase
      .from('event_access')
      .select('event_id')
      .eq('user_id', user.id)

    const accessIds = (accessRows || []).map((r: { event_id: string }) => r.event_id)

    const orFilter = accessIds.length
      ? `is_public.eq.true,id.in.(${accessIds.join(',')})`
      : 'is_public.eq.true'

    const { data } = await supabase
      .from('events')
      .select('*')
      .or(orFilter)
      .order('date', { ascending: true })

    events = (data || []) as Event[]
  } else {
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('is_public', true)
      .order('date', { ascending: true })
    events = (data || []) as Event[]
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">EventStream</h1>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-gray-400">{user.email}</span>
                <Link href="/api/auth/logout" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Logga ut
                </Link>
              </>
            ) : (
              <Link href="/login" className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
                Logga in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <h2 className="text-3xl font-bold text-white mb-2">Event</h2>
        <p className="text-gray-400 mb-8">
          {user ? 'Dina tillgängliga event' : 'Publika event — logga in för att se fler'}
        </p>

        {events.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg">Inga event tillgängliga just nu.</p>
            {!user && (
              <Link href="/login" className="inline-block mt-4 text-blue-400 hover:underline">
                Logga in för åtkomst
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map(event => (
              <Link key={event.id} href={`/event/${event.slug}`}>
                <div
                  className="rounded-2xl overflow-hidden shadow-lg hover:scale-[1.02] transition-transform cursor-pointer"
                  style={{ backgroundColor: event.brand_primary_color }}
                >
                  <div
                    className="h-32 flex items-center justify-center px-6"
                    style={{ backgroundColor: event.brand_bg_color }}
                  >
                    {event.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={event.logo_url} alt={event.name} className="max-h-20 max-w-full object-contain" />
                    ) : (
                      <span className="text-2xl font-bold" style={{ color: event.brand_text_color }}>
                        {event.name}
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-lg leading-tight" style={{ color: event.brand_text_color }}>
                        {event.name}
                      </h3>
                      {event.is_public ? (
                        <Globe size={16} className="shrink-0 mt-1 opacity-60" style={{ color: event.brand_text_color }} />
                      ) : (
                        <Lock size={16} className="shrink-0 mt-1 opacity-60" style={{ color: event.brand_text_color }} />
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-sm opacity-70" style={{ color: event.brand_text_color }}>
                      <Calendar size={14} />
                      <span>
                        {new Date(event.date).toLocaleDateString('sv-SE', {
                          year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </span>
                    </div>

                    {event.description && (
                      <p className="mt-3 text-sm opacity-70 line-clamp-2" style={{ color: event.brand_text_color }}>
                        {event.description}
                      </p>
                    )}

                    <div
                      className="mt-4 inline-block text-sm font-medium px-4 py-1.5 rounded-full"
                      style={{ backgroundColor: event.brand_accent_color, color: event.brand_text_color }}
                    >
                      Se event →
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

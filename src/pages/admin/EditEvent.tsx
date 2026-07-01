import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { Event, AgendaItem } from '@/lib/types'
import EventForm from '@/components/EventForm'
import AgendaEditor from '@/components/AgendaEditor'
import AccessEditor from '@/components/AccessEditor'
import QAModeration from '@/components/QAModeration'
import { ExternalLink } from 'lucide-react'

export default function EditEvent() {
  const { id } = useParams<{ id: string }>()
  const [event, setEvent] = useState<Event | null>(null)
  const [agenda, setAgenda] = useState<AgendaItem[]>([])
  const [access, setAccess] = useState<unknown[]>([])

  useEffect(() => {
    if (!id) return
    supabase.from('events').select('*').eq('id', id).single().then(({ data }) => setEvent(data as Event))
    supabase.from('agenda_items').select('*').eq('event_id', id).order('sort_order', { ascending: true }).then(({ data }) => setAgenda((data || []) as AgendaItem[]))
    supabase.from('event_access').select('id,user_id,profiles(display_name,email)').eq('event_id', id).then(({ data }) => setAccess(data || []))
  }, [id])

  if (!event) return <div className="p-8 text-gray-400">Laddar...</div>

  return (
    <div className="p-8 space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/admin/events" className="text-sm text-gray-400 hover:text-white mb-2 block">← Alla event</Link>
          <h1 className="text-2xl font-bold text-white">{event.name}</h1>
        </div>
        <Link to={`/event/${event.slug}`} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
          <ExternalLink size={14} /> Öppna event
        </Link>
      </div>
      <EventForm event={event} />
      <hr className="border-gray-800" />
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Program</h2>
        <AgendaEditor eventId={id!} initialItems={agenda} />
      </section>
      <hr className="border-gray-800" />
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Åtkomst</h2>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <AccessEditor eventId={id!} initialAccess={access as any} />
      </section>
      <hr className="border-gray-800" />
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Frågor (Q&A)</h2>
        <QAModeration eventId={id!} />
      </section>
    </div>
  )
}

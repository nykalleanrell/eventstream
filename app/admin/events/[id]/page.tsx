import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Event, AgendaItem } from '@/lib/types'
import EventForm from '@/components/EventForm'
import AgendaEditor from '@/components/AgendaEditor'
import AccessEditor from '@/components/AccessEditor'
import QAModeration from '@/components/QAModeration'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditEventPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: eventData } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single()

  if (!eventData) notFound()

  const event = eventData as Event

  const { data: agendaData } = await supabase
    .from('agenda_items')
    .select('*')
    .eq('event_id', id)
    .order('sort_order', { ascending: true })

  const { data: accessData } = await supabase
    .from('event_access')
    .select('id, user_id, profiles(display_name, email)')
    .eq('event_id', id)

  return (
    <div className="p-8 space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/events" className="text-sm text-gray-400 hover:text-white mb-2 block">
            ← Alla event
          </Link>
          <h1 className="text-2xl font-bold text-white">{event.name}</h1>
        </div>
        <Link
          href={`/event/${event.slug}`}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <ExternalLink size={14} /> Öppna event
        </Link>
      </div>

      <EventForm event={event} />

      <hr className="border-gray-800" />

      <section>
        <h2 className="text-xl font-bold text-white mb-4">Program</h2>
        <AgendaEditor eventId={id} initialItems={(agendaData || []) as AgendaItem[]} />
      </section>

      <hr className="border-gray-800" />

      <section>
        <h2 className="text-xl font-bold text-white mb-4">Åtkomst</h2>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
  <AccessEditor eventId={id} initialAccess={(accessData || []) as any} />
      </section>

      <hr className="border-gray-800" />

      <section>
        <h2 className="text-xl font-bold text-white mb-4">Frågor (Q&A)</h2>
        <QAModeration eventId={id} />
      </section>
    </div>
  )
}

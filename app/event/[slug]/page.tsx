import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { Event, AgendaItem, Profile } from '@/lib/types'
import EventPageClient from './EventPageClient'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: eventData } = await supabase
    .from('events')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!eventData) notFound()

  const event = eventData as Event

  // Access check
  if (!event.is_public) {
    if (!user) redirect('/login')
    const { data: access } = await supabase
      .from('event_access')
      .select('id')
      .eq('event_id', event.id)
      .eq('user_id', user.id)
      .single()
    if (!access) {
      // Check if admin
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()
      if (!profile?.is_admin) notFound()
    }
  }

  const { data: agendaData } = await supabase
    .from('agenda_items')
    .select('*')
    .eq('event_id', event.id)
    .order('sort_order', { ascending: true })

  let profile: Profile | null = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    profile = data as Profile
  }

  return (
    <EventPageClient
      event={event}
      agendaItems={(agendaData || []) as AgendaItem[]}
      user={user ? { id: user.id, displayName: profile?.display_name || user.email || 'Anonym' } : null}
    />
  )
}

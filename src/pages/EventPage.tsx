import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Event, AgendaItem } from '@/lib/types'
import Chat from '@/components/Chat'
import QandA from '@/components/QandA'
import Agenda from '@/components/Agenda'
import { MessageSquare, HelpCircle, List, ArrowLeft } from 'lucide-react'

type Tab = 'chat' | 'qa' | 'agenda'

export default function EventPage() {
  const { slug } = useParams<{ slug: string }>()
  const { user, profile, loading } = useAuth()
  const navigate = useNavigate()
  const [event, setEvent] = useState<Event | null>(null)
  const [agenda, setAgenda] = useState<AgendaItem[]>([])
  const [tab, setTab] = useState<Tab>('chat')
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    if (loading) return
    load()
  }, [slug, loading, user])

  async function load() {
    const { data: eventData } = await supabase.from('events').select('*').eq('slug', slug).single()
    if (!eventData) { navigate('/'); return }

    const ev = eventData as Event

    if (!ev.is_public) {
      if (!user) { navigate('/login'); return }
      const { data: access } = await supabase.from('event_access').select('id').eq('event_id', ev.id).eq('user_id', user.id).single()
      if (!access && !profile?.is_admin) { navigate('/'); return }
    }

    setEvent(ev)

    const { data: agendaData } = await supabase.from('agenda_items').select('*').eq('event_id', ev.id).order('sort_order', { ascending: true })
    setAgenda((agendaData || []) as AgendaItem[])
    setFetching(false)
  }

  if (fetching || loading) return <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-400">Laddar...</div>
  if (!event) return null

  const tabs = [
    { id: 'chat' as Tab, label: 'Chat', icon: <MessageSquare size={15} /> },
    { id: 'qa' as Tab, label: 'Frågor', icon: <HelpCircle size={15} /> },
    { id: 'agenda' as Tab, label: 'Program', icon: <List size={15} /> },
  ]

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: event.brand_bg_color, color: event.brand_text_color }}>
      <header className="flex items-center gap-4 px-4 py-3 border-b border-white/10 shrink-0" style={{ backgroundColor: event.brand_primary_color }}>
        <Link to="/" style={{ color: `${event.brand_text_color}99` }} className="hover:opacity-100 transition-opacity">
          <ArrowLeft size={18} />
        </Link>
        {event.logo_url
          ? <img src={event.logo_url} alt={event.name} className="h-8 object-contain" />
          : <span className="font-bold text-lg" style={{ color: event.brand_text_color }}>{event.name}</span>}
        <div className="ml-auto flex items-center gap-3">
          {user && <span className="text-sm opacity-60">{profile?.display_name || user.email}</span>}
          {user
            ? <button onClick={() => supabase.auth.signOut().then(() => navigate('/'))} className="text-sm opacity-60 hover:opacity-100 transition-opacity">Logga ut</button>
            : <Link to="/login" className="text-sm opacity-60 hover:opacity-100 transition-opacity">Logga in</Link>}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
            {event.vimeo_id ? (
              <iframe
                src={`https://vimeo.com/event/${event.vimeo_id}/embed`}
                className="absolute inset-0 w-full h-full"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-white/30 text-sm" style={{ backgroundColor: event.brand_primary_color }}>
                Streaming startar snart
              </div>
            )}
          </div>
          <div className="p-4 border-t border-white/10 overflow-y-auto" style={{ backgroundColor: event.brand_bg_color }}>
            <h1 className="text-xl font-bold" style={{ color: event.brand_text_color }}>{event.name}</h1>
            <p className="text-sm opacity-60 mt-1">
              {new Date(event.date).toLocaleDateString('sv-SE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            {event.description && <p className="mt-2 text-sm opacity-70">{event.description}</p>}
          </div>
        </div>

        <div className="w-80 flex flex-col border-l border-white/10 shrink-0" style={{ backgroundColor: event.brand_primary_color }}>
          <div className="flex border-b border-white/10 shrink-0">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors"
                style={{
                  color: tab === t.id ? event.brand_accent_color : `${event.brand_text_color}99`,
                  borderBottom: tab === t.id ? `2px solid ${event.brand_accent_color}` : '2px solid transparent',
                }}>
                {t.icon}{t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-hidden">
            {tab === 'agenda' && <Agenda items={agenda} accentColor={event.brand_accent_color} />}
            {!user && tab !== 'agenda' ? (
              <div className="p-4 text-center text-sm opacity-50 mt-8">
                <Link to="/login" className="underline" style={{ color: event.brand_accent_color }}>Logga in</Link>{' '}
                för att delta i chatten och ställa frågor.
              </div>
            ) : user && (
              <>
                {tab === 'chat' && <Chat eventId={event.id} userId={user.id} displayName={profile?.display_name || user.email || 'Anonym'} accentColor={event.brand_accent_color} />}
                {tab === 'qa' && <QandA eventId={event.id} userId={user.id} displayName={profile?.display_name || user.email || 'Anonym'} accentColor={event.brand_accent_color} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

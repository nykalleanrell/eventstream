'use client'

import { useState } from 'react'
import { Event, AgendaItem } from '@/lib/types'
import Chat from '@/components/Chat'
import QandA from '@/components/QandA'
import Agenda from '@/components/Agenda'
import Link from 'next/link'
import { MessageSquare, HelpCircle, List, ArrowLeft } from 'lucide-react'

type Tab = 'chat' | 'qa' | 'agenda'

interface Props {
  event: Event
  agendaItems: AgendaItem[]
  user: { id: string; displayName: string } | null
}

export default function EventPageClient({ event, agendaItems, user }: Props) {
  const [tab, setTab] = useState<Tab>('chat')

  const css = {
    '--event-primary': event.brand_primary_color,
    '--event-accent': event.brand_accent_color,
    '--event-text': event.brand_text_color,
    '--event-bg': event.brand_bg_color,
  } as React.CSSProperties

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'chat', label: 'Chat', icon: <MessageSquare size={15} /> },
    { id: 'qa', label: 'Frågor', icon: <HelpCircle size={15} /> },
    { id: 'agenda', label: 'Program', icon: <List size={15} /> },
  ]

  return (
    <div className="h-screen flex flex-col" style={{ ...css, backgroundColor: event.brand_bg_color, color: event.brand_text_color }}>
      {/* Top bar */}
      <header className="flex items-center gap-4 px-4 py-3 border-b border-white/10 shrink-0" style={{ backgroundColor: event.brand_primary_color }}>
        <Link href="/" className="text-white/60 hover:text-white transition-colors">
          <ArrowLeft size={18} />
        </Link>
        {event.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.logo_url} alt={event.name} className="h-8 object-contain" />
        ) : (
          <span className="font-bold text-lg" style={{ color: event.brand_text_color }}>{event.name}</span>
        )}
        <div className="ml-auto flex items-center gap-3">
          {user && (
            <span className="text-sm opacity-60">{user.displayName}</span>
          )}
          <Link href="/api/auth/logout" className="text-sm opacity-60 hover:opacity-100 transition-opacity">
            Logga ut
          </Link>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Stream area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Vimeo player */}
          <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
            {event.vimeo_id ? (
              <iframe
                src={`https://vimeo.com/event/${event.vimeo_id}/embed`}
                className="absolute inset-0 w-full h-full"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center text-white/30 text-sm"
                style={{ backgroundColor: event.brand_primary_color }}
              >
                Streaming startar snart
              </div>
            )}
          </div>

          {/* Event info below stream */}
          <div className="p-4 border-t border-white/10 overflow-y-auto" style={{ backgroundColor: event.brand_bg_color }}>
            <h1 className="text-xl font-bold" style={{ color: event.brand_text_color }}>{event.name}</h1>
            {event.date && (
              <p className="text-sm opacity-60 mt-1">
                {new Date(event.date).toLocaleDateString('sv-SE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                {event.end_date && ` – ${new Date(event.end_date).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}`}
              </p>
            )}
            {event.description && (
              <p className="mt-2 text-sm opacity-70">{event.description}</p>
            )}
          </div>
        </div>

        {/* Right sidebar: chat / Q&A / agenda */}
        <div
          className="w-80 flex flex-col border-l border-white/10 shrink-0"
          style={{ backgroundColor: event.brand_primary_color }}
        >
          {/* Tab bar */}
          <div className="flex border-b border-white/10 shrink-0">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors"
                style={{
                  color: tab === t.id ? event.brand_accent_color : `${event.brand_text_color}99`,
                  borderBottom: tab === t.id ? `2px solid ${event.brand_accent_color}` : '2px solid transparent',
                }}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-hidden">
            {!user ? (
              <div className="p-4 text-center text-sm opacity-50 mt-8">
                <Link href="/login" className="underline" style={{ color: event.brand_accent_color }}>
                  Logga in
                </Link>{' '}
                för att delta i chatten och ställa frågor.
              </div>
            ) : (
              <>
                {tab === 'chat' && (
                  <Chat
                    eventId={event.id}
                    userId={user.id}
                    displayName={user.displayName}
                    accentColor={event.brand_accent_color}
                  />
                )}
                {tab === 'qa' && (
                  <QandA
                    eventId={event.id}
                    userId={user.id}
                    displayName={user.displayName}
                    accentColor={event.brand_accent_color}
                  />
                )}
                {tab === 'agenda' && (
                  <Agenda items={agendaItems} accentColor={event.brand_accent_color} />
                )}
              </>
            )}
            {tab === 'agenda' && !user && (
              <Agenda items={agendaItems} accentColor={event.brand_accent_color} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

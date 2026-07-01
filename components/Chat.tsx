'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ChatMessage } from '@/lib/types'
import { Send } from 'lucide-react'

interface Props {
  eventId: string
  userId: string
  displayName: string
  accentColor: string
}

export default function Chat({ eventId, userId, displayName, accentColor }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    // Load existing messages
    supabase
      .from('chat_messages')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: true })
      .limit(100)
      .then(({ data }) => {
        if (data) setMessages(data as ChatMessage[])
      })

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat:${eventId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `event_id=eq.${eventId}` },
        (payload) => {
          setMessages(prev => [...prev, payload.new as ChatMessage])
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [eventId, supabase])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || sending) return
    setSending(true)
    await supabase.from('chat_messages').insert({
      event_id: eventId,
      user_id: userId,
      display_name: displayName,
      content: input.trim(),
    })
    setInput('')
    setSending(false)
  }

  function formatTime(ts: string) {
    return new Date(ts).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto chat-scroll p-3 space-y-3">
        {messages.map(msg => (
          <div key={msg.id} className={`flex flex-col ${msg.user_id === userId ? 'items-end' : 'items-start'}`}>
            <div className="flex items-baseline gap-2 mb-0.5">
              <span className="text-xs font-medium text-white/70">{msg.display_name}</span>
              <span className="text-xs text-white/30">{formatTime(msg.created_at)}</span>
            </div>
            <div
              className="max-w-[85%] px-3 py-1.5 rounded-2xl text-sm text-white"
              style={{ backgroundColor: msg.user_id === userId ? accentColor : 'rgba(255,255,255,0.1)' }}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="flex gap-2 p-3 border-t border-white/10">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Skriv ett meddelande..."
          maxLength={500}
          className="flex-1 bg-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-white/30"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="p-2 rounded-lg disabled:opacity-40 transition-opacity"
          style={{ backgroundColor: accentColor }}
        >
          <Send size={16} className="text-white" />
        </button>
      </form>
    </div>
  )
}

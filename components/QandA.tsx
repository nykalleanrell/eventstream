'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Question } from '@/lib/types'
import { Send, CheckCircle, MessageSquare } from 'lucide-react'

interface Props {
  eventId: string
  userId: string
  displayName: string
  accentColor: string
}

export default function QandA({ eventId, userId, displayName, accentColor }: Props) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase
      .from('questions')
      .select('*')
      .eq('event_id', eventId)
      .eq('is_visible', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setQuestions(data as Question[])
      })

    const channel = supabase
      .channel(`qa:${eventId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'questions', filter: `event_id=eq.${eventId}` },
        () => {
          // Reload questions on any change
          supabase
            .from('questions')
            .select('*')
            .eq('event_id', eventId)
            .eq('is_visible', true)
            .order('created_at', { ascending: false })
            .then(({ data }) => {
              if (data) setQuestions(data as Question[])
            })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [eventId, supabase])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || sending) return
    setSending(true)
    await supabase.from('questions').insert({
      event_id: eventId,
      user_id: userId,
      display_name: displayName,
      content: input.trim(),
    })
    setInput('')
    setSending(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto chat-scroll p-3 space-y-3">
        {questions.length === 0 && (
          <div className="text-center py-8 text-white/30 text-sm">
            <MessageSquare size={32} className="mx-auto mb-2 opacity-40" />
            Inga frågor ännu — ställ den första!
          </div>
        )}
        {questions.map(q => (
          <div key={q.id} className="bg-white/5 rounded-xl p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-medium text-white/60">{q.display_name}</span>
                <p className="text-sm text-white mt-0.5">{q.content}</p>
              </div>
              {q.is_answered && (
                <CheckCircle size={16} className="shrink-0 mt-0.5" style={{ color: accentColor }} />
              )}
            </div>
            {q.answer && (
              <div className="border-l-2 pl-3 text-sm text-white/70" style={{ borderColor: accentColor }}>
                <span className="text-xs font-medium" style={{ color: accentColor }}>Svar: </span>
                {q.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={submit} className="p-3 border-t border-white/10 space-y-2">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ställ en fråga till talaren..."
          maxLength={500}
          rows={2}
          className="w-full bg-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-white/30 resize-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium disabled:opacity-40 transition-opacity"
          style={{ backgroundColor: accentColor }}
        >
          <Send size={14} />
          Skicka fråga
        </button>
      </form>
    </div>
  )
}

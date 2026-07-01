'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Question } from '@/lib/types'
import { Eye, EyeOff, CheckCircle, Send } from 'lucide-react'

interface Props {
  eventId: string
}

export default function QAModeration({ eventId }: Props) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const supabase = createClient()

  useEffect(() => {
    load()
    const channel = supabase
      .channel(`admin-qa:${eventId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'questions', filter: `event_id=eq.${eventId}` }, load)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId])

  async function load() {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })
    if (data) setQuestions(data as Question[])
  }

  async function toggleVisible(q: Question) {
    await supabase.from('questions').update({ is_visible: !q.is_visible }).eq('id', q.id)
    setQuestions(prev => prev.map(x => x.id === q.id ? { ...x, is_visible: !x.is_visible } : x))
  }

  async function submitAnswer(q: Question) {
    const answer = answers[q.id]?.trim()
    if (!answer) return
    await supabase.from('questions').update({ answer, is_answered: true }).eq('id', q.id)
    setQuestions(prev => prev.map(x => x.id === q.id ? { ...x, answer, is_answered: true } : x))
    setAnswers(prev => ({ ...prev, [q.id]: '' }))
  }

  if (questions.length === 0) {
    return <p className="text-gray-500 text-sm">Inga frågor inkomna ännu.</p>
  }

  return (
    <div className="space-y-3 max-w-2xl">
      {questions.map(q => (
        <div
          key={q.id}
          className={`bg-gray-900 rounded-xl p-4 space-y-3 ${!q.is_visible ? 'opacity-50' : ''}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400">{q.display_name} · {new Date(q.created_at).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}</span>
              <p className="text-sm text-white mt-0.5">{q.content}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {q.is_answered && <CheckCircle size={15} className="text-green-400" />}
              <button
                onClick={() => toggleVisible(q)}
                className="text-gray-400 hover:text-white transition-colors"
                title={q.is_visible ? 'Dölj fråga' : 'Visa fråga'}
              >
                {q.is_visible ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
            </div>
          </div>

          {q.answer && (
            <div className="bg-gray-800 rounded-lg p-2 text-sm text-gray-300">
              <span className="text-xs text-blue-400 font-medium">Svar: </span>{q.answer}
            </div>
          )}

          <div className="flex gap-2">
            <input
              value={answers[q.id] || ''}
              onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && submitAnswer(q)}
              placeholder={q.is_answered ? 'Uppdatera svar...' : 'Skriv svar...'}
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={() => submitAnswer(q)}
              disabled={!answers[q.id]?.trim()}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs px-3 py-1.5 rounded-lg transition-colors"
            >
              <Send size={12} /> Svara
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

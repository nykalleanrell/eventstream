'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AgendaItem } from '@/lib/types'
import { Plus, Trash2, GripVertical, Save } from 'lucide-react'

interface Props {
  eventId: string
  initialItems: AgendaItem[]
}

type Draft = Omit<AgendaItem, 'created_at'>

export default function AgendaEditor({ eventId, initialItems }: Props) {
  const [items, setItems] = useState<Draft[]>(initialItems)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const supabase = createClient()

  function addItem() {
    setItems(prev => [...prev, {
      id: `new-${Date.now()}`,
      event_id: eventId,
      start_time: '',
      end_time: '',
      title: '',
      speaker: '',
      description: '',
      sort_order: prev.length,
    }])
  }

  function updateItem(idx: number, field: keyof Draft, value: string) {
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item))
  }

  function removeItem(idx: number) {
    setItems(prev => prev.filter((_, i) => i !== idx))
  }

  async function saveAll() {
    setSaving(true)
    // Delete all existing and re-insert (simplest approach for reordering)
    await supabase.from('agenda_items').delete().eq('event_id', eventId)

    const toInsert = items
      .filter(item => item.title.trim())
      .map((item, i) => ({
        event_id: eventId,
        start_time: item.start_time,
        end_time: item.end_time || null,
        title: item.title,
        speaker: item.speaker || null,
        description: item.description || null,
        sort_order: i,
      }))

    if (toInsert.length > 0) {
      await supabase.from('agenda_items').insert(toInsert)
    }

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const inputCls = "bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"

  return (
    <div className="space-y-3 max-w-2xl">
      {items.map((item, idx) => (
        <div key={item.id} className="bg-gray-900 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <GripVertical size={16} className="text-gray-600" />
            <span className="text-xs text-gray-400 font-medium">Pass {idx + 1}</span>
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="ml-auto text-gray-600 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              value={item.start_time}
              onChange={e => updateItem(idx, 'start_time', e.target.value)}
              className={inputCls}
              placeholder="09:00"
            />
            <input
              value={item.end_time || ''}
              onChange={e => updateItem(idx, 'end_time', e.target.value)}
              className={inputCls}
              placeholder="09:45 (valfritt)"
            />
          </div>

          <input
            value={item.title}
            onChange={e => updateItem(idx, 'title', e.target.value)}
            className={`${inputCls} w-full`}
            placeholder="Rubrik *"
          />

          <input
            value={item.speaker || ''}
            onChange={e => updateItem(idx, 'speaker', e.target.value)}
            className={`${inputCls} w-full`}
            placeholder="Talare (valfritt)"
          />

          <textarea
            value={item.description || ''}
            onChange={e => updateItem(idx, 'description', e.target.value)}
            className={`${inputCls} w-full`}
            rows={2}
            placeholder="Beskrivning (valfritt)"
          />
        </div>
      ))}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={addItem}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-2 rounded-lg transition-colors"
        >
          <Plus size={14} /> Lägg till pass
        </button>

        <button
          type="button"
          onClick={saveAll}
          disabled={saving}
          className="flex items-center gap-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Save size={14} />
          {saving ? 'Sparar...' : saved ? '✓ Sparat!' : 'Spara program'}
        </button>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Event } from '@/lib/types'

interface Props {
  event?: Event
}

const DEFAULTS = {
  name: '',
  slug: '',
  description: '',
  date: '',
  end_date: '',
  is_public: false,
  vimeo_id: '',
  vimeo_chat_url: '',
  brand_primary_color: '#1a1a2e',
  brand_accent_color: '#e94560',
  brand_text_color: '#ffffff',
  brand_bg_color: '#16213e',
  logo_url: '',
}

export default function EventForm({ event }: Props) {
  const isNew = !event
  const router = useRouter()
  const supabase = createClient()

  const [form, setForm] = useState({
    name: event?.name ?? DEFAULTS.name,
    slug: event?.slug ?? DEFAULTS.slug,
    description: event?.description ?? DEFAULTS.description,
    date: event?.date ? event.date.slice(0, 16) : DEFAULTS.date,
    end_date: event?.end_date ? event.end_date.slice(0, 16) : DEFAULTS.end_date,
    is_public: event?.is_public ?? DEFAULTS.is_public,
    vimeo_id: event?.vimeo_id ?? DEFAULTS.vimeo_id,
    vimeo_chat_url: event?.vimeo_chat_url ?? DEFAULTS.vimeo_chat_url,
    brand_primary_color: event?.brand_primary_color ?? DEFAULTS.brand_primary_color,
    brand_accent_color: event?.brand_accent_color ?? DEFAULTS.brand_accent_color,
    brand_text_color: event?.brand_text_color ?? DEFAULTS.brand_text_color,
    brand_bg_color: event?.brand_bg_color ?? DEFAULTS.brand_bg_color,
    logo_url: event?.logo_url ?? DEFAULTS.logo_url,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function autoSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/å/g, 'a').replace(/ä/g, 'a').replace(/ö/g, 'o')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const payload = {
      name: form.name,
      slug: form.slug,
      description: form.description || null,
      date: form.date,
      end_date: form.end_date || null,
      is_public: form.is_public,
      vimeo_id: form.vimeo_id || null,
      vimeo_chat_url: form.vimeo_chat_url || null,
      brand_primary_color: form.brand_primary_color,
      brand_accent_color: form.brand_accent_color,
      brand_text_color: form.brand_text_color,
      brand_bg_color: form.brand_bg_color,
      logo_url: form.logo_url || null,
      updated_at: new Date().toISOString(),
    }

    if (isNew) {
      const { error: err } = await supabase.from('events').insert(payload)
      if (err) { setError(err.message); setSaving(false); return }
    } else {
      const { error: err } = await supabase.from('events').update(payload).eq('id', event!.id)
      if (err) { setError(err.message); setSaving(false); return }
    }

    router.push('/admin/events')
    router.refresh()
  }

  async function deleteEvent() {
    if (!event) return
    if (!confirm(`Är du säker på att du vill ta bort "${event.name}"?`)) return
    await supabase.from('events').delete().eq('id', event.id)
    router.push('/admin/events')
    router.refresh()
  }

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <label className="block text-sm text-gray-400 mb-1">{label}</label>
      {children}
    </div>
  )

  const inputCls = "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"

  return (
    <form onSubmit={save} className="space-y-8 max-w-2xl">
      {/* Basic info */}
      <section className="bg-gray-900 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-white">Grundinfo</h2>

        <Field label="Namn *">
          <input
            required
            value={form.name}
            onChange={e => {
              set('name', e.target.value)
              if (isNew) set('slug', autoSlug(e.target.value))
            }}
            className={inputCls}
            placeholder="Förändringsledningsdagen 2026"
          />
        </Field>

        <Field label="Slug (URL) *">
          <input
            required
            value={form.slug}
            onChange={e => set('slug', e.target.value)}
            className={inputCls}
            placeholder="forandringsledningsdagen-2026"
          />
          <p className="text-xs text-gray-500 mt-1">/event/{form.slug || '…'}</p>
        </Field>

        <Field label="Beskrivning">
          <textarea
            value={form.description}
            onChange={e => set('description', e.target.value)}
            className={inputCls}
            rows={3}
            placeholder="Kort beskrivning av eventet..."
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Startdatum *">
            <input
              required
              type="datetime-local"
              value={form.date}
              onChange={e => set('date', e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Slutdatum">
            <input
              type="datetime-local"
              value={form.end_date}
              onChange={e => set('end_date', e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_public"
            checked={form.is_public}
            onChange={e => set('is_public', e.target.checked)}
            className="w-4 h-4 rounded"
          />
          <label htmlFor="is_public" className="text-sm text-gray-300">
            Publik (syns utan inloggning)
          </label>
        </div>
      </section>

      {/* Vimeo */}
      <section className="bg-gray-900 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-white">Vimeo Streaming</h2>
        <Field label="Vimeo Event ID">
          <input
            value={form.vimeo_id}
            onChange={e => set('vimeo_id', e.target.value)}
            className={inputCls}
            placeholder="123456789"
          />
          <p className="text-xs text-gray-500 mt-1">
            Hittas i Vimeo under Live Events — används för embed-spelaren.
          </p>
        </Field>
        <Field label="Vimeo Chat URL (valfritt)">
          <input
            value={form.vimeo_chat_url}
            onChange={e => set('vimeo_chat_url', e.target.value)}
            className={inputCls}
            placeholder="https://vimeo.com/..."
          />
        </Field>
      </section>

      {/* Branding */}
      <section className="bg-gray-900 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-white">Varumärke & Design</h2>

        <Field label="Logga (URL)">
          <input
            value={form.logo_url}
            onChange={e => set('logo_url', e.target.value)}
            className={inputCls}
            placeholder="https://..."
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Primärfärg (header)">
            <div className="flex gap-2">
              <input
                type="color"
                value={form.brand_primary_color}
                onChange={e => set('brand_primary_color', e.target.value)}
                className="h-9 w-12 rounded cursor-pointer bg-transparent border border-gray-700"
              />
              <input
                value={form.brand_primary_color}
                onChange={e => set('brand_primary_color', e.target.value)}
                className={inputCls}
                placeholder="#1a1a2e"
              />
            </div>
          </Field>

          <Field label="Accentfärg (knappar)">
            <div className="flex gap-2">
              <input
                type="color"
                value={form.brand_accent_color}
                onChange={e => set('brand_accent_color', e.target.value)}
                className="h-9 w-12 rounded cursor-pointer bg-transparent border border-gray-700"
              />
              <input
                value={form.brand_accent_color}
                onChange={e => set('brand_accent_color', e.target.value)}
                className={inputCls}
                placeholder="#e94560"
              />
            </div>
          </Field>

          <Field label="Bakgrundsfärg">
            <div className="flex gap-2">
              <input
                type="color"
                value={form.brand_bg_color}
                onChange={e => set('brand_bg_color', e.target.value)}
                className="h-9 w-12 rounded cursor-pointer bg-transparent border border-gray-700"
              />
              <input
                value={form.brand_bg_color}
                onChange={e => set('brand_bg_color', e.target.value)}
                className={inputCls}
                placeholder="#16213e"
              />
            </div>
          </Field>

          <Field label="Textfärg">
            <div className="flex gap-2">
              <input
                type="color"
                value={form.brand_text_color}
                onChange={e => set('brand_text_color', e.target.value)}
                className="h-9 w-12 rounded cursor-pointer bg-transparent border border-gray-700"
              />
              <input
                value={form.brand_text_color}
                onChange={e => set('brand_text_color', e.target.value)}
                className={inputCls}
                placeholder="#ffffff"
              />
            </div>
          </Field>
        </div>

        {/* Preview */}
        <div
          className="rounded-xl p-4 mt-2"
          style={{ backgroundColor: form.brand_primary_color }}
        >
          <p className="text-sm font-medium" style={{ color: form.brand_text_color }}>
            Förhandsvisning
          </p>
          <p className="text-xs opacity-60 mt-0.5" style={{ color: form.brand_text_color }}>
            Så här ser eventkortet ut
          </p>
          <span
            className="inline-block mt-2 text-xs px-3 py-1 rounded-full"
            style={{ backgroundColor: form.brand_accent_color, color: form.brand_text_color }}
          >
            Se event →
          </span>
        </div>
      </section>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex items-center justify-between">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition-colors text-sm"
        >
          {saving ? 'Sparar...' : isNew ? 'Skapa event' : 'Spara ändringar'}
        </button>

        {!isNew && (
          <button
            type="button"
            onClick={deleteEvent}
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
          >
            Ta bort event
          </button>
        )}
      </div>
    </form>
  )
}

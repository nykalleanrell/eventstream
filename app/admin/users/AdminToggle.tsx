'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  userId: string
  isAdmin: boolean
}

export default function AdminToggle({ userId, isAdmin }: Props) {
  const [admin, setAdmin] = useState(isAdmin)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function toggle() {
    setLoading(true)
    const newVal = !admin
    await supabase.from('profiles').update({ is_admin: newVal }).eq('id', userId)
    setAdmin(newVal)
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${admin ? 'bg-blue-600' : 'bg-gray-700'} disabled:opacity-50`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${admin ? 'translate-x-4' : 'translate-x-1'}`}
      />
    </button>
  )
}

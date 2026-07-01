export interface Event {
  id: string
  name: string
  slug: string
  description: string | null
  date: string
  end_date: string | null
  is_public: boolean
  vimeo_id: string | null
  vimeo_chat_url: string | null
  brand_primary_color: string
  brand_accent_color: string
  brand_text_color: string
  brand_bg_color: string
  logo_url: string | null
  created_at: string
  updated_at: string
}

export interface AgendaItem {
  id: string
  event_id: string
  start_time: string
  end_time: string | null
  title: string
  speaker: string | null
  description: string | null
  sort_order: number
}

export interface ChatMessage {
  id: string
  event_id: string
  user_id: string
  display_name: string
  content: string
  created_at: string
}

export interface Question {
  id: string
  event_id: string
  user_id: string
  display_name: string
  content: string
  answer: string | null
  is_answered: boolean
  is_visible: boolean
  created_at: string
}

export interface EventAccess {
  id: string
  event_id: string
  user_id: string
  created_at: string
}

export interface Profile {
  id: string
  email: string
  display_name: string
  is_admin: boolean
  created_at: string
}

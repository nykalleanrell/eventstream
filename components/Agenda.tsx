import { AgendaItem } from '@/lib/types'
import { Clock, User } from 'lucide-react'

interface Props {
  items: AgendaItem[]
  accentColor: string
}

export default function Agenda({ items, accentColor }: Props) {
  if (items.length === 0) {
    return (
      <div className="p-4 text-center text-white/40 text-sm">
        Program kommer publiceras snart.
      </div>
    )
  }

  return (
    <div className="p-3 space-y-2 overflow-y-auto chat-scroll">
      {items.map((item, i) => (
        <div key={item.id} className="flex gap-3">
          {/* Timeline line */}
          <div className="flex flex-col items-center">
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0 mt-1"
              style={{ backgroundColor: accentColor }}
            />
            {i < items.length - 1 && (
              <div className="w-px flex-1 bg-white/10 mt-1" />
            )}
          </div>

          <div className="pb-4 flex-1">
            <div className="flex items-center gap-2 text-xs text-white/50 mb-0.5">
              <Clock size={11} />
              <span>{item.start_time}{item.end_time ? ` – ${item.end_time}` : ''}</span>
            </div>
            <p className="text-sm font-medium text-white">{item.title}</p>
            {item.speaker && (
              <div className="flex items-center gap-1 mt-0.5 text-xs text-white/50">
                <User size={11} />
                <span>{item.speaker}</span>
              </div>
            )}
            {item.description && (
              <p className="mt-1 text-xs text-white/40">{item.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

import EventForm from '@/components/EventForm'
import { Link } from 'react-router-dom'

export default function NewEvent() {
  return (
    <div className="p-8">
      <Link to="/admin/events" className="text-sm text-gray-400 hover:text-white mb-4 block">← Alla event</Link>
      <h1 className="text-2xl font-bold text-white mb-6">Nytt event</h1>
      <EventForm />
    </div>
  )
}

import EventForm from '@/components/EventForm'

export default function NewEventPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Nytt event</h1>
      <EventForm />
    </div>
  )
}

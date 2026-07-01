import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { LayoutDashboard, Calendar, Users } from 'lucide-react'

export default function AdminLayout() {
  const { signOut } = useAuth()
  const { pathname } = useLocation()

  const nav = [
    { to: '/admin', label: 'Översikt', icon: <LayoutDashboard size={16} />, exact: true },
    { to: '/admin/events', label: 'Event', icon: <Calendar size={16} /> },
    { to: '/admin/users', label: 'Användare', icon: <Users size={16} /> },
  ]

  return (
    <div className="min-h-screen flex bg-gray-950">
      <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">
        <div className="px-4 py-5 border-b border-gray-800">
          <span className="text-white font-bold text-sm">EventStream Admin</span>
        </div>
        <nav className="p-3 space-y-1 flex-1">
          {nav.map(item => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to)
            return (
              <Link key={item.to} to={item.to}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${active ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                {item.icon}{item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-gray-800 space-y-1">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white transition-colors">← Till sajten</Link>
          <button onClick={signOut} className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white transition-colors">Logga ut</button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

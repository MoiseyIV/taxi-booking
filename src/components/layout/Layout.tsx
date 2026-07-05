import { NavLink, Outlet } from 'react-router-dom'
import { Home, Calendar, Dumbbell, User, Settings } from 'lucide-react'

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/calendario', icon: Calendar, label: 'Calendario' },
  { to: '/split', icon: Dumbbell, label: 'Split' },
  { to: '/corpo', icon: User, label: 'Corpo' },
  { to: '/impostazioni', icon: Settings, label: 'Altro' },
]

export function Layout() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <main className="flex-1 min-h-0 overflow-y-auto safe-top">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-lg border-t border-surface-light">
        <div className="flex justify-around items-center h-16 max-w-lg mx-auto safe-bottom">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 transition-colors ${
                  isActive ? 'text-primary' : 'text-text-muted'
                }`
              }
            >
              <Icon size={22} strokeWidth={2} />
              <span className="text-[10px] font-medium">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

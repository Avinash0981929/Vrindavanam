import { Link, useLocation } from 'react-router-dom'

const navLinks = [
  { path: '/',         label: 'Home',     icon: '🏠' },
  { path: '/design',   label: 'Design',   icon: '🗺️' },
  { path: '/plants',   label: 'Plants',   icon: '🌿' },
  { path: '/simulate', label: 'Simulate', icon: '🌱' },
]

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className="bg-green-900 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <div>
            <div className="font-bold text-lg leading-tight">Vrindavanam</div>
            <div className="text-green-300 text-xs">Permaculture Farm Designer</div>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`
                flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all
                ${location.pathname === link.path
                  ? 'bg-green-700 text-white'
                  : 'text-green-200 hover:bg-green-800 hover:text-white'}
              `}
            >
              <span>{link.icon}</span>
              <span className="hidden sm:inline">{link.label}</span>
            </Link>
          ))}
        </div>

      </div>
    </nav>
  )
}
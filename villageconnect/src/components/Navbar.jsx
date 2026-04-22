import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const avatarColors = ['bg-village-earth', 'bg-village-sky', 'bg-purple-500', 'bg-pink-500', 'bg-teal-600']

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinks = user
    ? isAdmin
      ? [
          { to: '/admin', label: 'All Complaints' },
          { to: '/', label: 'Services' },
          { to: '/forum', label: 'Forum' },
        ]
      : [
          { to: '/complaints', label: 'My Complaints' },
          { to: '/', label: 'Services' },
          { to: '/forum', label: 'Forum' },
        ]
    : [
        { to: '/', label: 'Services' },
        { to: '/forum', label: 'Forum' },
      ]

  const userId = user?.id || user?._id?.toString() || ''
  const avatarColor = avatarColors[userId ? userId.charCodeAt(userId.length - 1) % avatarColors.length : 0]

  return (
    <header className="bg-village-green text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to={user ? (isAdmin ? '/admin' : '/complaints') : '/'} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-village-green-light rounded-full flex items-center justify-center">
              <span className="text-village-green font-bold text-sm">V</span>
            </div>
            <span className="font-display font-semibold text-xl tracking-tight">
              Village<span className="text-village-green-light">Connect</span>
            </span>
            {isAdmin && (
              <span className="hidden sm:inline text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-medium">
                Admin
              </span>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors duration-150 ${
                    isActive ? 'text-village-green-light border-b-2 border-village-green-light pb-0.5' : 'text-green-100 hover:text-white'
                  }`}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 hover:bg-green-700 rounded-xl px-3 py-1.5 transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${avatarColor}`}>
                    {user.avatar}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-medium text-white leading-tight">{user.name.split(' ')[0]}</p>
                    <p className="text-xs text-green-300 leading-tight">{user.village || 'Admin'}</p>
                  </div>
                  <svg className={`w-3.5 h-3.5 text-green-300 transition-transform ${profileOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 z-20 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                        {user.village && <p className="text-xs text-village-green font-medium mt-0.5">📍 {user.village}</p>}
                      </div>
                      <div className="py-1">
                        {isAdmin
                          ? <Link to="/admin" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">🏠 Admin Dashboard</Link>
                          : <Link to="/complaints" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">📋 My Complaints</Link>}
                        <Link to="/" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">🏘️ Services</Link>
                      </div>
                      <div className="border-t border-gray-100 py-1">
                        <button onClick={() => { setProfileOpen(false); handleLogout() }}
                          className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="text-sm font-medium bg-white text-village-green px-4 py-1.5 rounded-lg hover:bg-green-50 transition-colors">
                Sign In
              </Link>
            )}
            <button className="md:hidden p-2 rounded-lg hover:bg-green-700 transition-colors" onClick={() => setMenuOpen(!menuOpen)}>
              <div className="space-y-1.5">
                <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? 'opacity-0' : ''}`} />
                <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
              </div>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-green-700 mt-2 pt-3">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block py-2.5 px-3 text-sm font-medium rounded-lg mb-1 transition-colors ${
                    isActive ? 'bg-green-700 text-white' : 'text-green-100 hover:bg-green-700'
                  }`}>
                {link.label}
              </NavLink>
            ))}
            {user && (
              <button onClick={handleLogout} className="block w-full text-left py-2.5 px-3 text-sm font-medium text-red-300 hover:bg-green-700 rounded-lg mt-2">
                Sign Out
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

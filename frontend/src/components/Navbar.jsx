import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Sun, Moon, Mic2, History, LayoutDashboard, Info, User } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()

  const navItem = (to, label, Icon) => (
    <Link
      to={to}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        location.pathname === to
          ? 'bg-primary-600 text-white'
          : 'text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-800'
      }`}
    >
      <Icon size={16} />
      {label}
    </Link>
  )

  return (
    <nav className="sticky top-0 z-30 backdrop-blur bg-white/80 dark:bg-gray-950/80 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white">
          <Mic2 className="text-primary-600" size={22} />
          Conversation Mirror
        </Link>

        <div className="flex items-center gap-2">
          {navItem('/', 'Analyze', LayoutDashboard)}
          {navItem('/history', 'History', History)}
          {navItem('/about', 'About', Info)}
          {navItem('/profile', 'Profile', User)}
          <button
            onClick={toggleTheme}
            className="ml-2 p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </nav>
  )
}

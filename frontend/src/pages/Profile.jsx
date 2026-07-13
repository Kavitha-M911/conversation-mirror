import React, { useEffect, useState } from 'react'
import { User, Mail, Save } from 'lucide-react'

/**
 * Lightweight local "profile" - no backend auth required for the hackathon
 * build. Name/email are stored in localStorage and simply used to
 * personalize the greeting; swap in real auth (e.g. JWT + /login) for
 * production use.
 */
export default function Profile() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setName(localStorage.getItem('cm_name') || '')
    setEmail(localStorage.getItem('cm_email') || '')
  }, [])

  const handleSave = () => {
    localStorage.setItem('cm_name', name)
    localStorage.setItem('cm_email', email)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-lg">
            {name ? name[0].toUpperCase() : <User size={20} />}
          </div>
          <div>
            <h1 className="font-bold text-gray-900 dark:text-white">Your Profile</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Stored locally on this device</p>
          </div>
        </div>

        <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full mb-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white/60 dark:bg-gray-900/60 px-4 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        <label className="block text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
          <Mail size={12} /> Email (optional)
        </label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full mb-6 rounded-xl border border-gray-300 dark:border-gray-700 bg-white/60 dark:bg-gray-900/60 px-4 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        <button
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 rounded-xl transition-colors"
        >
          <Save size={16} /> {saved ? 'Saved!' : 'Save Profile'}
        </button>
      </div>
    </div>
  )
}

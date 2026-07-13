import React from 'react'
import { Briefcase, Users, Presentation, Heart } from 'lucide-react'

export const CONVERSATION_MODES = [
  { id: 'interview', label: 'Interview', icon: Briefcase },
  { id: 'meeting', label: 'Meeting', icon: Users },
  { id: 'presentation', label: 'Presentation', icon: Presentation },
  { id: 'relationship', label: 'Relationship', icon: Heart },
]

/**
 * Lets the user tag the conversation type. This is sent to the backend
 * and folded into the LLM prompt so feedback is contextually relevant
 * (e.g. "professionalism" matters more for interviews than casual chats).
 */
export default function ModeSelector({ mode, setMode }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {CONVERSATION_MODES.map((m) => (
        <button
          key={m.id}
          onClick={() => setMode(m.id)}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium border transition-colors ${
            mode === m.id
              ? 'bg-primary-600 border-primary-600 text-white'
              : 'bg-white/60 dark:bg-gray-900/60 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
          }`}
        >
          <m.icon size={14} /> {m.label}
        </button>
      ))}
    </div>
  )
}

import React from 'react'
import { Award, Ear, MessageSquareText, Presentation, HeartHandshake } from 'lucide-react'

/**
 * Client-side badge computation based on returned scores.
 * Purely presentational - thresholds are heuristic, not scientific.
 */
const BADGE_DEFS = [
  {
    id: 'excellent_listener',
    label: 'Excellent Listener',
    icon: Ear,
    check: (a) => a.empathy_score >= 80 && a.estimated_interruptions <= 1,
  },
  {
    id: 'clear_speaker',
    label: 'Clear Speaker',
    icon: MessageSquareText,
    check: (a) => a.clarity_score >= 80 && a.filler_word_count <= 5,
  },
  {
    id: 'empathetic_communicator',
    label: 'Empathetic Communicator',
    icon: HeartHandshake,
    check: (a) => a.empathy_score >= 75,
  },
  {
    id: 'confident_presenter',
    label: 'Confident Presenter',
    icon: Presentation,
    check: (a) => a.confidence_score >= 80,
  },
]

export default function Badges({ analysis }) {
  const earned = BADGE_DEFS.filter((b) => b.check(analysis))

  if (earned.length === 0) return null

  return (
    <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Award size={18} className="text-yellow-500" />
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          Badges Earned
        </h3>
      </div>
      <div className="flex flex-wrap gap-3">
        {earned.map((b) => (
          <div
            key={b.id}
            className="flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 text-white text-xs font-medium shadow"
          >
            <b.icon size={14} />
            {b.label}
          </div>
        ))}
      </div>
    </div>
  )
}

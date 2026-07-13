import React from 'react'
import { Info } from 'lucide-react'

/**
 * Persistent disclaimer that AI-generated scores are estimates, not facts.
 * Shown on Home (before/after analysis) and Dashboard/History views.
 */
export default function Disclaimer({ compact = false }) {
  return (
    <div
      className={`flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
      }`}
    >
      <Info size={compact ? 14 : 16} className="mt-0.5 shrink-0" />
      <p>
        Scores, badges, and personality-style insights (confidence, empathy, clarity, etc.)
        are <strong>AI-generated estimates</strong> based on text patterns only. They are
        not clinical, psychological, or objective assessments — use them as a reflection
        prompt, not a verdict.
      </p>
    </div>
  )
}

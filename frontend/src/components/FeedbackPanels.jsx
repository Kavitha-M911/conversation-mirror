import React from 'react'
import { CheckCircle2, AlertTriangle, Lightbulb, Sparkles } from 'lucide-react'

function FeedbackBlock({ icon: Icon, title, items, accent }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Icon size={18} className={accent} />
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items?.map((item, i) => (
          <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex gap-2">
            <span className="text-gray-300 dark:text-gray-600">&bull;</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function FeedbackPanels({ analysis }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FeedbackBlock
        icon={CheckCircle2}
        title="Positive Habits"
        items={analysis.strengths}
        accent="text-emerald-500"
      />
      <FeedbackBlock
        icon={AlertTriangle}
        title="Areas for Improvement"
        items={analysis.weaknesses}
        accent="text-amber-500"
      />
      <FeedbackBlock
        icon={Lightbulb}
        title="Personalized Coaching Tips"
        items={analysis.suggestions}
        accent="text-primary-500"
      />
      <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl shadow-sm p-5 text-white">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={18} />
          <h3 className="text-sm font-semibold">Motivational Summary</h3>
        </div>
        <p className="text-sm leading-relaxed opacity-95">{analysis.motivational_summary}</p>
      </div>
    </div>
  )
}

import React, { useState, useMemo } from 'react'
import { ArrowRight, TrendingUp, TrendingDown, Minus, GitCompare } from 'lucide-react'

const METRICS = [
  { key: 'communication_score', label: 'Communication' },
  { key: 'confidence_score', label: 'Confidence' },
  { key: 'clarity_score', label: 'Clarity' },
  { key: 'empathy_score', label: 'Empathy' },
  { key: 'professionalism_score', label: 'Professionalism' },
  { key: 'filler_word_count', label: 'Filler Words', lowerIsBetter: true },
]

function DeltaBadge({ delta, lowerIsBetter }) {
  const isGood = lowerIsBetter ? delta < 0 : delta > 0
  const isFlat = delta === 0
  const Icon = isFlat ? Minus : isGood ? TrendingUp : TrendingDown
  const color = isFlat
    ? 'text-gray-400 bg-gray-100 dark:bg-gray-800'
    : isGood
    ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40'
    : 'text-rose-600 bg-rose-50 dark:bg-rose-950/40'

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      <Icon size={12} />
      {delta > 0 ? '+' : ''}
      {delta}
    </span>
  )
}

export default function CompareAnalyses({ history }) {
  // Default: compare the earliest and the most recent session
  const sorted = useMemo(
    () => [...history].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    [history]
  )
  const [beforeId, setBeforeId] = useState(sorted[0]?.id)
  const [afterId, setAfterId] = useState(sorted[sorted.length - 1]?.id)

  const before = history.find((h) => h.id === Number(beforeId))
  const after = history.find((h) => h.id === Number(afterId))

  if (history.length < 2) {
    return (
      <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-gray-800 p-6 text-center text-sm text-gray-400">
        Run at least 2 analyses to unlock before/after comparison.
      </div>
    )
  }

  return (
    <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
      <div className="flex items-center gap-2 mb-4">
        <GitCompare size={18} className="text-primary-500" />
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          Before / After Comparison
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 mb-6">
        <select
          value={beforeId}
          onChange={(e) => setBeforeId(e.target.value)}
          className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200"
        >
          {sorted.map((h) => (
            <option key={h.id} value={h.id}>
              {h.title} - {new Date(h.created_at).toLocaleDateString()}
            </option>
          ))}
        </select>

        <ArrowRight className="mx-auto text-gray-400 hidden sm:block" size={18} />

        <select
          value={afterId}
          onChange={(e) => setAfterId(e.target.value)}
          className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200"
        >
          {sorted.map((h) => (
            <option key={h.id} value={h.id}>
              {h.title} - {new Date(h.created_at).toLocaleDateString()}
            </option>
          ))}
        </select>
      </div>

      {before && after && (
        <div className="space-y-2">
          {METRICS.map((m) => {
            const beforeVal = before[m.key] ?? 0
            const afterVal = after[m.key] ?? 0
            const delta = Math.round((afterVal - beforeVal) * 10) / 10
            return (
              <div
                key={m.key}
                className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
              >
                <span className="text-sm text-gray-600 dark:text-gray-300">{m.label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400 w-10 text-right">{beforeVal}</span>
                  <ArrowRight size={14} className="text-gray-300" />
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-100 w-10">
                    {afterVal}
                  </span>
                  <DeltaBadge delta={delta} lowerIsBetter={m.lowerIsBetter} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
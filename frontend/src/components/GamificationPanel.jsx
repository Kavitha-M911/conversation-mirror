import React, { useMemo } from 'react'
import { Flame, Trophy, Star, Zap, Target, TrendingUp } from 'lucide-react'

/**
 * Computes gamification stats purely client-side from the history list -
 * no backend changes needed. Streak = consecutive calendar days with at
 * least one analysis. Level = based on total sessions completed.
 */
function computeStreak(history) {
  if (history.length === 0) return 0
  const days = [
    ...new Set(history.map((h) => new Date(h.created_at).toDateString())),
  ]
    .map((d) => new Date(d))
    .sort((a, b) => b - a)

  let streak = 1
  for (let i = 0; i < days.length - 1; i++) {
    const diffDays = Math.round((days[i] - days[i + 1]) / (1000 * 60 * 60 * 24))
    if (diffDays === 1) {
      streak++
    } else {
      break
    }
  }
  // If the most recent session isn't today or yesterday, streak is "broken"
  const daysSinceLast = Math.round((new Date() - days[0]) / (1000 * 60 * 60 * 24))
  return daysSinceLast <= 1 ? streak : 0
}

function levelFromSessions(count) {
  if (count >= 20) return { level: 5, label: 'Master Communicator' }
  if (count >= 10) return { level: 4, label: 'Confident Speaker' }
  if (count >= 5) return { level: 3, label: 'Rising Communicator' }
  if (count >= 2) return { level: 2, label: 'Getting Started' }
  return { level: 1, label: 'New Speaker' }
}

const MILESTONE_BADGES = [
  { id: 'first_session', label: 'First Steps', icon: Star, check: (h) => h.length >= 1 },
  { id: 'five_sessions', label: '5 Sessions Strong', icon: Target, check: (h) => h.length >= 5 },
  { id: 'ten_sessions', label: 'Century Club Warmup (10)', icon: Trophy, check: (h) => h.length >= 10 },
  {
    id: 'three_day_streak',
    label: '3-Day Streak',
    icon: Flame,
    check: (h) => computeStreak(h) >= 3,
  },
  {
    id: 'improver',
    label: 'Visible Improvement',
    icon: TrendingUp,
    check: (h) => {
      if (h.length < 2) return false
      const sorted = [...h].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      const first = sorted[0].communication_score
      const last = sorted[sorted.length - 1].communication_score
      return last - first >= 10
    },
  },
]

export default function GamificationPanel({ history }) {
  const streak = useMemo(() => computeStreak(history), [history])
  const { level, label } = levelFromSessions(history.length)
  const earnedBadges = MILESTONE_BADGES.filter((b) => b.check(history))
  const nextLevelAt = [0, 2, 5, 10, 20][level] ?? null
  const progressToNext = nextLevelAt
    ? Math.min(100, Math.round((history.length / nextLevelAt) * 100))
    : 100

  return (
    <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl shadow-sm p-6 text-white">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs uppercase tracking-wide opacity-80">Level {level}</p>
          <h3 className="text-lg font-bold">{label}</h3>
        </div>
        <div className="flex items-center gap-2 bg-white/15 rounded-full px-3 py-1.5">
          <Flame size={16} className={streak > 0 ? 'text-orange-300' : 'opacity-50'} />
          <span className="text-sm font-semibold">{streak} day streak</span>
        </div>
      </div>

      {nextLevelAt && (
        <div className="mb-5">
          <div className="flex justify-between text-xs opacity-80 mb-1">
            <span>{history.length} sessions</span>
            <span>Level {level + 1} at {nextLevelAt}</span>
          </div>
          <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-700"
              style={{ width: `${progressToNext}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {earnedBadges.map((b) => (
          <div
            key={b.id}
            className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full text-xs font-medium"
          >
            <b.icon size={13} /> {b.label}
          </div>
        ))}
        {earnedBadges.length === 0 && (
          <p className="text-xs opacity-75">
            Complete your first analysis to start earning badges.
          </p>
        )}
      </div>
    </div>
  )
}
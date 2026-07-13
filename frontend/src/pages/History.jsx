import React, { useEffect, useState } from 'react'
import { Loader2, Download, Clock } from 'lucide-react'
import { getHistory, getReportUrl } from '../api/client.js'
import { ProgressOverTimeChart } from '../components/Charts.jsx'
import Disclaimer from '../components/Disclaimer.jsx'

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getHistory()
      .then(setHistory)
      .catch(() => setError('Could not load history. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-500">
        <Loader2 className="animate-spin mr-2" size={20} /> Loading history...
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
        Your Progress
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Compare past analyses and track improvement over time.
      </p>

      <div className="mb-6">
        <Disclaimer compact />
      </div>

      {error && <p className="text-rose-600 text-sm mb-4">{error}</p>}

      {history.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          No analyses yet. Run your first analysis from the Analyze page.
        </div>
      ) : (
        <>
          <div className="mb-6">
            <ProgressOverTimeChart history={history} />
          </div>

          <div className="space-y-3">
            {history.map((h) => (
              <div
                key={h.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-gray-800 p-4"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{h.title}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <Clock size={12} /> {new Date(h.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    Communication: <span className="font-semibold">{h.communication_score}</span>
                  </div>
                  <a
                    href={getReportUrl(h.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs font-medium bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700"
                  >
                    <Download size={12} /> PDF
                  </a>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

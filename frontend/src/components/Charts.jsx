import React from 'react'
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const PALETTE = ['#6366f1', '#f59e0b', '#10b981', '#ec4899', '#3b82f6']

export function SpeakingBalanceChart({ balance }) {
  const labels = Object.keys(balance || {})
  const values = Object.values(balance || {})

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
        Speaking Balance
      </h3>
      <Doughnut
        data={{
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: PALETTE,
              borderWidth: 0,
            },
          ],
        }}
        options={{
          plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af' } } },
        }}
      />
    </div>
  )
}

export function MetricsBarChart({ scores }) {
  const labels = Object.keys(scores)
  const values = Object.values(scores)

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
        Communication Metrics
      </h3>
      <Bar
        data={{
          labels,
          datasets: [
            {
              label: 'Score',
              data: values,
              backgroundColor: '#6366f1',
              borderRadius: 6,
            },
          ],
        }}
        options={{
          scales: {
            y: { min: 0, max: 100, ticks: { color: '#9ca3af' }, grid: { color: '#e5e7eb33' } },
            x: { ticks: { color: '#9ca3af' }, grid: { display: false } },
          },
          plugins: { legend: { display: false } },
        }}
      />
    </div>
  )
}

export function ProgressOverTimeChart({ history }) {
  const sorted = [...history].reverse()
  const labels = sorted.map((h) => new Date(h.created_at).toLocaleDateString())
  const values = sorted.map((h) => h.communication_score)

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
        Communication Score Over Time
      </h3>
      <Bar
        data={{
          labels,
          datasets: [
            {
              label: 'Communication Score',
              data: values,
              backgroundColor: '#10b981',
              borderRadius: 6,
            },
          ],
        }}
        options={{
          scales: {
            y: { min: 0, max: 100, ticks: { color: '#9ca3af' } },
            x: { ticks: { color: '#9ca3af' }, grid: { display: false } },
          },
          plugins: { legend: { display: false } },
        }}
      />
    </div>
  )
}

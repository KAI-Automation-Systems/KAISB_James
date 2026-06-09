'use client'

import type { Session, SessionStatus } from '@/types'
import { formatDate, parseScope } from '@/lib/utils'

interface SessionCardProps {
  session: Session
  onDelete: (id: string) => void
  onOpen: (id: string) => void
}

const statusBadge = {
  active: { label: 'Active', className: 'bg-green-900/40 text-green-300 border border-green-700' },
  paused: { label: 'Paused', className: 'bg-yellow-900/40 text-yellow-300 border border-yellow-700' },
  completed: { label: 'Completed', className: 'bg-gray-800 text-gray-300 border border-gray-700' },
} as const satisfies Record<SessionStatus, { label: string; className: string }>

const complexityBadge = {
  low: 'bg-green-900/50 text-green-300 border border-green-700',
  medium: 'bg-yellow-900/50 text-yellow-300 border border-yellow-700',
  high: 'bg-orange-900/50 text-orange-300 border border-orange-700',
  very_high: 'bg-red-900/50 text-red-300 border border-red-700',
} as const

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>{label}</span>
  )
}

export function SessionCard({ session, onDelete, onOpen }: SessionCardProps) {
  const scope = parseScope(session.result_json)
  const projectTitle = scope?.project_title ?? 'Ongetitelde sessie'
  const complexityLevel = scope?.estimated_complexity?.level
  const budgetMin = scope?.estimated_budget?.range_min
  const budgetMax = scope?.estimated_budget?.range_max

  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-800 bg-gray-900 p-5 transition-colors hover:border-gray-600">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-bold text-white">{projectTitle}</h3>
        <p className="mt-1 text-sm text-gray-400">{formatDate(session.created_at)}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge label={statusBadge[session.status].label} className={statusBadge[session.status].className} />

          {complexityLevel ? (
            <Badge
              label={complexityLevel.replace('_', ' ')}
              className={complexityBadge[complexityLevel]}
            />
          ) : null}

          {budgetMin != null && budgetMax != null ? (
            <Badge
              label={`€${budgetMin.toLocaleString()}–€${budgetMax.toLocaleString()}`}
              className="bg-gray-700 text-gray-200"
            />
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onOpen(session.id)}
          className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-200 transition-colors hover:border-gray-500 hover:text-white"
        >
          Bekijken →
        </button>
        <button
          type="button"
          onClick={() => onDelete(session.id)}
          className="rounded-lg px-2 py-1.5 text-gray-500 transition-colors hover:text-red-400"
          aria-label="Verwijderen"
        >
          ×
        </button>
      </div>
    </div>
  )
}


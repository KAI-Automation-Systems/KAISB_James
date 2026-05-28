'use client'

import { useState } from 'react'
import type { SessionStatus } from '@/types'

interface SessionHeaderProps {
  sessionId: string
  role: 'consultant' | 'backoffice'
  status: SessionStatus
  isConnected: boolean
}

const statusConfig = {
  active: { label: 'Active', dot: 'bg-green-500 animate-pulse', text: 'text-green-400' },
  paused: { label: 'Paused', dot: 'bg-yellow-500', text: 'text-yellow-400' },
  completed: { label: 'Completed', dot: 'bg-gray-500', text: 'text-gray-400' },
} as const

export function SessionHeader({ sessionId, role, status, isConnected }: SessionHeaderProps) {
  const [copied, setCopied] = useState(false)
  const [idCopied, setIdCopied] = useState(false)
  const truncatedId = `${sessionId.slice(0, 8)}...`
  const backofficeUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/backoffice/${sessionId}`
      : `http://localhost:3000/backoffice/${sessionId}`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(backofficeUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCopyId = async () => {
    await navigator.clipboard.writeText(sessionId)
    setIdCopied(true)
    setTimeout(() => setIdCopied(false), 1200)
  }

  const statusStyle = statusConfig[status]

  return (
    <div className="mb-6 border-b border-gray-800 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-gray-400">Live Session</p>
          <div className="relative inline-block">
            <button
              type="button"
              onClick={handleCopyId}
              className="font-mono text-lg text-white transition-colors hover:text-gray-200"
              aria-label="Copy session id"
            >
              {truncatedId}
            </button>
            {idCopied ? (
              <span className="absolute left-0 top-full mt-1 rounded bg-gray-800 px-2 py-1 text-xs text-gray-200">
                Copied!
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${statusStyle.dot}`} />
          <span className={`text-sm font-medium ${statusStyle.text}`}>{statusStyle.label}</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}
          />
          <span className="text-sm text-gray-300">
            {isConnected ? 'Verbonden' : 'Verbroken'}
          </span>
        </div>
      </div>

      {role === 'consultant' ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-400">Backoffice link:</span>
          <code className="rounded bg-gray-800 px-2 py-1 text-xs text-gray-300">
            {backofficeUrl}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded border border-gray-600 px-3 py-1 text-xs text-gray-300 hover:border-gray-400 hover:text-white"
          >
            {copied ? 'Gekopieerd!' : 'Kopiëren'}
          </button>
        </div>
      ) : null}
    </div>
  )
}

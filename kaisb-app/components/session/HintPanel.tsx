'use client'

import { useEffect, useState } from 'react'
import { useSessionStore } from '@/stores/sessionStore'

interface HintPanelProps {
  hints: string[]
}

export function HintPanel({ hints }: HintPanelProps) {
  const [visibleHints, setVisibleHints] = useState<string[]>(hints)
  const [pulse, setPulse] = useState(false)
  const clearHints = useSessionStore((s) => s.clearHints)

  useEffect(() => {
    if (hints.length > visibleHints.length) {
      setPulse(true)
      const timer = setTimeout(() => setPulse(false), 1500)
      return () => clearTimeout(timer)
    }
  }, [hints.length, visibleHints.length])

  useEffect(() => {
    setVisibleHints(hints.slice(-5))
  }, [hints])

  const dismissHint = (index: number) => {
    setVisibleHints((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="border-t border-gray-800 bg-gray-900 p-4">
      <div className="mb-3 flex items-center gap-2">
        <h3 className="text-sm font-semibold text-white">AI Suggesties</h3>
        {pulse ? <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" /> : null}
      </div>

      {visibleHints.length === 0 ? (
        <p className="text-sm text-gray-500">Suggesties verschijnen hier terwijl je typt...</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {visibleHints.map((hint, index) => (
            <span
              key={`${hint}-${index}`}
              className="inline-flex items-center gap-2 rounded-full bg-blue-900 px-3 py-1 text-sm text-blue-200"
            >
              {hint}
              <button
                type="button"
                onClick={() => dismissHint(index)}
                className="text-blue-300 hover:text-white"
                aria-label="Dismiss hint"
              >
                ×
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={() => {
              setVisibleHints([])
              clearHints()
            }}
            className="text-xs text-gray-500 hover:text-gray-300"
          >
            Alles wissen
          </button>
        </div>
      )}
    </div>
  )
}

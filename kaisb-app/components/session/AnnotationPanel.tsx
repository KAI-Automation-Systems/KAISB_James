'use client'

import { useState } from 'react'
import { formatDate } from '@/lib/utils'
import type { SessionAnnotation } from '@/types'

interface AnnotationPanelProps {
  annotations: SessionAnnotation[]
  onAdd: (author: string, content: string) => void
  readOnly?: boolean
}

export function AnnotationPanel({ annotations, onAdd, readOnly = false }: AnnotationPanelProps) {
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')

  const sorted = [...annotations].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !content.trim()) return
    onAdd(author.trim(), content.trim())
    setContent('')
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-gray-800 bg-gray-900">
      <div className="border-b border-gray-800 p-4">
        <h2 className="font-semibold text-white">Notities backoffice</h2>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {sorted.length === 0 ? (
          <p className="text-sm text-gray-500">Nog geen notities.</p>
        ) : (
          sorted.map((annotation) => (
            <div key={annotation.id} className="rounded-lg border border-gray-800 bg-gray-800/50 p-3">
              <p className="text-xs font-bold text-gray-200">{annotation.author}</p>
              <p className="mt-1 text-sm text-gray-300">{annotation.content}</p>
              <p className="mt-2 text-xs text-gray-500">{formatDate(annotation.created_at)}</p>
            </div>
          ))
        )}
      </div>

      {!readOnly ? (
        <form onSubmit={handleSubmit} className="border-t border-gray-800 p-4">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Jouw naam"
            className="mb-2 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:outline-none"
          />
          <textarea
            rows={2}
            maxLength={200}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Notitie toevoegen..."
            className="w-full resize-none rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:outline-none"
          />
          <p className="mt-1 text-right text-xs text-gray-500">{content.length}/200</p>
          <button
            type="submit"
            disabled={!author.trim() || !content.trim()}
            className="mt-2 w-full rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Toevoegen
          </button>
        </form>
      ) : null}
    </aside>
  )
}

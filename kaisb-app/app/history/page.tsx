'use client'

import { useEffect, useMemo, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SessionCard } from '@/components/history/SessionCard'
import { ExportButton } from '@/components/scope/ExportButton'
import { ScopeOutput } from '@/components/scope/ScopeOutput'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { deleteSession, getSession, listSessions } from '@/lib/api'
import { formatDate, parseScope } from '@/lib/utils'
import { useUiStore } from '@/stores/uiStore'
import type { Session } from '@/types'

export default function HistoryPage() {
  const router = useRouter()
  const addToast = useUiStore((s) => s.addToast)
  const openConfirm = useUiStore((s) => s.openConfirm)

  const [sessions, setSessions] = useState<Session[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await listSessions()
        if (cancelled) return
        setSessions(data)
      } catch {
        if (!cancelled) addToast('Kon sessies niet laden', 'error')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [addToast])

  const handleDelete = (id: string) => {
    openConfirm('Sessie verwijderen? Dit kan niet ongedaan worden gemaakt.', () => {
      ;(async () => {
        try {
          await deleteSession(id)
          setSessions((prev) => prev.filter((s) => s.id !== id))
          setSelectedSession((prev) => (prev?.id === id ? null : prev))
          addToast('Sessie verwijderd', 'success')
        } catch {
          addToast('Verwijderen mislukt', 'error')
        }
      })()
    })
  }

  const handleOpen = async (id: string) => {
    try {
      const full = await getSession(id)
      setSelectedSession(full)
    } catch {
      addToast('Kon sessie niet openen', 'error')
    }
  }

  const selectedScope = useMemo(
    () => (selectedSession ? parseScope(selectedSession.result_json) : null),
    [selectedSession],
  )

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <Head>
        <title>Session History — KAISB</title>
      </Head>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Sessie geschiedenis</h1>
        <Link
          href="/scope"
          className="rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-600"
        >
          Nieuwe scope →
        </Link>
      </div>

      {isLoading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner label="Sessies laden..." />
        </div>
      ) : sessions.length === 0 ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="w-full max-w-lg rounded-xl border border-gray-800 bg-gray-900 p-8 text-center">
            <p className="text-lg font-semibold text-white">Nog geen sessies.</p>
            <p className="mt-2 text-sm text-gray-400">Maak een nieuwe scope om te beginnen.</p>
            <div className="mt-6">
              <Link
                href="/scope"
                className="inline-flex rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-600"
              >
                Maak eerste scope →
              </Link>
            </div>
          </div>
        </div>
      ) : selectedSession ? (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setSelectedSession(null)}
            className="text-sm text-gray-400 transition-colors hover:text-white"
          >
            ← Terug naar overzicht
          </button>

          <div className="mt-4 rounded-xl border border-gray-800 bg-gray-900 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-gray-500">Sessie</p>
                <p className="mt-1 font-mono text-sm text-gray-300">{selectedSession.id}</p>
                <p className="mt-2 text-sm text-gray-400">
                  Aangemaakt: {formatDate(selectedSession.created_at)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => router.push(`/session/${selectedSession.id}`)}
                  className="rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-600"
                >
                  Open als Live Session →
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selectedSession.id)}
                  className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-gray-500 hover:text-white"
                >
                  Verwijderen
                </button>
              </div>
            </div>
          </div>

          {selectedScope ? (
            <div className="mt-6">
              <div className="mb-4 flex justify-end">
                <ExportButton scope={selectedScope} projectTitle={selectedScope.project_title} />
              </div>
              <ScopeOutput scope={selectedScope} projectTitle={selectedScope.project_title} />
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-gray-800 bg-gray-900 p-6">
              <p className="font-semibold text-white">Geen scope gegenereerd voor deze sessie.</p>
              <p className="mt-2 text-sm text-gray-400">
                Deze sessie bevat geen resultaatdata om te bekijken.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6">
          <p className="mb-4 text-sm text-gray-500">{sessions.length} sessie(s)</p>
          <div className="space-y-3">
            {sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onDelete={handleDelete}
                onOpen={handleOpen}
              />
            ))}
          </div>
        </div>
      )}
    </main>
  )
}

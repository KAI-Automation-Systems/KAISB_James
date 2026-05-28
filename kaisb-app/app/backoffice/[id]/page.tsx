'use client'

import { useEffect, useMemo, useState } from 'react'
import Head from 'next/head'
import { useParams } from 'next/navigation'
import { ExportButton } from '@/components/scope/ExportButton'
import { IntakeForm } from '@/components/scope/IntakeForm'
import { ScopeOutput } from '@/components/scope/ScopeOutput'
import { AnnotationPanel } from '@/components/session/AnnotationPanel'
import { HintPanel } from '@/components/session/HintPanel'
import { SessionHeader } from '@/components/session/SessionHeader'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { getAnnotations, getSession } from '@/lib/api'
import { useSessionSocket } from '@/lib/hooks/useSessionSocket'
import { parseScope } from '@/lib/utils'
import { useSessionStore } from '@/stores/sessionStore'
import type { Session, SessionInput } from '@/types'

function sessionToFormValues(session: Session): Partial<SessionInput> {
  return {
    consultant_notes: session.consultant_notes,
    desired_outcome: session.desired_outcome ?? undefined,
    existing_tools: session.existing_tools ?? undefined,
    data_privacy: session.data_privacy ?? undefined,
    sector: session.sector ?? undefined,
    budget_indication: session.budget_indication ?? undefined,
  }
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`
  }
  return `${mm}:${ss}`
}

export default function BackofficePage() {
  const params = useParams<{ id: string }>()
  const sessionId = params.id

  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [highlightedField, setHighlightedField] = useState<string | null>(null)

  const session = useSessionStore((s) => s.session)
  const scopeResult = useSessionStore((s) => s.scopeResult)
  const annotations = useSessionStore((s) => s.annotations)
  const isGenerating = useSessionStore((s) => s.isGenerating)
  const aiHints = useSessionStore((s) => s.aiHints)
  const lastUpdatedField = useSessionStore((s) => s.lastUpdatedField)
  const setSession = useSessionStore((s) => s.setSession)
  const setScopeResult = useSessionStore((s) => s.setScopeResult)
  const setAnnotations = useSessionStore((s) => s.setAnnotations)
  const clearLastUpdatedField = useSessionStore((s) => s.clearLastUpdatedField)

  const { isConnected, emitAnnotation, emitGenerateScope } = useSessionSocket(
    sessionId,
    'backoffice',
  )

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await getSession(sessionId)
        if (cancelled) return
        setSession(data)
        const parsed = parseScope(data.result_json)
        if (parsed) setScopeResult(parsed)
        const anns = await getAnnotations(sessionId)
        if (cancelled) return
        setAnnotations(anns)
      } catch {
        if (!cancelled) setNotFound(true)
        return
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [sessionId, setSession, setScopeResult, setAnnotations])

  useEffect(() => {
    if (!session?.created_at) return
    const start = new Date(session.created_at).getTime()
    const tick = () => setElapsed(Date.now() - start)
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [session?.created_at])

  useEffect(() => {
    if (!lastUpdatedField) return
    setHighlightedField(lastUpdatedField)
    const timer = setTimeout(() => {
      setHighlightedField(null)
      clearLastUpdatedField()
    }, 800)
    return () => clearTimeout(timer)
  }, [lastUpdatedField, clearLastUpdatedField])

  const formValues = useMemo(
    () => (session ? sessionToFormValues(session) : undefined),
    [session],
  )

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Head>
          <title>Backoffice — KAISB</title>
        </Head>
        <LoadingSpinner size="lg" label="Sessie laden..." />
      </div>
    )
  }

  if (notFound || !session) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-16">
        <Head>
          <title>Backoffice — KAISB</title>
        </Head>
        <h1 className="text-2xl font-bold text-white">Sessie niet gevonden</h1>
        <p className="mt-2 text-gray-400">
          Deze sessie bestaat niet of is verwijderd.
        </p>
      </main>
    )
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <Head>
        <title>Backoffice — KAISB</title>
      </Head>
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">
          <SessionHeader
            sessionId={sessionId}
            role="backoffice"
            status={session.status}
            isConnected={isConnected}
          />

          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium text-blue-400">
              Live input — consultant is aan het typen
            </p>
            <p className="font-mono text-sm text-gray-400">
              Actief: {formatElapsed(elapsed)}
            </p>
          </div>

          <IntakeForm
            values={formValues}
            readOnly
            hideSubmit
            highlightedField={highlightedField}
          />

          {isGenerating ? (
            <div className="mt-6 flex flex-col items-center gap-3">
              <LoadingSpinner size="md" />
              <p className="text-gray-400">Scope wordt gegenereerd...</p>
            </div>
          ) : (
            <div className="mt-6">
              <button
                type="button"
                onClick={emitGenerateScope}
                disabled={isGenerating}
                className="rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Request scope generatie
              </button>
            </div>
          )}

          {scopeResult ? (
            <div className="mt-8">
              <div className="mb-4 flex justify-end">
                <ExportButton
                  scope={scopeResult}
                  projectTitle={scopeResult.project_title}
                />
              </div>
              <ScopeOutput scope={scopeResult} projectTitle={scopeResult.project_title} />
            </div>
          ) : null}
        </div>
        <HintPanel hints={aiHints} />
      </div>

      <AnnotationPanel
        annotations={annotations}
        onAdd={(author, content) => emitAnnotation(author, content)}
        readOnly={false}
      />
    </div>
  )
}

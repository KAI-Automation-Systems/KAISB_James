'use client'

import { useEffect, useMemo, useState } from 'react'
import Head from 'next/head'
import { useParams, useRouter } from 'next/navigation'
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
import { useUiStore } from '@/stores/uiStore'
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

export default function SessionPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const sessionId = params.id

  const [loading, setLoading] = useState(true)

  const session = useSessionStore((s) => s.session)
  const scopeResult = useSessionStore((s) => s.scopeResult)
  const annotations = useSessionStore((s) => s.annotations)
  const isGenerating = useSessionStore((s) => s.isGenerating)
  const aiHints = useSessionStore((s) => s.aiHints)
  const setSession = useSessionStore((s) => s.setSession)
  const setScopeResult = useSessionStore((s) => s.setScopeResult)
  const setAnnotations = useSessionStore((s) => s.setAnnotations)
  const updateSessionField = useSessionStore((s) => s.updateSessionField)
  const openConfirm = useUiStore((s) => s.openConfirm)

  const { isConnected, emitInputUpdate, emitAnnotation, emitGenerateScope, emitStatusChange } =
    useSessionSocket(sessionId, 'consultant')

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
        if (!cancelled) router.replace('/scope')
        return
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [sessionId, router, setSession, setScopeResult, setAnnotations])

  const formValues = useMemo(
    () => (session ? sessionToFormValues(session) : undefined),
    [session],
  )

  const handleFieldChange = (field: string, value: string | number) => {
    updateSessionField(field, value)
    emitInputUpdate(field, value)
  }

  const handleTogglePause = () => {
    if (!session) return
    emitStatusChange(session.status === 'active' ? 'paused' : 'active')
  }

  const handleCloseSession = () => {
    openConfirm('Weet je zeker dat je deze sessie wilt afsluiten?', () => {
      emitStatusChange('completed')
    })
  }

  if (loading || !session) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Head>
          <title>Live Session — KAISB</title>
        </Head>
        <LoadingSpinner size="lg" label="Sessie laden..." />
      </div>
    )
  }

  const showForm = session.status !== 'completed' && !scopeResult

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <Head>
        <title>Live Session — KAISB</title>
      </Head>
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">
          <SessionHeader
            sessionId={sessionId}
            role="consultant"
            status={session.status}
            isConnected={isConnected}
          />

          {scopeResult ? (
            <div>
              <div className="mb-4 flex justify-end">
                <ExportButton
                  scope={scopeResult}
                  projectTitle={scopeResult.project_title}
                />
              </div>
              <ScopeOutput scope={scopeResult} projectTitle={scopeResult.project_title} />
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleCloseSession}
                  className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:border-gray-400 hover:text-white"
                >
                  Sessie afsluiten
                </button>
              </div>
            </div>
          ) : null}

          {showForm ? (
            <div>
              <IntakeForm
                values={formValues}
                hideSubmit
                onFieldChange={handleFieldChange}
              />
              {isGenerating ? (
                <div className="mt-6 flex flex-col items-center gap-3">
                  <LoadingSpinner size="md" />
                  <p className="text-gray-400">Scope wordt gegenereerd...</p>
                </div>
              ) : (
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:border-gray-400 hover:text-white"
                  >
                    {session.status === 'active' ? 'Pauzeren' : 'Hervatten'}
                  </button>
                  <button
                    type="button"
                    onClick={emitGenerateScope}
                    disabled={isGenerating}
                    className="rounded-lg bg-green-700 px-6 py-2 font-semibold text-white transition-colors hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Finalize &amp; Generate →
                  </button>
                </div>
              )}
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

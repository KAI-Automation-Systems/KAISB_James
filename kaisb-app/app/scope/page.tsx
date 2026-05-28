'use client'

import { useEffect, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/navigation'
import { ExportButton } from '@/components/scope/ExportButton'
import { IntakeForm } from '@/components/scope/IntakeForm'
import { ScopeOutput } from '@/components/scope/ScopeOutput'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { createSession, generateScope, updateSession } from '@/lib/api'
import { parseScope } from '@/lib/utils'
import { useSessionStore } from '@/stores/sessionStore'
import { useUiStore } from '@/stores/uiStore'
import type { SessionInput } from '@/types'

type Step = 'intake' | 'generating' | 'result'

const STATUS_MESSAGES = [
  'Analyseren...',
  'Use cases identificeren...',
  'Architectuur bepalen...',
  'Roadmap opstellen...',
  'Scope afronden...',
] as const

export default function ScopePage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('intake')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [statusIndex, setStatusIndex] = useState(0)

  const scopeResult = useSessionStore((s) => s.scopeResult)
  const setScopeResult = useSessionStore((s) => s.setScopeResult)
  const resetStore = useSessionStore((s) => s.reset)
  const addToast = useUiStore((s) => s.addToast)

  useEffect(() => {
    if (step !== 'generating') return
    const interval = setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUS_MESSAGES.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [step])

  const handleSubmit = async (input: SessionInput) => {
    try {
      const session = await createSession()
      setSessionId(session.id)
      await updateSession(session.id, input)
      setStep('generating')
      setStatusIndex(0)

      const updated = await Promise.race([
        generateScope(session.id),
        new Promise<never>((_, reject) => {
          const t = setTimeout(() => {
            clearTimeout(t)
            reject(new Error('timeout'))
          }, 60000)
        }),
      ])
      const parsed = parseScope(updated.result_json)
      if (!parsed) {
        throw new Error('Kon het scope-resultaat niet verwerken.')
      }

      setScopeResult(parsed)
      setStep('result')
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'timeout') {
        addToast('Scope generation timed out. Please try again.', 'error')
        setStep('intake')
        return
      }
      const message = err instanceof Error ? err.message : 'Scope genereren mislukt.'
      addToast(message, 'error')
      setStep('intake')
    }
  }

  const handleNewScope = () => {
    setSessionId(null)
    resetStore()
    setStep('intake')
  }

  const handleStartLiveSession = () => {
    if (!sessionId) return
    router.push(`/session/${sessionId}`)
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <Head>
        <title>New Scope — KAISB</title>
      </Head>
      {step === 'intake' ? (
        <div>
          <h1 className="text-2xl font-bold">KAI Scope Builder</h1>
          <p className="mb-6 mt-2 text-gray-400">
            Verwerk ruwe klantinput naar een professioneel projectvoorstel.
          </p>
          <IntakeForm onSubmit={handleSubmit} isLoading={false} />
        </div>
      ) : null}

      {step === 'generating' ? (
        <div className="flex flex-col items-center justify-center py-24">
          <LoadingSpinner size="lg" />
          <p className="mt-6 text-lg text-gray-300">{STATUS_MESSAGES[statusIndex]}</p>
        </div>
      ) : null}

      {step === 'result' && scopeResult ? (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <button
              type="button"
              onClick={handleNewScope}
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              ← Nieuwe scope
            </button>
            <ExportButton scope={scopeResult} projectTitle={scopeResult.project_title} />
          </div>
          <ScopeOutput scope={scopeResult} projectTitle={scopeResult.project_title} />
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={handleStartLiveSession}
              className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-green-600"
            >
              Start Live Session →
            </button>
          </div>
        </div>
      ) : null}
    </main>
  )
}

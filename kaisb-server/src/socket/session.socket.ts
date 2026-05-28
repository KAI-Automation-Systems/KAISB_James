import type { Server, Socket } from 'socket.io'
import { generateFullScope, generateHint } from '../services/ai.service'
import {
  addAnnotation,
  getSession,
  saveResult,
  setSessionStatus,
  updateSession,
} from '../services/session.service'
import type { SessionInput, SessionStatus } from '../types'

type JoinSessionPayload = { session_id: string; role: 'consultant' | 'backoffice' }
type InputUpdatePayload = { session_id: string; field: string; value: string | number }
type AnnotationAddPayload = { session_id: string; author: string; content: string }
type GenerateScopePayload = { session_id: string }
type StatusChangePayload = { session_id: string; status: SessionStatus }

export function registerSessionSocket(io: Server): void {
  const hintTimers = new Map<string, NodeJS.Timeout>()

  function scheduleHint(sessionId: string): void {
    const existing = hintTimers.get(sessionId)
    if (existing) clearTimeout(existing)

    const timeout = setTimeout(async () => {
      try {
        const session = await getSession(sessionId)
        if (!session) return
        const hint = await generateHint(session.consultant_notes)
        io.to(sessionId).emit('ai_hint', hint)
      } finally {
        hintTimers.delete(sessionId)
      }
    }, 3000)

    hintTimers.set(sessionId, timeout)
  }

  function safeString(val: unknown): string {
    if (typeof val === 'string') return val
    return String(val)
  }

  io.on('connection', (socket: Socket) => {
    socket.on('join_session', (payload: JoinSessionPayload) => {
      socket.join(payload.session_id)
      ;(async () => {
        const session = await getSession(payload.session_id)
        socket.emit('session_state', session)
        socket.to(payload.session_id).emit('user_joined', { role: payload.role })
      })()
    })

    socket.on('input_update', (payload: InputUpdatePayload) => {
      const allowedFields: Array<keyof SessionInput> = [
        'consultant_notes',
        'desired_outcome',
        'existing_tools',
        'data_privacy',
        'sector',
        'budget_indication',
      ]
      if (!allowedFields.includes(payload.field as keyof SessionInput)) return

      const patch: Partial<SessionInput> = {}

      if (payload.field === 'budget_indication') {
        if (typeof payload.value === 'number') {
          patch.budget_indication = payload.value
        } else {
          const parsed = Number(payload.value)
          if (Number.isFinite(parsed)) patch.budget_indication = parsed
        }
      } else {
        patch[payload.field as Exclude<keyof SessionInput, 'budget_indication'>] =
          safeString(payload.value)
      }

      void updateSession(payload.session_id, patch)
      socket
        .to(payload.session_id)
        .emit('input_updated', { field: payload.field, value: payload.value })

      scheduleHint(payload.session_id)
    })

    socket.on('annotation_add', (payload: AnnotationAddPayload) => {
      ;(async () => {
        const annotation = await addAnnotation(payload.session_id, payload.author, payload.content)
        io.to(payload.session_id).emit('annotation_added', annotation)
      })()
    })

    socket.on('generate_scope', async (payload: GenerateScopePayload) => {
      io.to(payload.session_id).emit('scope_generating')
      try {
        const session = await getSession(payload.session_id)
        if (!session) {
          io.to(payload.session_id).emit('scope_error', 'Session not found')
          return
        }

        const input: SessionInput = {
          consultant_notes: session.consultant_notes,
          desired_outcome: session.desired_outcome ?? undefined,
          existing_tools: session.existing_tools ?? undefined,
          data_privacy: session.data_privacy ?? undefined,
          sector: session.sector ?? undefined,
          budget_indication: session.budget_indication ?? undefined,
        }

        const result = await Promise.race([
          generateFullScope(input),
          new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('Scope generation timed out. Please try again.')), 60000)
          }),
        ])
        await saveResult(payload.session_id, result)
        io.to(payload.session_id).emit('scope_ready', result)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err)
        io.to(payload.session_id).emit('scope_error', message)
      }
    })

    socket.on('session_status_change', (payload: StatusChangePayload) => {
      ;(async () => {
        await setSessionStatus(payload.session_id, payload.status)
        io.to(payload.session_id).emit('status_changed', payload)
      })()
    })
  })
}


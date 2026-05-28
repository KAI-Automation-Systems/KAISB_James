'use client'

import { useCallback, useEffect, useRef } from 'react'
import socket from '@/lib/socket'
import { parseScope } from '@/lib/utils'
import { useSessionStore } from '@/stores/sessionStore'
import { useUiStore } from '@/stores/uiStore'
import type {
  Session,
  SessionAnnotation,
  SessionStatus,
  ScopeResult,
} from '@/types'

export function useDebouncedEmit(sessionId: string, delay = 500) {
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const emit = useCallback(
    (field: string, value: string | number) => {
      const existing = timersRef.current.get(field)
      if (existing) clearTimeout(existing)
      const timer = setTimeout(() => {
        socket.emit('input_update', { session_id: sessionId, field, value })
        timersRef.current.delete(field)
      }, delay)
      timersRef.current.set(field, timer)
    },
    [sessionId, delay],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((t) => clearTimeout(t))
      timers.clear()
    }
  }, [])

  return emit
}

type StatusChangedPayload = { session_id: string; status: SessionStatus }
type InputUpdatedPayload = { field: string; value: string | number }

export function useSessionSocket(sessionId: string, role: 'consultant' | 'backoffice') {
  const isConnected = useSessionStore((s) => s.isConnected)
  const emitInputUpdate = useDebouncedEmit(sessionId)

  useEffect(() => {
    socket.connect()
    socket.emit('join_session', { session_id: sessionId, role })
    useSessionStore.getState().setConnected(true)

    const onSessionState = (data: Session | null) => {
      if (!data) return
      useSessionStore.getState().setSession(data)
      const parsed = parseScope(data.result_json)
      if (parsed) useSessionStore.getState().setScopeResult(parsed)
    }

    const onInputUpdated = ({ field, value }: InputUpdatedPayload) => {
      useSessionStore.getState().updateSessionField(field, value)
    }

    const onAiHint = (hint: string) => {
      useSessionStore.getState().addHint(hint)
    }

    const onAnnotationAdded = (annotation: SessionAnnotation) => {
      useSessionStore.getState().addAnnotation(annotation)
    }

    const onScopeGenerating = () => {
      useSessionStore.getState().setGenerating(true)
    }

    const onScopeReady = (data: ScopeResult) => {
      useSessionStore.getState().setScopeResult(data)
      useSessionStore.getState().setGenerating(false)
      useUiStore.getState().addToast('Scope gegenereerd', 'success')
    }

    const onScopeError = (message: string) => {
      useSessionStore.getState().setGenerating(false)
      useUiStore.getState().addToast(message, 'error')
    }

    const onStatusChanged = ({ status }: StatusChangedPayload) => {
      useSessionStore.getState().setSessionStatus(status)
    }

    const onConnectError = () => {
      useUiStore.getState().addToast('Verbinding mislukt', 'error')
    }

    const onDisconnect = () => {
      useSessionStore.getState().setConnected(false)
    }

    socket.on('session_state', onSessionState)
    socket.on('input_updated', onInputUpdated)
    socket.on('ai_hint', onAiHint)
    socket.on('annotation_added', onAnnotationAdded)
    socket.on('scope_generating', onScopeGenerating)
    socket.on('scope_ready', onScopeReady)
    socket.on('scope_error', onScopeError)
    socket.on('status_changed', onStatusChanged)
    socket.on('connect_error', onConnectError)
    socket.on('disconnect', onDisconnect)

    return () => {
      socket.off('session_state', onSessionState)
      socket.off('input_updated', onInputUpdated)
      socket.off('ai_hint', onAiHint)
      socket.off('annotation_added', onAnnotationAdded)
      socket.off('scope_generating', onScopeGenerating)
      socket.off('scope_ready', onScopeReady)
      socket.off('scope_error', onScopeError)
      socket.off('status_changed', onStatusChanged)
      socket.off('connect_error', onConnectError)
      socket.off('disconnect', onDisconnect)
      socket.disconnect()
      useSessionStore.getState().reset()
    }
  }, [sessionId, role])

  const emitAnnotation = useCallback(
    (author: string, content: string) => {
      socket.emit('annotation_add', { session_id: sessionId, author, content })
    },
    [sessionId],
  )

  const emitGenerateScope = useCallback(() => {
    socket.emit('generate_scope', { session_id: sessionId })
  }, [sessionId])

  const emitStatusChange = useCallback(
    (status: SessionStatus) => {
      socket.emit('session_status_change', { session_id: sessionId, status })
    },
    [sessionId],
  )

  return {
    isConnected,
    emitInputUpdate,
    emitAnnotation,
    emitGenerateScope,
    emitStatusChange,
  }
}

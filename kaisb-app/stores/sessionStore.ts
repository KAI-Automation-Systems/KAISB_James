import { create } from 'zustand'
import type { ScopeResult, Session, SessionAnnotation, SessionStatus } from '@/types'

interface SessionState {
  session: Session | null
  scopeResult: ScopeResult | null
  annotations: SessionAnnotation[]
  isGenerating: boolean
  isConnected: boolean
  aiHints: string[]
  lastUpdatedField: string | null
  setSession: (session: Session) => void
  updateSessionField: (field: string, value: unknown) => void
  setSessionStatus: (status: SessionStatus) => void
  setScopeResult: (result: ScopeResult) => void
  setAnnotations: (annotations: SessionAnnotation[]) => void
  addAnnotation: (annotation: SessionAnnotation) => void
  setGenerating: (val: boolean) => void
  setConnected: (val: boolean) => void
  addHint: (hint: string) => void
  clearHints: () => void
  clearLastUpdatedField: () => void
  reset: () => void
}

const initialState = {
  session: null,
  scopeResult: null,
  annotations: [],
  isGenerating: false,
  isConnected: false,
  aiHints: [],
  lastUpdatedField: null,
}

export const useSessionStore = create<SessionState>((set) => ({
  ...initialState,
  setSession: (session) => set({ session }),
  updateSessionField: (field, value) =>
    set((state) => {
      if (!state.session) return state
      return {
        lastUpdatedField: field,
        session: {
          ...state.session,
          [field]: value,
        },
      }
    }),
  setSessionStatus: (status) =>
    set((state) => {
      if (!state.session) return state
      return { session: { ...state.session, status } }
    }),
  setScopeResult: (result) => set({ scopeResult: result }),
  setAnnotations: (annotations) => set({ annotations }),
  addAnnotation: (annotation) =>
    set((state) => ({ annotations: [...state.annotations, annotation] })),
  setGenerating: (val) => set({ isGenerating: val }),
  setConnected: (val) => set({ isConnected: val }),
  addHint: (hint) =>
    set((state) => ({
      aiHints: [...state.aiHints, hint].slice(-5),
    })),
  clearHints: () => set({ aiHints: [] }),
  clearLastUpdatedField: () => set({ lastUpdatedField: null }),
  reset: () => set(initialState),
}))

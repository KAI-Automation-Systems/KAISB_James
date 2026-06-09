import axios, { isAxiosError } from 'axios'
import type { Session, SessionAnnotation, SessionInput } from '@/types'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 120000,
})

console.log('API baseURL:', api.defaults.baseURL)
;(globalThis as typeof globalThis & { __API_BASEURL?: string }).__API_BASEURL = api.defaults.baseURL

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as { error?: string } | undefined
    if (data?.error) return data.error
    return error.message
  }
  if (error instanceof Error) return error.message
  return String(error)
}

export async function createSession(): Promise<Session> {
  try {
    const { data } = await api.post<Session>('/api/sessions')
    return data
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

export async function getSession(id: string): Promise<Session> {
  try {
    const { data } = await api.get<Session>(`/api/sessions/${id}`)
    return data
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

export async function updateSession(
  id: string,
  input: Partial<SessionInput>,
): Promise<Session> {
  try {
    const { data } = await api.patch<Session>(`/api/sessions/${id}`, input)
    return data
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

export async function generateScope(id: string): Promise<Session> {
  try {
    const { data } = await api.post<Session>(`/api/sessions/${id}/generate`)
    return data
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

export async function listSessions(): Promise<Session[]> {
  try {
    const { data } = await api.get<Session[]>('/api/sessions')
    return data
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

export async function deleteSession(id: string): Promise<void> {
  try {
    await api.delete(`/api/sessions/${id}`)
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

export async function getAnnotations(id: string): Promise<SessionAnnotation[]> {
  try {
    const { data } = await api.get<SessionAnnotation[]>(`/api/sessions/${id}/annotations`)
    return data
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

export async function addAnnotation(
  id: string,
  author: string,
  content: string,
): Promise<SessionAnnotation> {
  try {
    const { data } = await api.post<SessionAnnotation>(`/api/sessions/${id}/annotations`, {
      author,
      content,
    })
    return data
  } catch (error: unknown) {
    throw new Error(getErrorMessage(error))
  }
}

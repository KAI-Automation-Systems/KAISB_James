import { v4 as uuid } from 'uuid'
import client from '../db/database'
import type {
  ScopeResult,
  Session,
  SessionAnnotation,
  SessionInput,
  SessionStatus,
} from '../types'

function nowIso(): string {
  return new Date().toISOString()
}

function rowToSession(row: unknown): Session {
  const r = row as Record<string, unknown>
  return {
    id: String(r.id),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
    status: r.status as Session['status'],
    consultant_notes: String(r.consultant_notes ?? ''),
    desired_outcome: r.desired_outcome != null ? String(r.desired_outcome) : null,
    existing_tools: r.existing_tools != null ? String(r.existing_tools) : null,
    data_privacy: r.data_privacy != null ? String(r.data_privacy) : null,
    sector: r.sector != null ? String(r.sector) : null,
    budget_indication:
      r.budget_indication != null ? Number(r.budget_indication) : null,
    result_json: r.result_json != null ? String(r.result_json) : null,
  }
}

function rowToAnnotation(row: unknown): SessionAnnotation {
  const r = row as Record<string, unknown>
  return {
    id: String(r.id),
    session_id: String(r.session_id),
    author: String(r.author),
    content: String(r.content),
    created_at: String(r.created_at),
  }
}

export async function createSession(): Promise<Session> {
  const id = uuid()
  const now = nowIso()

  await client.execute({
    sql: `INSERT INTO sessions (
      id, created_at, updated_at, status, consultant_notes,
      desired_outcome, existing_tools, data_privacy, sector, budget_indication, result_json
    ) VALUES (?, ?, ?, 'active', '', NULL, NULL, NULL, NULL, NULL, NULL)`,
    args: [id, now, now],
  })

  const created = await getSession(id)
  if (!created) {
    throw new Error('Failed to create session')
  }
  return created
}

export async function getSession(id: string): Promise<Session | null> {
  const result = await client.execute({
    sql: `SELECT * FROM sessions WHERE id = ?`,
    args: [id],
  })

  const row = result.rows[0] as unknown
  return row ? rowToSession(row) : null
}

export async function updateSession(
  id: string,
  input: Partial<SessionInput>,
): Promise<Session | null> {
  const existing = await getSession(id)
  if (!existing) return null

  const updates: string[] = []
  const args: Array<string | number | null> = []

  function pushUpdate(column: string, value: string | number | null): void {
    updates.push(`${column} = ?`)
    args.push(value)
  }

  if (input.consultant_notes !== undefined) pushUpdate('consultant_notes', input.consultant_notes)
  if (input.desired_outcome !== undefined) pushUpdate('desired_outcome', input.desired_outcome ?? null)
  if (input.existing_tools !== undefined) pushUpdate('existing_tools', input.existing_tools ?? null)
  if (input.data_privacy !== undefined) pushUpdate('data_privacy', input.data_privacy ?? null)
  if (input.sector !== undefined) pushUpdate('sector', input.sector ?? null)
  if (input.budget_indication !== undefined) pushUpdate('budget_indication', input.budget_indication ?? null)

  if (updates.length === 0) return existing

  updates.push('updated_at = ?')
  args.push(nowIso())
  args.push(id)

  await client.execute({
    sql: `UPDATE sessions SET ${updates.join(', ')} WHERE id = ?`,
    args,
  })

  return getSession(id)
}

export async function saveResult(id: string, result: ScopeResult): Promise<Session | null> {
  const existing = await getSession(id)
  if (!existing) return null

  await client.execute({
    sql: `UPDATE sessions SET result_json = ?, updated_at = ? WHERE id = ?`,
    args: [JSON.stringify(result), nowIso(), id],
  })

  return getSession(id)
}

export async function setSessionStatus(
  id: string,
  status: SessionStatus,
): Promise<Session | null> {
  const existing = await getSession(id)
  if (!existing) return null

  await client.execute({
    sql: `UPDATE sessions SET status = ?, updated_at = ? WHERE id = ?`,
    args: [status, nowIso(), id],
  })

  return getSession(id)
}

export async function listSessions(): Promise<Session[]> {
  const result = await client.execute({
    sql: `SELECT * FROM sessions ORDER BY created_at DESC`,
    args: [],
  })
  return result.rows.map((r) => rowToSession(r as unknown))
}

export async function deleteSession(id: string): Promise<boolean> {
  const result = await client.execute({
    sql: `DELETE FROM sessions WHERE id = ?`,
    args: [id],
  })
  return (result.rowsAffected ?? 0) > 0
}

export async function addAnnotation(
  sessionId: string,
  author: string,
  content: string,
): Promise<SessionAnnotation> {
  const id = uuid()
  const created_at = nowIso()

  await client.execute({
    sql: `INSERT INTO session_annotations (id, session_id, author, content, created_at)
          VALUES (?, ?, ?, ?, ?)`,
    args: [id, sessionId, author, content, created_at],
  })

  const result = await client.execute({
    sql: `SELECT * FROM session_annotations WHERE id = ?`,
    args: [id],
  })

  const row = result.rows[0] as unknown

  if (!row) {
    throw new Error('Failed to create annotation')
  }

  return rowToAnnotation(row)
}

export async function getAnnotations(sessionId: string): Promise<SessionAnnotation[]> {
  const result = await client.execute({
    sql: `SELECT * FROM session_annotations WHERE session_id = ? ORDER BY created_at ASC`,
    args: [sessionId],
  })

  return result.rows.map((r) => rowToAnnotation(r as unknown))
}


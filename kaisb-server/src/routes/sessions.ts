import { Router } from 'express'
import { z } from 'zod'
import { config } from '../config'
import { generateFullScope } from '../services/ai.service'
import {
  addAnnotation,
  createSession,
  deleteSession,
  getAnnotations,
  getSession,
  listSessions,
  saveResult,
  updateSession,
} from '../services/session.service'
import type { SessionInput } from '../types'

const router = Router()

const UpdateSessionSchema = z.object({
  consultant_notes: z.string().optional(),
  desired_outcome: z.string().optional(),
  existing_tools: z.string().optional(),
  data_privacy: z.string().optional(),
  sector: z.string().optional(),
  budget_indication: z.number().optional(),
})

const AnnotationSchema = z.object({
  author: z.string().min(1),
  content: z.string().min(1).max(200),
})

function errorDetails(err: unknown): unknown {
  if (err instanceof z.ZodError) return err.flatten()
  if (err instanceof Error) return { message: err.message }
  return { message: String(err) }
}

router.post('/', (req, res) => {
  void req
  ;(async () => {
    try {
      const session = await createSession()
      res.status(201).json(session)
    } catch (err: unknown) {
      res.status(500).json({ error: 'Failed to create session', details: errorDetails(err) })
    }
  })()
})

router.get('/', (req, res) => {
  void req
  ;(async () => {
    try {
      res.status(200).json(await listSessions())
    } catch (err: unknown) {
      res.status(500).json({ error: 'Failed to list sessions', details: errorDetails(err) })
    }
  })()
})

router.get('/:id', (req, res) => {
  ;(async () => {
    try {
      const session = await getSession(req.params.id)
      if (!session) {
        res.status(404).json({ error: 'Session not found' })
        return
      }
      res.status(200).json(session)
    } catch (err: unknown) {
      res.status(500).json({ error: 'Failed to get session', details: errorDetails(err) })
    }
  })()
})

router.patch('/:id', (req, res) => {
  ;(async () => {
    try {
      const parsed = UpdateSessionSchema.safeParse(req.body)
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid request body', details: parsed.error.flatten() })
        return
      }

      const updated = await updateSession(req.params.id, parsed.data as Partial<SessionInput>)
      if (!updated) {
        res.status(404).json({ error: 'Session not found' })
        return
      }

      res.status(200).json(updated)
    } catch (err: unknown) {
      res.status(500).json({ error: 'Failed to update session', details: errorDetails(err) })
    }
  })()
})

router.delete('/:id', (req, res) => {
  ;(async () => {
    try {
      const ok = await deleteSession(req.params.id)
      if (!ok) {
        res.status(404).json({ error: 'Session not found' })
        return
      }
      res.status(200).json({ ok: true })
    } catch (err: unknown) {
      res.status(500).json({ error: 'Failed to delete session', details: errorDetails(err) })
    }
  })()
})

router.post('/:id/generate', async (req, res) => {
  const startedAt = Date.now()
  try {
    console.log(`[generate] Request received for session ${req.params.id}`)
    const session = await getSession(req.params.id)
    if (!session) {
      console.log(`[generate] Session ${req.params.id} not found`)
      res.status(404).json({ error: 'Session not found' })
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

    console.log(`[generate] Calling OpenRouter with model: ${config.OPENROUTER_MODEL}`)
    const result = await generateFullScope(input)
    console.log(
      `[generate] OpenRouter responded successfully in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`,
    )

    const updated = await saveResult(req.params.id, result)
    if (!updated) {
      res.status(404).json({ error: 'Session not found' })
      return
    }

    res.status(200).json(updated)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`[generate] ERROR: ${message}`)
    res.status(500).json({ error: 'Failed to generate scope', details: errorDetails(err) })
  }
})

router.get('/:id/annotations', (req, res) => {
  ;(async () => {
    try {
      const session = await getSession(req.params.id)
      if (!session) {
        res.status(404).json({ error: 'Session not found' })
        return
      }
      res.status(200).json(await getAnnotations(req.params.id))
    } catch (err: unknown) {
      res.status(500).json({ error: 'Failed to get annotations', details: errorDetails(err) })
    }
  })()
})

router.post('/:id/annotations', (req, res) => {
  ;(async () => {
    try {
      const session = await getSession(req.params.id)
      if (!session) {
        res.status(404).json({ error: 'Session not found' })
        return
      }

      const parsed = AnnotationSchema.safeParse(req.body)
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid request body', details: parsed.error.flatten() })
        return
      }

      const annotation = await addAnnotation(req.params.id, parsed.data.author, parsed.data.content)
      res.status(201).json(annotation)
    } catch (err: unknown) {
      res.status(500).json({ error: 'Failed to add annotation', details: errorDetails(err) })
    }
  })()
})

export { router as sessionsRouter }

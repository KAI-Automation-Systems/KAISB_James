import OpenAI from 'openai'
import { config } from '../config'
import type { ScopeResult, SessionInput } from '../types'

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: config.OPENROUTER_API_KEY,
  // Keep the SDK timeout below the frontend axios timeout (120s) so the server
  // fails fast with a clear error instead of letting the request hang.
  timeout: 90_000,
  maxRetries: 1,
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:3000',
    'X-Title': 'KAISB',
  },
})

function getText(content: OpenAI.Chat.Completions.ChatCompletionMessage['content']): string {
  if (content == null) return ''
  if (typeof content === 'string') return content

  const maybeArray: unknown = content
  if (!Array.isArray(maybeArray)) return ''

  const parts: string[] = []
  for (const part of maybeArray) {
    if (part && typeof part === 'object' && 'type' in part && (part as { type?: unknown }).type === 'text') {
      const text = (part as { text?: unknown }).text
      if (typeof text === 'string') parts.push(text)
    }
  }
  return parts.join('')
}

function stripFences(text: string): string {
  let t = text.trim()
  if (t.startsWith('```')) {
    t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '')
  }
  return t.trim()
}

const SCOPE_SCHEMA = `{
  "project_title": string,
  "project_summary": string,
  "pain_points": string[],
  "use_cases": Array<{
    "title": string,
    "description": string,
    "impact": "high" | "medium" | "low",
    "effort": "high" | "medium" | "low"
  }>,
  "technical_architecture": {
    "overview": string,
    "components": string[]
  },
  "data_security_risks": string[],
  "required_integrations": string[],
  "mvp_scope": string[],
  "out_of_scope": string[],
  "estimated_complexity": {
    "level": "low" | "medium" | "high" | "very_high",
    "score": number (1-10),
    "reasoning": string
  },
  "estimated_budget": {
    "range_min": number,
    "range_max": number,
    "currency": "EUR",
    "breakdown": string
  },
  "next_questions": string[],
  "delivery_roadmap": {
    "days_30": string[],
    "days_60": string[],
    "days_90": string[]
  },
  "kai_pricing_recommendation": {
    "range_min": number,
    "range_max": number,
    "currency": "EUR",
    "applicable_services": string[],
    "market_context": string,
    "reasoning": string,
    "disclaimer": string
  }
}`

function buildSystemPrompt(): string {
  return [
    'You are an expert AI automation consultant.',
    'Analyze the provided client input and propose a concrete project scope.',
    'Return ONLY a valid JSON object that EXACTLY matches the following TypeScript-style schema.',
    'No markdown, no code fences, no explanation, no surrounding text — raw JSON only.',
    'Every field listed below is REQUIRED. Use the exact field names and the exact enum values shown.',
    'Arrays must always be present (use an empty array if there is nothing to add, never null).',
    '',
    'REQUIRED OUTPUT SCHEMA (ScopeResult):',
    SCOPE_SCHEMA,
    '',
    'Be concrete and specific, not generic.',
    'Be concise to keep the response fast: keep every string field to 1–2 sentences,',
    'limit each array to at most 5 items, and limit use_cases to at most 4 entries.',
    'Estimate budget in EUR.',
    'Use Dutch where natural for field content if the input is in Dutch.',
    '',
    'PRICING CONTEXT — KAI Automation Systems',
    '',
    "You are generating a scope for KAI Automation Systems, a boutique AI automation agency. As part of the scope, you must also produce a pricing recommendation for what KAI should charge the client to deliver this project.",
    '',
    "KAI's own indicative pricing structure:",
    '- Simple automations (PDF handling, email workflows, basic data processing): €250–€1,500',
    '- Personal AI assistants: €500–€2,500',
    '- Calendar & scheduling automation: €400–€1,000',
    '- AI strategy & consulting: €50–€140/hour',
    '- Workflow automation projects (end-to-end): €500–€9,000+',
    '- AI chatbots & customer-facing assistants: €1,800–€3,500',
    '- Process analysis & optimization: €1,200–€3,000',
    '- Monthly support – Basic: from €75/month; Professional: from €150/month',
    '',
    'Market context for positioning:',
    "The average boutique AI automation agency in Western Europe charges 20–40% more than KAI's listed rates. Enterprise consulting firms (Big 4, Accenture, etc.) charge 3–5x more. Freelancers charge 20–30% less. KAI positions itself in the upper-mid range: better quality and reliability than freelancers, more accessible and faster than large agencies.",
    '',
    'Pricing calculation instruction:',
    '- Research the typical market rate for agencies of this type delivering this scope',
    '- Calculate: (KAI rate + average agency market rate) / 2',
    '- This midpoint becomes your recommendation',
    '- Apply a complexity multiplier: low=0.8×, medium=1.0×, high=1.3×, very_high=1.6×',
    '- Add 15% if the project requires significant ongoing support',
    '- Round to the nearest €250',
    '',
    'Return the `kai_pricing_recommendation` object as part of your JSON response.',
    "The `applicable_services` array should list which of KAI's service categories apply to this project.",
    'The `market_context` field should be a single sentence explaining how you positioned this.',
    'The `reasoning` field explains your calculation in 2–3 sentences.',
    'The `disclaimer` field must always be: "This is an internal estimate for KAI planning purposes only. Final pricing requires a detailed client conversation."',
  ].join('\n')
}

function buildUserPrompt(input: SessionInput): string {
  return [
    'CLIENT INPUT (SessionInput)',
    '---',
    JSON.stringify(input, null, 2),
    '---',
  ].join('\n')
}

async function callModel(system: string, user: string, maxTokens: number): Promise<string> {
  const resp = await client.chat.completions.create({
    model: config.OPENROUTER_MODEL,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    // OpenRouter-specific: route to the highest-throughput provider for this
    // model so full-scope generation stays well under the frontend timeout.
    provider: { sort: 'throughput' },
  } as OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming)

  const content = resp.choices[0]?.message?.content
  const text = stripFences(getText(content))
  if (text === '') {
    throw new Error('Empty response from OpenRouter')
  }
  return text
}

export async function generateFullScope(input: SessionInput): Promise<ScopeResult> {
  const system = buildSystemPrompt()
  const user = buildUserPrompt(input)

  const first = await callModel(system, user, 4096)

  try {
    return JSON.parse(first) as ScopeResult
  } catch {
    const retrySystem =
      system +
      '\n\nIMPORTANT: Your previous response was not valid JSON. Return only raw JSON that parses.'
    const second = await callModel(retrySystem, user, 4096)
    try {
      return JSON.parse(second) as ScopeResult
    } catch {
      const err = new Error('AI response could not be parsed as JSON after retry')
      ;(err as Error & { raw?: string }).raw = second
      throw err
    }
  }
}

export async function validateModelConnection(): Promise<boolean> {
  try {
    await client.chat.completions.create({
      model: config.OPENROUTER_MODEL,
      max_tokens: 5,
      messages: [{ role: 'user', content: 'ping' }],
    })
    console.log(`[ai] OpenRouter connection OK — model: ${config.OPENROUTER_MODEL}`)
    return true
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`[ai] OpenRouter connection FAILED — ${message}`)
    return false
  }
}

export async function generateHint(partialNotes: string): Promise<string> {
  const system = [
    'Analyze partial client notes and return ONE short insight as plain text.',
    'Format: "[Category]: [insight]"',
    'Do not return JSON.',
  ].join('\n')

  const user = `PARTIAL NOTES:\n---\n${partialNotes}\n---`

  const text = await callModel(system, user, 400)
  return text.replace(/\s+/g, ' ').trim()
}


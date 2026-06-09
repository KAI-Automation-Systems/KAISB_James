export type SessionStatus = 'active' | 'paused' | 'completed'

export interface SessionInput {
  consultant_notes: string
  desired_outcome?: string
  existing_tools?: string
  data_privacy?: string
  sector?: string
  budget_indication?: number
}

export interface Session {
  id: string
  created_at: string
  updated_at: string
  status: SessionStatus
  consultant_notes: string
  desired_outcome: string | null
  existing_tools: string | null
  data_privacy: string | null
  sector: string | null
  budget_indication: number | null
  result_json: string | null
}

export interface SessionAnnotation {
  id: string
  session_id: string
  author: string
  content: string
  created_at: string
}

export interface UseCase {
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  effort: 'high' | 'medium' | 'low'
}

export interface ScopeResult {
  project_title: string
  project_summary: string
  pain_points: string[]
  use_cases: UseCase[]
  technical_architecture: {
    overview: string
    components: string[]
  }
  data_security_risks: string[]
  required_integrations: string[]
  mvp_scope: string[]
  out_of_scope: string[]
  estimated_complexity: {
    level: 'low' | 'medium' | 'high' | 'very_high'
    score: number
    reasoning: string
  }
  estimated_budget: {
    range_min: number
    range_max: number
    currency: string
    breakdown: string
  }
  next_questions: string[]
  delivery_roadmap: {
    days_30: string[]
    days_60: string[]
    days_90: string[]
  }
  kai_pricing_recommendation: {
    range_min: number
    range_max: number
    currency: 'EUR'
    applicable_services: string[]
    market_context: string
    reasoning: string
    disclaimer: string
  }
}

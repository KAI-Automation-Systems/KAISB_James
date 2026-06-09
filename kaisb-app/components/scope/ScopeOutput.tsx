'use client'

import type { ScopeResult } from '@/types'

interface ScopeOutputProps {
  scope: ScopeResult
  projectTitle: string
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="mb-4 text-lg font-semibold text-white">{title}</h2>
      {children}
    </section>
  )
}

const complexityColors = {
  low: 'bg-green-900/50 text-green-300 border-green-700',
  medium: 'bg-yellow-900/50 text-yellow-300 border-yellow-700',
  high: 'bg-orange-900/50 text-orange-300 border-orange-700',
  very_high: 'bg-red-900/50 text-red-300 border-red-700',
} as const

const impactColors = {
  high: 'bg-green-900/50 text-green-300',
  medium: 'bg-yellow-900/50 text-yellow-300',
  low: 'bg-gray-700 text-gray-300',
} as const

const effortColors = {
  high: 'bg-red-900/50 text-red-300',
  medium: 'bg-orange-900/50 text-orange-300',
  low: 'bg-green-900/50 text-green-300',
} as const

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

export function ScopeOutput({ scope, projectTitle }: ScopeOutputProps) {
  const { estimated_budget, estimated_complexity, kai_pricing_recommendation } = scope
  const budgetMin = estimated_budget?.range_min
  const budgetMax = estimated_budget?.range_max

  const emptyMsg = <p className="text-sm italic text-gray-500">No items identified.</p>

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <h1 className="text-3xl font-bold text-white">{projectTitle}</h1>
        <p className="mt-2 leading-relaxed text-gray-300">{scope.project_summary}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {budgetMin != null && budgetMax != null ? (
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
            <h3 className="mb-2 text-sm font-medium text-gray-400">Estimated Budget</h3>
            <p className="text-2xl font-bold text-white">
              €{budgetMin.toLocaleString('nl-NL')} – €
              {budgetMax.toLocaleString('nl-NL')}
            </p>
            <p className="mt-2 text-sm text-gray-400">{estimated_budget.breakdown}</p>
          </div>
        ) : null}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h3 className="mb-2 text-sm font-medium text-gray-400">Complexity</h3>
          <div className="flex items-center gap-2">
            <Badge
              label={estimated_complexity.level.replace('_', ' ')}
              className={`border ${complexityColors[estimated_complexity.level]}`}
            />
            <span className="text-2xl font-bold text-white">
              {estimated_complexity.score}/10
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-400">{estimated_complexity.reasoning}</p>
        </div>
      </div>

      <section className="rounded-xl border border-amber-800 bg-amber-950 p-6">
        <h2 className="mb-3 text-lg font-semibold text-amber-400">🔒 KAI Internal Pricing Recommendation</h2>
        <p className="text-3xl font-bold text-amber-300">
          €{kai_pricing_recommendation.range_min.toLocaleString()} – €
          {kai_pricing_recommendation.range_max.toLocaleString()}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {kai_pricing_recommendation.applicable_services.map((service) => (
            <span
              key={service}
              className="rounded-full bg-amber-900 px-3 py-1 text-sm text-amber-200"
            >
              {service}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm italic text-amber-300">{kai_pricing_recommendation.market_context}</p>
        <p className="mt-2 text-sm text-amber-100">{kai_pricing_recommendation.reasoning}</p>
        <p className="mt-3 border-t border-amber-800 pt-3 text-xs text-amber-600">
          {kai_pricing_recommendation.disclaimer}
        </p>
      </section>

      <Section title="Pain Points">
        {scope.pain_points.length === 0 ? (
          emptyMsg
        ) : (
          <ol className="list-decimal space-y-2 pl-5 text-gray-300">
            {scope.pain_points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ol>
        )}
      </Section>

      <Section title="Use Cases">
        {scope.use_cases.length === 0 ? (
          emptyMsg
        ) : (
          <div className="space-y-4">
            {scope.use_cases.map((uc) => (
              <div
                key={uc.title}
                className="rounded-lg border border-gray-800 bg-gray-800/50 p-4"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-white">{uc.title}</h3>
                  <Badge label={`Impact: ${uc.impact}`} className={impactColors[uc.impact]} />
                  <Badge label={`Effort: ${uc.effort}`} className={effortColors[uc.effort]} />
                </div>
                <p className="text-gray-300">{uc.description}</p>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Technical Architecture">
        <p className="mb-4 text-gray-300">{scope.technical_architecture.overview}</p>
        <div className="flex flex-wrap gap-2">
          {scope.technical_architecture.components.length === 0
            ? emptyMsg
            : scope.technical_architecture.components.map((component) => (
                <span
                  key={component}
                  className="rounded-full bg-gray-700 px-3 py-1 text-sm text-gray-200"
                >
                  {component}
                </span>
              ))}
        </div>
      </Section>

      <div className="grid grid-cols-2 gap-4">
        <Section title="MVP Scope">
          {scope.mvp_scope.length === 0 ? (
            emptyMsg
          ) : (
            <ul className="space-y-2">
              {scope.mvp_scope.map((item) => (
                <li key={item} className="flex items-start gap-2 text-gray-300">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-green-500" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Out of Scope">
          {scope.out_of_scope.length === 0 ? (
            emptyMsg
          ) : (
            <ul className="space-y-2">
              {scope.out_of_scope.map((item) => (
                <li key={item} className="flex items-start gap-2 text-gray-300">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gray-500" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Section title="Data & Security Risks">
          {scope.data_security_risks.length === 0 ? (
            emptyMsg
          ) : (
            <ul className="space-y-2">
              {scope.data_security_risks.map((item) => (
                <li key={item} className="text-gray-300">
                  <span className="mr-2 text-amber-400">⚠</span>
                  {item}
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Required Integrations">
          {scope.required_integrations.length === 0 ? (
            emptyMsg
          ) : (
            <ul className="space-y-2">
              {scope.required_integrations.map((item) => (
                <li key={item} className="text-gray-300">
                  <span className="mr-2 text-blue-400">→</span>
                  {item}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Delivery Roadmap">
        {scope.delivery_roadmap.days_30.length === 0 &&
        scope.delivery_roadmap.days_60.length === 0 &&
        scope.delivery_roadmap.days_90.length === 0 ? (
          emptyMsg
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {(
              [
                { label: '30 Days', items: scope.delivery_roadmap.days_30, border: 'border-t-blue-500' },
                { label: '60 Days', items: scope.delivery_roadmap.days_60, border: 'border-t-purple-500' },
                { label: '90 Days', items: scope.delivery_roadmap.days_90, border: 'border-t-green-500' },
              ] as const
            ).map((col) => (
              <div
                key={col.label}
                className={`rounded-lg border border-gray-800 border-t-4 bg-gray-800/50 p-4 ${col.border}`}
              >
                <h3 className="mb-3 font-semibold text-white">{col.label}</h3>
                {col.items.length === 0 ? (
                  emptyMsg
                ) : (
                  <ul className="space-y-2">
                    {col.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Next Questions for Client">
        {scope.next_questions.length === 0 ? (
          emptyMsg
        ) : (
          <ol className="list-decimal space-y-2 pl-5">
            {scope.next_questions.map((q) => (
              <li key={q} className="italic text-gray-300">
                {q}
              </li>
            ))}
          </ol>
        )}
      </Section>
    </div>
  )
}

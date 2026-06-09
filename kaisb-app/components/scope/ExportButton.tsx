'use client'

import { slugify } from '@/lib/utils'
import type { ScopeResult } from '@/types'

interface ExportButtonProps {
  scope: ScopeResult
  projectTitle: string
}

function buildMarkdown(scope: ScopeResult, projectTitle: string): string {
  // KAI internal pricing intentionally excluded from client export
  const lines: string[] = [
    `# ${projectTitle}`,
    '',
    scope.project_summary,
    '',
    '## Estimated Budget',
    `€${scope.estimated_budget.range_min.toLocaleString('nl-NL')} – €${scope.estimated_budget.range_max.toLocaleString('nl-NL')}`,
    scope.estimated_budget.breakdown,
    '',
    '## Complexity',
    `${scope.estimated_complexity.level} (${scope.estimated_complexity.score}/10)`,
    scope.estimated_complexity.reasoning,
    '',
    '## Pain Points',
    ...scope.pain_points.map((p, i) => `${i + 1}. ${p}`),
    '',
    '## Use Cases',
    ...scope.use_cases.flatMap((uc) => [
      `### ${uc.title}`,
      `Impact: ${uc.impact} | Effort: ${uc.effort}`,
      uc.description,
      '',
    ]),
    '## Technical Architecture',
    scope.technical_architecture.overview,
    '',
    'Components:',
    ...scope.technical_architecture.components.map((c) => `- ${c}`),
    '',
    '## MVP Scope',
    ...scope.mvp_scope.map((item) => `- ${item}`),
    '',
    '## Out of Scope',
    ...scope.out_of_scope.map((item) => `- ${item}`),
    '',
    '## Data & Security Risks',
    ...scope.data_security_risks.map((item) => `- ⚠ ${item}`),
    '',
    '## Required Integrations',
    ...scope.required_integrations.map((item) => `- → ${item}`),
    '',
    '## Delivery Roadmap',
    '### 30 Days',
    ...scope.delivery_roadmap.days_30.map((item) => `- ${item}`),
    '',
    '### 60 Days',
    ...scope.delivery_roadmap.days_60.map((item) => `- ${item}`),
    '',
    '### 90 Days',
    ...scope.delivery_roadmap.days_90.map((item) => `- ${item}`),
    '',
    '## Next Questions for Client',
    ...scope.next_questions.map((q, i) => `${i + 1}. ${q}`),
  ]
  return lines.join('\n')
}

export function ExportButton({ scope, projectTitle }: ExportButtonProps) {
  const handleExport = () => {
    const markdown = buildMarkdown(scope, projectTitle)
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const date = new Date().toISOString().slice(0, 10)
    const filename = `${slugify(projectTitle)}-${date}.md`

    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-gray-400 hover:text-white"
    >
      ↓ Export Markdown
    </button>
  )
}

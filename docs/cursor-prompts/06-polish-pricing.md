# Cursor Prompt 06 — Polish, KAI Pricing Intelligence & Demo Readiness
**Checklist coverage:** FASE 6 volledig
**Run from:** `C:\KAI Automation Systems\02_Projects\KAISB`
**Mode:** Agent (multi-file)

---

## Context

The app is functionally complete. This prompt adds three things:
1. **KAI Pricing Intelligence** — AI-generated internal pricing recommendation based on KAI's rates and market positioning
2. **"Load Example" feature** — one-click demo data loader for presentations
3. **Polish** — loading states, edge cases, minor UX improvements

Both servers must be running during verification.

---

## Rules

- pnpm only. No npm or yarn.
- Windows native. No Docker, no WSL2.
- TypeScript strict. No `any`.
- All new AI output in English.
- Tailwind only for styling.

---

## Part 1 — KAI Pricing Intelligence

### 1a — Extend `ScopeResult` type

In `kaisb-server/src/types/index.ts`, add to the `ScopeResult` interface:

```typescript
kai_pricing_recommendation: {
  range_min: number
  range_max: number
  currency: 'EUR'
  applicable_services: string[]
  market_context: string
  reasoning: string
  disclaimer: string
}
```

Mirror this addition in `kaisb-app/types/index.ts`.

### 1b — Update backend AI system prompt

In `kaisb-server/src/services/ai.service.ts`, extend the system prompt for `generateFullScope` with the following pricing context block. Insert it before the output format instructions:

---

**PRICING CONTEXT — KAI Automation Systems**

You are generating a scope for KAI Automation Systems, a boutique AI automation agency. As part of the scope, you must also produce a pricing recommendation for what KAI should charge the client to deliver this project.

KAI's own indicative pricing structure:
- Simple automations (PDF handling, email workflows, basic data processing): €250–€1,500
- Personal AI assistants: €500–€2,500
- Calendar & scheduling automation: €400–€1,000
- AI strategy & consulting: €50–€140/hour
- Workflow automation projects (end-to-end): €500–€9,000+
- AI chatbots & customer-facing assistants: €1,800–€3,500
- Process analysis & optimization: €1,200–€3,000
- Monthly support – Basic: from €75/month; Professional: from €150/month

Market context for positioning:
The average boutique AI automation agency in Western Europe charges 20–40% more than KAI's listed rates. Enterprise consulting firms (Big 4, Accenture, etc.) charge 3–5x more. Freelancers charge 20–30% less. KAI positions itself in the upper-mid range: better quality and reliability than freelancers, more accessible and faster than large agencies.

Pricing calculation instruction:
- Research the typical market rate for agencies of this type delivering this scope
- Calculate: (KAI rate + average agency market rate) / 2
- This midpoint becomes your recommendation
- Apply a complexity multiplier: low=0.8×, medium=1.0×, high=1.3×, very_high=1.6×
- Add 15% if the project requires significant ongoing support
- Round to the nearest €250

Return the `kai_pricing_recommendation` object as part of your JSON response. The `applicable_services` array should list which of KAI's service categories apply to this project. The `market_context` field should be a single sentence explaining how you positioned this. The `reasoning` field explains your calculation in 2–3 sentences. The `disclaimer` field must always be: "This is an internal estimate for KAI planning purposes only. Final pricing requires a detailed client conversation."

---

### 1c — Render KAI Pricing section in `ScopeOutput`

In `components/scope/ScopeOutput.tsx`, add a new section after the KPI row.

Style it distinctly from client-facing sections — use an amber/orange theme to signal "internal use":

```
bg-amber-950 border border-amber-800 rounded-xl p-6
```

Section heading: "KAI Internal Pricing Recommendation" with a lock icon (🔒) prefix and `text-amber-400` color.

Content:
- Large price range: `€{range_min.toLocaleString()} – €{range_max.toLocaleString()}` in `text-3xl font-bold text-amber-300`
- Applicable services: flex-wrap row of pills — `bg-amber-900 text-amber-200 px-3 py-1 rounded-full text-sm`
- Market context: italic, `text-amber-300 text-sm mt-2`
- Reasoning: `text-amber-100 text-sm mt-2`
- Disclaimer: `text-amber-600 text-xs mt-3 border-t border-amber-800 pt-3`

### 1d — Exclude from Markdown export

In `components/scope/ExportButton.tsx`, ensure the KAI pricing section is NOT included in the exported Markdown file. The export is for the client — internal pricing must never leak. Add a comment: `// KAI internal pricing intentionally excluded from client export`.

---

## Part 2 — "Load Example" feature

### 2a — Example data file

Create `kaisb-app/lib/exampleData.ts`.

Export a constant `EXAMPLE_INTAKE` of type `SessionInput` with realistic demo data:

```typescript
export const EXAMPLE_INTAKE: SessionInput = {
  consultant_notes: `Client: Vandenberg Logistics BV — mid-sized freight forwarding company, 45 employees.
Current situation: All shipment status updates are handled manually. Customer service team spends 3–4 hours/day copy-pasting tracking info from 6 different carrier portals into emails to clients. Clients are complaining about slow updates and errors. They're using Office 365, a legacy TMS (Transport Management System) called FreightView Pro (has REST API), and WhatsApp Business for client comms.
Desired outcome: Clients receive automatic real-time shipment updates via email and WhatsApp without manual intervention. Internal team should be freed from copy-paste work.
They mentioned GDPR is relevant because they handle shipments for pharmaceutical clients. Budget somewhere between 8K and 15K. They want something running within 8 weeks.`,
  desired_outcome: "Automated real-time shipment status updates to clients via email and WhatsApp, eliminating manual copy-paste work for the customer service team.",
  existing_tools: "Office 365 (Outlook, Teams), FreightView Pro TMS (REST API available), WhatsApp Business, Excel for internal reporting",
  data_privacy: "Handles pharmaceutical shipments — GDPR applies. Some shipment data is commercially sensitive. No personal health data involved.",
  sector: "Logistiek & Transport",
  budget_indication: 12000
}
```

### 2b — Add "Load Example" button to IntakeForm

In `components/scope/IntakeForm.tsx`, add a small button in the top-right of the form header area:

```
"Load example" 
```

Style: `text-xs text-gray-500 hover:text-gray-300 underline cursor-pointer transition-colors`

Behavior:
- On click: populate all form fields with `EXAMPLE_INTAKE` values
- A small toast: `uiStore.addToast('Example data loaded', 'info')`
- Does NOT auto-submit — user still clicks "Generate Scope →"

---

## Part 3 — Polish

### 3a — Scope generation timeout handling

In `app/scope/page.tsx` and the `generate_scope` socket handler, add a 60-second timeout.

If the AI call exceeds 60 seconds:
- Set `step = 'intake'`
- Show toast: `'Scope generation timed out. Please try again.'`

### 3b — Empty scope sections

In `ScopeOutput.tsx`, add null/empty checks for every array field. If a section has 0 items, render a subtle `text-gray-500 text-sm italic` message: `"No items identified."` instead of an empty list.

### 3c — Copy session ID

In `SessionHeader.tsx`, make the truncated session ID clickable. On click: copy full ID to clipboard, briefly show "Copied!" tooltip.

### 3d — Page titles

Add meaningful `<title>` tags via Next.js metadata or `next/head` for each page:
- `/scope` → "New Scope — KAISB"
- `/session/[id]` → "Live Session — KAISB"
- `/backoffice/[id]` → "Backoffice — KAISB"
- `/history` → "Session History — KAISB"

### 3e — Favicon

Add a simple text-based favicon. Create `kaisb-app/app/icon.tsx` as a Next.js ImageResponse icon:
- Background: `#1e40af` (blue)
- Text: "KAI" in white, bold

---

## Part 4 — Verification

### Pricing test:
1. Generate a scope in Solo Mode
2. Verify "KAI Internal Pricing Recommendation" section appears in amber styling
3. Verify the section does NOT appear in the downloaded Markdown export

### Example data test:
1. Open `/scope`
2. Click "Load example"
3. All fields populate with Vandenberg Logistics data
4. Click "Generate Scope →"
5. Full scope generates successfully

### Polish checks:
- Timeout: difficult to force-test, verify the logic is in place
- Empty section: temporarily pass an empty array to `ScopeOutput` to verify fallback renders
- Page titles visible in browser tab for all routes
- Favicon shows in browser tab

`pnpm build` must succeed in both `kaisb-server/` and `kaisb-app/` with no TypeScript errors.

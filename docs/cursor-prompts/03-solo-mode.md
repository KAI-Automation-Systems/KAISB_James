# Cursor Prompt 03 — Solo Mode (Scope Builder)
**Checklist coverage:** FASE 3 volledig
**Run from:** `C:\KAI Automation Systems\02_Projects\KAISB`
**Mode:** Agent (multi-file)

---

## Context

KAISB frontend and backend are both running. This prompt implements the core feature:
Solo Mode — the user fills in client intake data, clicks Generate, and gets a fully structured AI-generated project scope rendered as a professional report.

Backend endpoint for generation: `POST /api/sessions/:id/generate`
The response returns a `Session` object with `result_json` populated (stringified `ScopeResult`).

---

## Rules

- pnpm only. No npm or yarn.
- Windows native. No Docker, no WSL2.
- TypeScript strict. No `any`.
- Next.js 14 App Router. All new components are `'use client'` unless purely presentational server components.
- Tailwind only for styling.
- Use existing stores (`sessionStore`, `uiStore`) and API client (`lib/api.ts`).

---

## Step 1 — Intake Form component

Create `components/scope/IntakeForm.tsx`.

Props:
```typescript
interface IntakeFormProps {
  initialValues?: Partial<SessionInput>
  onSubmit: (input: SessionInput) => Promise<void>
  isLoading: boolean
  submitLabel?: string
}
```

Fields (in order):
1. **Klantnotities / intake transcript** — `<textarea>` — large, monospace font (`font-mono`), min 8 rows, auto-resize on input, placeholder: "Plak hier het gesprekstranscript, notities of ruwe input van de klant..." — **required**
2. **Gewenste uitkomst** — `<textarea>` — 3 rows, placeholder: "Wat wil de klant bereiken?"
3. **Bestaande tools & systemen** — `<textarea>` — 3 rows, placeholder: "bijv. Office 365, SAP, eigen maatwerk ERP..."
4. **Data- en privacygevoeligheid** — `<textarea>` — 2 rows, placeholder: "Verwerkt het systeem persoonsgegevens? AVG-gevoelig?"
5. **Sector / branche** — `<select>` with options: (empty/placeholder), Industrie & Productie, Logistiek & Transport, Zakelijke Dienstverlening, Gezondheidszorg, Retail & E-commerce, Overheid & Non-profit, Financiën & Verzekeringen, Anders
6. **Budget indicatie (€)** — `<input type="number">` — placeholder: "bijv. 25000"

Styling:
- Dark card container: `bg-gray-900 border border-gray-800 rounded-xl p-6`
- Labels: `text-sm font-medium text-gray-300 mb-1 block`
- Inputs/textareas: `w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none`
- Submit button: full width, `bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed`
- Button text: use `submitLabel` prop (default: "Generate Scope →")
- Button disabled when: `isLoading` is true OR `consultant_notes` is empty

Validation: only `consultant_notes` is required. Show a red border + error text beneath if user clicks submit with empty notes.

---

## Step 2 — Scope Output components

### `components/scope/ScopeOutput.tsx`

Props: `{ scope: ScopeResult; projectTitle: string }`

Render the full scope as a structured report. Layout: single column, sections stacked with `space-y-6`.

Section wrapper component (internal, not exported):
```
<section className="bg-gray-900 border border-gray-800 rounded-xl p-6">
  <h2 className="text-lg font-semibold text-white mb-4">{title}</h2>
  {children}
</section>
```

Sections to render (in this order):

**1. Header** (outside section wrapper — full width card)
- Project title: `text-3xl font-bold text-white`
- Project summary: `text-gray-300 mt-2 leading-relaxed`

**2. KPI row** — two cards side by side (`grid grid-cols-2 gap-4`):
- **Estimated Budget**: `€{min.toLocaleString()} – €{max.toLocaleString()}` in large text + breakdown as subtext
- **Complexity**: level as badge (color by level: low=green, medium=yellow, high=orange, very_high=red) + score/10 + reasoning as subtext

**3. Pain Points** — ordered list (`<ol>`), each item `text-gray-300`

**4. Use Cases** — list of cards. Each card:
- Title (bold) + description
- Two badges: Impact (color-coded) + Effort (color-coded)
- Badge colors: high impact = green, medium = yellow, low = gray; high effort = red, medium = orange, low = green

**5. Technical Architecture**
- Overview text paragraph
- Components: flex-wrap row of `<span>` tags styled as pills (`bg-gray-700 text-gray-200 px-3 py-1 rounded-full text-sm`)

**6. Two-column grid** (`grid grid-cols-2 gap-4`):
- Left: **MVP Scope** — bulleted list with green dot prefix
- Right: **Out of Scope** — bulleted list with gray dot prefix

**7. Two-column grid**:
- Left: **Data & Security Risks** — each item with a ⚠ prefix in amber
- Right: **Required Integrations** — each item with a → prefix in blue

**8. Delivery Roadmap** — three columns (`grid grid-cols-3 gap-4`):
- "30 Days", "60 Days", "90 Days" — each column is a card with colored top border (blue / purple / green), bulleted list of items

**9. Next Questions for Client** — numbered list, each item italic, `text-gray-300`

---

### `components/scope/ExportButton.tsx`

Props: `{ scope: ScopeResult; projectTitle: string }`

On click:
1. Build a Markdown string from the scope data (all sections, properly formatted)
2. Create a Blob and trigger download
3. Filename: `{slugify(projectTitle)}-{YYYY-MM-DD}.md`

Button style: `border border-gray-600 hover:border-gray-400 text-gray-300 hover:text-white px-4 py-2 rounded-lg transition-colors text-sm`
Label: "↓ Export Markdown"

---

## Step 3 — Wire up `/scope` page

Rewrite `app/scope/page.tsx` as a full `'use client'` page.

### State (local + store):
- `step: 'intake' | 'generating' | 'result'` — local useState
- `sessionId: string | null` — local useState
- Use `sessionStore` for scope result
- Use `uiStore` for toasts

### Flow:

**On page load:**
- `step = 'intake'`, no session created yet (lazy — create on submit)

**On form submit:**
1. Call `createSession()` → get session id
2. Call `updateSession(id, formData)` → save intake fields
3. Set `step = 'generating'`
4. Call `generateScope(id)`
5. Parse `result_json` via `parseScope()`
6. Store in `sessionStore.setScopeResult()`
7. Set `step = 'result'`
8. On any error: `uiStore.addToast(errorMessage, 'error')`, set `step = 'intake'`

**Rendering by step:**

`intake`:
- Page heading: "KAI Scope Builder" (`text-2xl font-bold`)
- Subtext: "Verwerk ruwe klantinput naar een professioneel projectvoorstel."
- `<IntakeForm>` component

`generating`:
- Centered `<LoadingSpinner size="lg">`
- Status text (cycle every 3s between): "Analyseren...", "Use cases identificeren...", "Architectuur bepalen...", "Roadmap opstellen...", "Scope afronden..."

`result`:
- `<ScopeOutput>` with parsed scope
- `<ExportButton>` top-right of the output area
- "← Nieuwe scope" button (left, ghost style) → resets to intake step (clears store)

### Layout:
- Max width `max-w-4xl mx-auto px-6 py-8`
- Intake and result centered in page

---

## Step 4 — "Start Live Session" button

At the bottom of the result view (after `<ScopeOutput>`), add:

```
<button onClick={handleStartLiveSession}>
  Start Live Session →
</button>
```

Style: `bg-green-700 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors`

`handleStartLiveSession`:
- Uses the already-created `sessionId`
- Navigates to `/session/{sessionId}` using `useRouter().push()`

---

## Step 5 — Verification

With both `pnpm dev:server` (port 3001) and `pnpm dev:app` (port 3000) running:

1. Open `http://localhost:3000/scope`
2. Fill in only "Klantnotities" with sample text
3. Click "Generate Scope →"
4. Generating spinner appears with cycling status text
5. Scope renders as a full structured report with all sections visible
6. "↓ Export Markdown" downloads a `.md` file
7. "← Nieuwe scope" resets to the intake form
8. "Start Live Session →" navigates to `/session/{id}`

`pnpm build` in `kaisb-app/` must succeed with no TypeScript errors.

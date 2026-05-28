# Cursor Prompt 02 — Frontend Foundation (Next.js 14)
**Checklist coverage:** FASE 2 volledig
**Run from:** `C:\KAI Automation Systems\02_Projects\KAISB`
**Mode:** Agent (multi-file)

---

## Context

KAISB monorepo. Backend (`kaisb-server/`) is complete and running on port 3001.
You are now scaffolding the frontend: `kaisb-app/` — Next.js 14 App Router + TypeScript + Tailwind.

The backend exposes:
- REST API on `http://localhost:3001/api/sessions`
- Socket.io on `http://localhost:3001`

---

## Rules (always apply)

- pnpm only. Never npm or yarn.
- Windows native — no Docker, no WSL2.
- TypeScript strict mode. No `any` types.
- Next.js 14 App Router — no Pages Router patterns.
- Zustand for all global state. No Context API, no Redux.
- Tailwind CSS for all styling. No CSS modules, no styled-components.
- Named exports everywhere except Next.js page/layout components (those use default export).

---

## Step 1 — Scaffold Next.js 14 app

Create `kaisb-app/` using:

```
pnpm create next-app@14 kaisb-app --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
```

After creation, install additional dependencies inside `kaisb-app/`:

```
pnpm add zustand socket.io-client axios
pnpm add -D @types/node
```

---

## Step 2 — Folder structure

Create the following structure inside `kaisb-app/`:

```
kaisb-app/
├── app/
│   ├── layout.tsx              ← root layout
│   ├── page.tsx                ← redirects to /scope
│   ├── globals.css
│   ├── scope/
│   │   └── page.tsx            ← Solo Mode
│   ├── session/
│   │   └── [id]/
│   │       └── page.tsx        ← Consultant view
│   ├── backoffice/
│   │   └── [id]/
│   │       └── page.tsx        ← Backoffice view
│   ├── history/
│   │   └── page.tsx            ← Session history
│   └── not-found.tsx           ← 404 page
├── components/
│   ├── ui/
│   │   ├── LoadingSpinner.tsx
│   │   ├── ConfirmDialog.tsx
│   │   └── Toast.tsx
│   └── layout/
│       └── NavBar.tsx
├── lib/
│   ├── api.ts                  ← axios instance + typed API calls
│   ├── socket.ts               ← socket.io-client singleton
│   └── utils.ts                ← slugify, formatDate helpers
├── stores/
│   ├── sessionStore.ts         ← active session state
│   └── uiStore.ts              ← toast, loading, dialog state
└── types/
    └── index.ts                ← shared frontend types (mirror of backend)
```

---

## Step 3 — Environment config

Create `kaisb-app/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

---

## Step 4 — Types (`types/index.ts`)

Mirror the backend types. Define and export:

- `SessionStatus`: `'active' | 'paused' | 'completed'`
- `SessionInput`: all intake fields (consultant_notes, desired_outcome, existing_tools, data_privacy, sector, budget_indication)
- `Session`: full session object including id, created_at, updated_at, status, all input fields, result_json
- `SessionAnnotation`: id, session_id, author, content, created_at
- `UseCase`: title, description, impact, effort (high/medium/low)
- `ScopeResult`: full output structure matching backend (project_title, project_summary, pain_points, use_cases, technical_architecture, data_security_risks, required_integrations, mvp_scope, out_of_scope, estimated_complexity, estimated_budget, next_questions, delivery_roadmap)

---

## Step 5 — API client (`lib/api.ts`)

Create an axios instance with `baseURL` from `process.env.NEXT_PUBLIC_API_URL`.

Export typed functions:
- `createSession(): Promise<Session>`
- `getSession(id: string): Promise<Session>`
- `updateSession(id: string, input: Partial<SessionInput>): Promise<Session>`
- `generateScope(id: string): Promise<Session>`
- `listSessions(): Promise<Session[]>`
- `deleteSession(id: string): Promise<void>`
- `getAnnotations(id: string): Promise<SessionAnnotation[]>`
- `addAnnotation(id: string, author: string, content: string): Promise<SessionAnnotation>`

All functions use try/catch. On error, throw with a readable message extracted from the response body.

---

## Step 6 — Socket client (`lib/socket.ts`)

Create a singleton socket.io-client instance.

- URL from `process.env.NEXT_PUBLIC_SOCKET_URL`
- `autoConnect: false` (connect manually per session)
- Export the socket instance as default
- Export a typed `emitJoinSession(sessionId: string, role: 'consultant' | 'backoffice')` helper

---

## Step 7 — Zustand stores

### `stores/sessionStore.ts`

State:
- `session: Session | null`
- `scopeResult: ScopeResult | null`
- `annotations: SessionAnnotation[]`
- `isGenerating: boolean`
- `isConnected: boolean`
- `aiHints: string[]`

Actions:
- `setSession(session: Session)`
- `updateSessionField(field: string, value: unknown)`
- `setScopeResult(result: ScopeResult)`
- `addAnnotation(annotation: SessionAnnotation)`
- `setGenerating(val: boolean)`
- `setConnected(val: boolean)`
- `addHint(hint: string)`
- `clearHints()`
- `reset()`

### `stores/uiStore.ts`

State:
- `toasts: Array<{ id: string, message: string, type: 'success' | 'error' | 'info' }>`
- `confirmDialog: { open: boolean, message: string, onConfirm: () => void } | null`

Actions:
- `addToast(message: string, type)` — auto-remove after 4 seconds
- `removeToast(id: string)`
- `openConfirm(message: string, onConfirm: () => void)`
- `closeConfirm()`

---

## Step 8 — UI components

### `components/ui/LoadingSpinner.tsx`
Props: `size?: 'sm' | 'md' | 'lg'`, `label?: string`
Tailwind-only spinner (animate-spin border). Shows optional label below.

### `components/ui/Toast.tsx`
Reads from `uiStore`. Fixed position bottom-right. Each toast: colored left border based on type, message, auto-dismiss. Stack multiple toasts vertically.

### `components/ui/ConfirmDialog.tsx`
Reads from `uiStore`. Modal overlay. Shows message + "Confirm" and "Cancel" buttons. Calls `onConfirm` or `closeConfirm`.

### `components/layout/NavBar.tsx`
Simple top nav:
- Left: "KAISB" wordmark (bold, monospace)
- Right links: "New Scope" → `/scope`, "History" → `/history`
- Active link gets underline indicator
- Dark background (`bg-gray-900`), white text

---

## Step 9 — Root layout (`app/layout.tsx`)

- Import `globals.css`
- Wrap children in a flex-col min-h-screen container
- Include `NavBar` at the top
- Include `Toast` component (always rendered, reads from store)
- Font: `Inter` from `next/font/google`
- Dark color scheme: `bg-gray-950 text-gray-100`

---

## Step 10 — Route pages (stubs)

Create working stub pages for all routes. Each page must:
- Be a valid Next.js 14 App Router page (default export, no 'use client' unless needed)
- Render a `<main>` with a heading indicating which page it is
- Not crash on load

### `app/page.tsx`
Redirect to `/scope` using `redirect('/scope')` from `next/navigation`. No UI needed.

### `app/scope/page.tsx`
`'use client'`. Heading: "Scope Builder". Placeholder text: "Intake form coming in next prompt."

### `app/session/[id]/page.tsx`
`'use client'`. Shows the `id` param. Heading: "Live Session". Placeholder text: "Consultant view coming soon."

### `app/backoffice/[id]/page.tsx`
`'use client'`. Shows the `id` param. Heading: "Backoffice View". Placeholder text: "Backoffice view coming soon."

### `app/history/page.tsx`
`'use client'`. Heading: "Session History". Placeholder text: "History dashboard coming soon."

### `app/not-found.tsx`
Simple 404 page. Message: "Page not found." Link back to `/scope`.

---

## Step 11 — `lib/utils.ts`

Export:
- `slugify(text: string): string` — lowercase, spaces to hyphens, strip special chars
- `formatDate(isoString: string): string` — returns `"DD MMM YYYY, HH:MM"` format
- `parseScope(resultJson: string | null): ScopeResult | null` — safely JSON.parse, return null on failure

---

## Step 12 — Verification

Run from `kaisb-app/`:
```
pnpm dev
```

Expected:
- Next.js starts on port 3000
- `http://localhost:3000` redirects to `/scope`
- `/scope`, `/history`, `/session/test`, `/backoffice/test` all load without errors
- No TypeScript errors (`pnpm build` succeeds)
- NavBar visible on all pages

Fix any TypeScript or build errors before considering this prompt complete.
Do not implement any real functionality yet — stubs only for the pages.

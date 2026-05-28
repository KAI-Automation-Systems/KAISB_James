# Cursor Prompt 05 — Session History Dashboard
**Checklist coverage:** FASE 5 volledig
**Run from:** `C:\KAI Automation Systems\02_Projects\KAISB`
**Mode:** Agent (multi-file)

---

## Context

Solo Mode and Live Session are complete. This prompt implements the Session History dashboard at `/history` — a list of all past sessions with the ability to view, and delete them.

Backend endpoints used:
- `GET /api/sessions` — list all sessions (newest first)
- `GET /api/sessions/:id` — fetch single session with full data
- `DELETE /api/sessions/:id` — delete session

---

## Rules

- pnpm only. No npm or yarn.
- Windows native. No Docker, no WSL2.
- TypeScript strict. No `any`.
- Next.js 14 App Router. `'use client'` where needed.
- Tailwind only. Use existing `uiStore` for toasts and confirm dialogs.

---

## Step 1 — Session card component

Create `components/history/SessionCard.tsx`.

Props:
```typescript
interface SessionCardProps {
  session: Session
  onDelete: (id: string) => void
  onOpen: (id: string) => void
}
```

Layout: horizontal card `bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-start justify-between gap-4 hover:border-gray-600 transition-colors`

Left side:
- Project title: bold white — use `parseScope(session.result_json)?.project_title ?? 'Ongetitelde sessie'`
- Date: `formatDate(session.created_at)` — `text-sm text-gray-400`
- Row of badges:
  - Status badge: Active=green, Paused=yellow, Completed=gray — same styling as SessionHeader
  - If scope exists: Complexity badge (level, colored same as ScopeOutput)
  - If scope exists: Budget badge — `€{min.toLocaleString()}–€{max.toLocaleString()}` in `bg-gray-700 text-gray-200`

Right side — two icon buttons:
- "Bekijken" (eye icon or "→"): calls `onOpen(session.id)`
- "Verwijderen" (trash icon or "×"): calls `onDelete(session.id)` — styled `text-gray-500 hover:text-red-400`

---

## Step 2 — History page (`app/history/page.tsx`)

Rewrite as full `'use client'` page.

### State:
- `sessions: Session[]` — local useState
- `isLoading: boolean`
- `selectedSession: Session | null` — for detail view

### On mount:
- Call `listSessions()` from `lib/api.ts`
- Set sessions, set `isLoading = false`
- On error: `uiStore.addToast('Kon sessies niet laden', 'error')`

### Layout: `max-w-4xl mx-auto px-6 py-8`

### Header row:
- Left: heading "Sessie geschiedenis" (`text-2xl font-bold`)
- Right: "Nieuwe scope →" button linking to `/scope`

### Loading state:
- `<LoadingSpinner label="Sessies laden..." />`

### Empty state (no sessions):
- Centered card with message: "Nog geen sessies."
- Subtext: "Maak een nieuwe scope om te beginnen."
- Button: "Maak eerste scope →" → `/scope`

### Session list:
- `<SessionCard>` for each session
- `space-y-3` between cards
- Total count: `text-sm text-gray-500 mb-4` — "{n} sessie(s)"

### Delete flow:
- `onDelete` calls `uiStore.openConfirm('Sessie verwijderen? Dit kan niet ongedaan worden gemaakt.', async () => { ... })`
- On confirm: call `deleteSession(id)`, remove from local state, `uiStore.addToast('Sessie verwijderd', 'success')`
- On error: `uiStore.addToast('Verwijderen mislukt', 'error')`

### Open / detail view:
- `onOpen` fetches the full session via `getSession(id)`, sets `selectedSession`
- When `selectedSession` is set: render a detail panel below the list (or replace the list):
  - Back button "← Terug naar overzicht" → clears `selectedSession`
  - If `result_json` exists: render `<ScopeOutput>` + `<ExportButton>`
  - If no scope: show session metadata + message "Geen scope gegenereerd voor deze sessie."
  - "Open als Live Session →" button → navigates to `/session/{id}`

---

## Step 3 — NavBar update

Update `components/layout/NavBar.tsx` to ensure "History" nav link correctly highlights as active when on `/history`.
(It should already work via the existing active link logic — verify and fix if not.)

---

## Step 4 — Verification

With both servers running:

1. Open `/history` — shows "Nog geen sessies" if empty
2. Create a scope in Solo Mode → navigate back to `/history` → session appears in list
3. Click "Bekijken" → scope renders in detail view
4. Click "← Terug naar overzicht" → returns to list
5. Click "Verwijderen" → confirm dialog appears → on confirm, session removed from list + toast shown
6. "Open als Live Session →" navigates to the session view

`pnpm build` must succeed with no TypeScript errors.

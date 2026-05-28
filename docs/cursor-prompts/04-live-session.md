# Cursor Prompt 04 — Live Session Mode
**Checklist coverage:** FASE 4 volledig
**Run from:** `C:\KAI Automation Systems\02_Projects\KAISB`
**Mode:** Agent (multi-file)

---

## Context

Solo Mode is complete. This prompt implements Live Session Mode — the key differentiator of KAISB.

A consultant opens a session on their laptop, starts filling in intake notes, and a backoffice team member joins via an invite link. Both see the same data in real-time. The backend Socket.io infrastructure is already built and handles all events. This prompt wires the frontend to it.

Backend Socket.io events reference:
- Client emits: `join_session`, `input_update`, `annotation_add`, `generate_scope`, `session_status_change`
- Server emits: `session_state`, `user_joined`, `input_updated`, `ai_hint`, `annotation_added`, `scope_generating`, `scope_ready`, `scope_error`, `status_changed`

Existing frontend infrastructure:
- `lib/socket.ts` — singleton socket instance with `autoConnect: false`
- `lib/api.ts` — all typed API functions
- `stores/sessionStore.ts` — session, scopeResult, annotations, isGenerating, isConnected, aiHints
- `stores/uiStore.ts` — toasts, confirmDialog
- `components/scope/IntakeForm.tsx` — reuse this directly
- `components/scope/ScopeOutput.tsx` — reuse this directly

---

## Step 1 — Socket hook

Create `lib/hooks/useSessionSocket.ts`.

This hook manages the full socket lifecycle for a session.

```typescript
export function useSessionSocket(
  sessionId: string,
  role: 'consultant' | 'backoffice'
)
```

On mount:
1. Connect socket (`socket.connect()`)
2. Emit `join_session` with `{ session_id: sessionId, role }`
3. Set `sessionStore.setConnected(true)`

Event listeners to register:
- `session_state` → call `sessionStore.setSession(data)`, parse and set `scopeResult` if `result_json` exists
- `input_updated` → update `sessionStore.updateSessionField(field, value)`
- `ai_hint` → call `sessionStore.addHint(hint)`
- `annotation_added` → call `sessionStore.addAnnotation(annotation)`
- `scope_generating` → call `sessionStore.setGenerating(true)`
- `scope_ready` → call `sessionStore.setScopeResult(data)`, `sessionStore.setGenerating(false)`, `uiStore.addToast('Scope gegenereerd', 'success')`
- `scope_error` → `sessionStore.setGenerating(false)`, `uiStore.addToast(message, 'error')`
- `status_changed` → update session status in store
- `connect_error` → `uiStore.addToast('Verbinding mislukt', 'error')`
- `disconnect` → `sessionStore.setConnected(false)`

On unmount: remove all listeners, disconnect socket, call `sessionStore.reset()`.

Debounce helper (internal): export a `useDebouncedEmit` that returns a function wrapping `socket.emit` with 500ms debounce. Used for `input_update` events.

Return from hook:
```typescript
{
  isConnected: boolean
  emitInputUpdate: (field: string, value: string | number) => void  // debounced
  emitAnnotation: (author: string, content: string) => void
  emitGenerateScope: () => void
  emitStatusChange: (status: SessionStatus) => void
}
```

---

## Step 2 — Shared sub-components

### `components/session/SessionHeader.tsx`

Props: `{ sessionId: string; role: 'consultant' | 'backoffice'; status: SessionStatus; isConnected: boolean }`

Renders:
- Left: "Live Session" label + session ID (monospace, truncated to 8 chars + "...")
- Center: status badge — Active (green pulse dot), Paused (yellow), Completed (gray)
- Right: connection indicator — green dot "Verbonden" / red dot "Verbroken"
- Below (consultant only): invite link row — "Backoffice link:" + `http://localhost:3000/backoffice/{sessionId}` + copy button
  - Copy button: on click copies to clipboard, shows "Gekopieerd!" for 2s

### `components/session/AnnotationPanel.tsx`

Props: `{ annotations: SessionAnnotation[]; onAdd: (author: string, content: string) => void; readOnly?: boolean }`

Layout: right sidebar panel, `bg-gray-900 border-l border-gray-800`

Renders:
- Panel heading: "Notities backoffice"
- List of annotations (newest first): author name (bold, small), content, timestamp (`formatDate`)
- Empty state: "Nog geen notities."
- Input area (hidden when `readOnly`):
  - Author input: text, placeholder "Jouw naam", stored in local state
  - Content textarea: 2 rows, max 200 chars, char counter shown below
  - "Toevoegen" button: disabled when content or author empty
  - On submit: call `onAdd`, clear content field

### `components/session/HintPanel.tsx`

Props: `{ hints: string[] }`

Layout: bottom strip or collapsible panel, `bg-gray-900 border-t border-gray-800 p-4`

Renders:
- Heading: "AI Suggesties" with a pulse indicator when new hints arrive
- Hints as dismissible chips: `bg-blue-900 text-blue-200 px-3 py-1 rounded-full text-sm` with × button
- Empty state: "Suggesties verschijnen hier terwijl je typt..."
- Max 5 hints shown (oldest auto-removed)

---

## Step 3 — Consultant View (`app/session/[id]/page.tsx`)

Rewrite as full `'use client'` page.

### Layout: three-column grid
```
[Main content — flex-1]  |  [Annotation panel — w-80]
[Hint panel — full width below main]
```

### On load:
1. Read `id` from params
2. Fetch session via `getSession(id)` — if not found, redirect to `/scope`
3. Call `useSessionSocket(id, 'consultant')`
4. Populate `IntakeForm` with current session data

### Main content area:
**Header:** `<SessionHeader>` with consultant role

**Body (conditional on session status + scope):**

When `status !== 'completed'` and no `scopeResult`:
- `<IntakeForm>` pre-filled with current session values
- `onChange` on each field: call `emitInputUpdate(field, value)` (debounced) AND update local form state
- Below form: row with two buttons:
  - "Pauzeren" (if active) / "Hervatten" (if paused): calls `emitStatusChange`
  - "Finalize & Generate →": `bg-green-700` button, calls `emitGenerateScope()`, disabled while `isGenerating`
- When `isGenerating`: replace button row with `<LoadingSpinner>` + "Scope wordt gegenereerd..."

When `scopeResult` exists:
- Show `<ScopeOutput scope={scopeResult} projectTitle={session.project_title ?? 'Project'} />`
- Show `<ExportButton>`
- Show "Sessie afsluiten" button → calls `emitStatusChange('completed')` → then `uiStore.openConfirm`

### Right panel: `<AnnotationPanel>` with `readOnly={false}`

### Bottom: `<HintPanel hints={sessionStore.aiHints} />`

---

## Step 4 — Backoffice View (`app/backoffice/[id]/page.tsx`)

Rewrite as full `'use client'` page.

### Layout: same three-column grid as Consultant View

### On load:
1. Read `id` from params
2. Fetch session via `getSession(id)` — if not found show "Sessie niet gevonden"
3. Call `useSessionSocket(id, 'backoffice')`

### Main content area:
**Header:** `<SessionHeader>` with backoffice role (no invite link shown)

**Live input feed:**
- Same fields as `IntakeForm` but all `readOnly` / `disabled`
- Values update live via socket (`input_updated` events handled by hook → store → re-render)
- Visual indicator: fields briefly flash a blue border when updated (`transition-colors`)
- Label above form: "Live input — consultant is aan het typen"

**Session timer:**
- Shows elapsed time since `session.created_at`
- Updates every second via `setInterval`
- Format: `"Actief: MM:SS"` or `"HH:MM:SS"` if over 1 hour

**Generate button:**
- "Request scope generatie" button — calls `emitGenerateScope()`
- Disabled while `isGenerating`
- When `isGenerating`: spinner + "Scope wordt gegenereerd..."

**Scope preview:**
- When `scopeResult` exists: show `<ScopeOutput>` and `<ExportButton>`

### Right panel: `<AnnotationPanel readOnly={false}>` — backoffice can add annotations

### Bottom: `<HintPanel>` — same AI hints feed

---

## Step 5 — Verification

With both servers running (`pnpm dev:server` + `pnpm dev:app`):

**Test A — Full Live Session flow:**
1. Go to `/scope`, fill in notes, generate a scope
2. Click "Start Live Session →" → lands on `/session/{id}`
3. Session header shows green "Verbonden", status "Active"
4. Copy the backoffice link, open in a second browser tab
5. Backoffice view shows same session, also "Verbonden"
6. Type in the consultant intake form → backoffice sees updates in real-time
7. Backoffice adds an annotation → consultant sees it in the right panel
8. Click "Finalize & Generate →" from consultant view → both views show spinner, then scope appears simultaneously
9. Export works from both views

**Test B — Direct backoffice link:**
1. Open `/backoffice/{any-valid-id}` directly → loads correctly
2. Open `/backoffice/nonexistent` → shows "Sessie niet gevonden"

`pnpm build` in `kaisb-app/` must succeed with no TypeScript errors.

# Cursor Prompt 01 — KAISB Monorepo + Backend Foundation
**Checklist coverage:** FASE 0 (Dev workflow) + FASE 1 (volledig)
**Run from:** `C:\KAI Automation Systems\02_Projects\KAISB`
**Mode:** Agent (multi-file)

---

## Context

You are building KAISB — KAI Scope Builder — a Node.js + Next.js 14 monorepo application.
The repo root already exists and contains:
- `docs/` — project documentation (do not modify)
- `.env` — already populated with `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`
- `.cursor/` — Cursor configuration (do not modify)

You are setting up the full project structure and the complete backend from scratch.

---

## Rules (always apply)

- Package manager: pnpm only. Never npm or yarn.
- Windows native — no Docker, no WSL2, no Linux-only commands or paths.
- TypeScript strict mode throughout. No `any` types.
- Async/await everywhere. No raw `.then()` chains.
- Named exports preferred. Default exports only for Next.js page components.
- All API request bodies validated with Zod.
- OpenRouter API key lives only in backend `.env`. Never exposed to frontend.

---

## Step 1 — Monorepo root setup

Create `package.json` at repo root with pnpm workspaces config:
- workspaces: `["kaisb-app", "kaisb-server"]`
- root scripts:
  - `dev:server` → runs dev in `kaisb-server`
  - `dev:app` → runs dev in `kaisb-app`
  - `dev` → runs both in parallel using `concurrently`
- devDependencies: `concurrently`

Create `.gitignore` at repo root if not already present. Must include:
`node_modules`, `dist`, `.env`, `*.sqlite`, `.next`, `*.js.map`

---

## Step 2 — Backend project scaffold (`kaisb-server/`)

Create `kaisb-server/` as a standalone Node.js + Express + TypeScript project.

### `kaisb-server/package.json`
- name: `kaisb-server`
- scripts: `dev` (nodemon), `build` (tsc), `start` (node dist/index.js)
- dependencies: `express`, `socket.io`, `openai`, `better-sqlite3`, `uuid`, `zod`, `cors`, `dotenv`
- devDependencies: `typescript`, `nodemon`, `ts-node`, `@types/express`, `@types/better-sqlite3`, `@types/uuid`, `@types/cors`, `@types/node`

### `kaisb-server/tsconfig.json`
- target: `ES2020`
- module: `commonjs`
- strict: `true`
- outDir: `./dist`
- rootDir: `./src`
- esModuleInterop: `true`
- resolveJsonModule: `true`

### `kaisb-server/nodemon.json`
- watch: `src`
- ext: `ts`
- exec: `ts-node src/index.ts`

---

## Step 3 — Backend source structure

Create the following file tree under `kaisb-server/src/`:

```
src/
├── index.ts              ← Express app entry point
├── config.ts             ← env vars loaded via dotenv
├── db/
│   ├── database.ts       ← better-sqlite3 setup + init
│   └── schema.ts         ← CREATE TABLE statements
├── routes/
│   └── sessions.ts       ← all /api/sessions routes
├── services/
│   ├── ai.service.ts     ← OpenRouter integration
│   └── session.service.ts ← DB CRUD logic
├── socket/
│   └── session.socket.ts ← Socket.io event handlers
└── types/
    └── index.ts          ← shared TypeScript interfaces
```

---

## Step 4 — Types (`src/types/index.ts`)

Define and export these interfaces:

```typescript
SessionStatus: 'active' | 'paused' | 'completed'

SessionInput {
  consultant_notes: string
  desired_outcome?: string
  existing_tools?: string
  data_privacy?: string
  sector?: string
  budget_indication?: number
}

Session {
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

SessionAnnotation {
  id: string
  session_id: string
  author: string
  content: string
  created_at: string
}

ScopeResult {
  project_title: string
  project_summary: string
  pain_points: string[]
  use_cases: Array<{
    title: string
    description: string
    impact: 'high' | 'medium' | 'low'
    effort: 'high' | 'medium' | 'low'
  }>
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
    min: number
    max: number
    currency: string
    breakdown: string
  }
  next_questions: string[]
  delivery_roadmap: {
    days_30: string[]
    days_60: string[]
    days_90: string[]
  }
}
```

---

## Step 5 — Config (`src/config.ts`)

Load `.env` from the **repo root** (one level up from `kaisb-server/`).
Export a typed config object with:
- `PORT`: number (default 3001)
- `OPENROUTER_API_KEY`: string (throw if missing)
- `OPENROUTER_MODEL`: string (default `'anthropic/claude-sonnet-4-5'`)
- `DB_PATH`: string — path to `kaisb.sqlite` in repo root
- `CORS_ORIGIN`: string (default `'http://localhost:3000'`)

---

## Step 6 — Database (`src/db/`)

### `schema.ts`
Two CREATE TABLE IF NOT EXISTS statements:

**sessions**
- `id` TEXT PRIMARY KEY
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `status` TEXT NOT NULL DEFAULT 'active'
- `consultant_notes` TEXT NOT NULL DEFAULT ''
- `desired_outcome` TEXT
- `existing_tools` TEXT
- `data_privacy` TEXT
- `sector` TEXT
- `budget_indication` REAL
- `result_json` TEXT

**session_annotations**
- `id` TEXT PRIMARY KEY
- `session_id` TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE
- `author` TEXT NOT NULL
- `content` TEXT NOT NULL
- `created_at` TEXT NOT NULL

### `database.ts`
- Initialize better-sqlite3 using `config.DB_PATH`
- Run schema on startup (both tables)
- Export the db instance as default

---

## Step 7 — Session service (`src/services/session.service.ts`)

Implement and export these functions (all synchronous — better-sqlite3 is sync):

- `createSession(): Session` — generates UUID, inserts with defaults, returns full row
- `getSession(id: string): Session | null`
- `updateSession(id: string, input: Partial<SessionInput>): Session | null` — also updates `updated_at`
- `saveResult(id: string, result: ScopeResult): Session | null` — stringifies result_json
- `listSessions(): Session[]` — ordered by created_at DESC
- `deleteSession(id: string): boolean`
- `addAnnotation(sessionId: string, author: string, content: string): SessionAnnotation`
- `getAnnotations(sessionId: string): SessionAnnotation[]`

---

## Step 8 — AI service (`src/services/ai.service.ts`)

Use the `openai` npm package configured for OpenRouter:
- `baseURL`: `https://openrouter.ai/api/v1`
- `apiKey`: from config
- Default headers: `HTTP-Referer: http://localhost:3000`, `X-Title: KAISB`

### `generateFullScope(input: SessionInput): Promise<ScopeResult>`

System prompt must instruct the model to:
- Act as an expert AI automation consultant
- Analyze the provided client input
- Return ONLY a valid JSON object matching the `ScopeResult` schema — no markdown, no explanation
- Be concrete and specific, not generic
- Estimate budget in EUR
- Use Dutch where natural for field content if the input is in Dutch

User prompt: serialize the `SessionInput` as a clearly labeled text block.

Parsing logic:
- Parse the response as JSON
- On parse failure: retry once with an explicit "return only raw JSON" instruction
- On second failure: throw an error with the raw response attached

### `generateHint(partialNotes: string): Promise<string>`

Fast, cheap analysis. Max 400 tokens.
System prompt: analyze partial client notes, return ONE short insight as plain text (not JSON).
Format: `"[Category]: [insight]"` e.g. `"Use case: Automated invoice processing detected"`

---

## Step 9 — REST routes (`src/routes/sessions.ts`)

Mount all routes on `/api/sessions`. Use Zod for request validation.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Create session. Returns new session object. |
| GET | `/` | List all sessions. |
| GET | `/:id` | Get single session. 404 if not found. |
| PATCH | `/:id` | Update session input fields. 404 if not found. |
| DELETE | `/:id` | Delete session. 404 if not found. |
| POST | `/:id/generate` | Generate full scope via AI. Saves result. Returns updated session. |
| GET | `/:id/annotations` | Get annotations for session. |
| POST | `/:id/annotations` | Add annotation. Body: `{ author, content }`. |

Zod schemas:
- `UpdateSessionSchema`: all `SessionInput` fields optional
- `AnnotationSchema`: `{ author: string.min(1), content: string.min(1).max(200) }`

All routes return JSON. Error format: `{ error: string, details?: unknown }`.
Use try/catch on all async operations. 500 on unexpected errors.

---

## Step 10 — Socket.io (`src/socket/session.socket.ts`)

Export a function `registerSessionSocket(io: Server): void`.

Handle these events:

**`join_session`** `{ session_id: string, role: 'consultant' | 'backoffice' }`
- Join socket to room `session_id`
- Fetch current session from DB and emit `session_state` back to the joining socket
- Broadcast `user_joined` to room with role

**`input_update`** `{ session_id: string, field: string, value: string | number }`
- Save to DB via `updateSession`
- Broadcast `input_updated` to all others in room with `{ field, value }`
- Trigger hint generation (debounced 3s per session — use a `Map<string, NodeJS.Timeout>`)
- On hint ready: emit `ai_hint` to room with hint text

**`annotation_add`** `{ session_id: string, author: string, content: string }`
- Save annotation to DB
- Broadcast `annotation_added` to entire room with annotation object

**`generate_scope`** `{ session_id: string }`
- Emit `scope_generating` to room
- Fetch session, call `generateFullScope`
- Save result via `saveResult`
- Emit `scope_ready` to room with full `ScopeResult`
- On error: emit `scope_error` to room with message

**`session_status_change`** `{ session_id: string, status: SessionStatus }`
- Update DB
- Broadcast `status_changed` to room

---

## Step 11 — Entry point (`src/index.ts`)

- Load config (dotenv)
- Initialize Express app
- Configure CORS (origin from config)
- Parse JSON bodies
- Mount `/api/sessions` router
- Create HTTP server from Express app
- Attach Socket.io to HTTP server with CORS config
- Call `registerSessionSocket(io)`
- Start server on `config.PORT`
- Log: `KAISB server running on port {PORT}`

---

## Step 12 — Verification

After generating all files, run:

```
cd kaisb-server
pnpm install
pnpm dev
```

Expected output: `KAISB server running on port 3001`
Expected file in repo root: `kaisb.sqlite` created on first run.

If there are TypeScript errors, fix them before considering this prompt complete.
Do not proceed to the frontend until `pnpm dev` runs without errors.

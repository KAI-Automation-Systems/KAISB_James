# KAISB — KAI Scope Builder

KAISB is an internal Next.js + Socket.IO tool for **KAI Automation Systems** that turns raw client intake into a structured project scope, supports **Live Sessions** (consultant + backoffice), and provides a **Session History** dashboard.

## Features

- **Solo mode**: create a session, submit intake, generate a full scope
- **KAI Pricing Intelligence (internal)**: AI-generated internal pricing recommendation (amber “🔒 internal” section)
- **Load example**: one-click demo intake data for presentations
- **Live Session**: real-time intake collaboration via websockets + backoffice view
- **Session history**: list / open / delete past sessions
- **Export**: client-facing scope export to Markdown (internal pricing excluded)

## Tech stack

- **Frontend**: Next.js 14 (App Router), TypeScript (strict), Tailwind, Zustand
- **Backend**: Node.js + TypeScript, Socket.IO, OpenRouter (OpenAI SDK)
- **Package manager**: pnpm workspaces

## Local setup

### 1) Configure environment variables (do not commit)

Create the following files locally:

- **Root**: `.env`
- **App**: `kaisb-app/.env.local`
- **Server**: `kaisb-server/.env`

These files are ignored by git via `.gitignore`.

Typical variables used:

- **Server** (`kaisb-server/.env`):
  - `OPENROUTER_API_KEY=...`
  - `OPENROUTER_MODEL=...`
  - (optional) other server config in `kaisb-server/src/config.ts`
- **App** (`kaisb-app/.env.local`):
  - `NEXT_PUBLIC_API_URL=http://localhost:3001`

### 2) Install dependencies

From the repo root:

```bash
pnpm install
```

### 3) Run dev servers

In separate terminals:

```bash
pnpm --filter kaisb-server dev
```

```bash
pnpm --filter kaisb-app dev
```

Then open:

- `http://localhost:3000/scope`
- `http://localhost:3000/history`

## Demo checklist

- **Load example**: open `/scope` → click **Load example** → Generate Scope
- **Pricing**: verify “🔒 KAI Internal Pricing Recommendation” shows (amber section)
- **Export**: download Markdown export and confirm internal pricing is not included
- **History**: open `/history`, view/delete sessions, open as Live Session

## Security notes (minimum baseline)

- **Never commit secrets**: API keys and env files are ignored by `.gitignore` (`.env`, `.env.local`, `.env.*`, `.envrc`).
- **Do not paste API keys** into code or docs.
- If you accidentally committed a secret, rotate it immediately and remove it from git history.


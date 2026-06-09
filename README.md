# KAISB — KAI Scope Builder

An internal tool that converts raw client input — intake notes, pain points, conversation transcripts — into a structured AI/automation project proposal. Built for use during client meetings and sales conversations.

---

## What it does

**Solo Mode** — paste in client notes, get back a structured scope document:
- Executive summary
- Pain points analysis
- AI/automation use cases with impact/effort scoring
- Technical architecture draft
- MVP scope + out-of-scope
- Budget estimate with reasoning
- 30/60/90 day delivery roadmap

**Live Session Mode** — the feature that makes this different from a prompt wrapper:

A consultant opens a session on their laptop during a client meeting and types notes as the conversation happens. A second browser (backoffice view) sees the input in real time, while the AI generates preliminary use cases and architecture hints in parallel. By the end of the meeting, the backbone of the proposal is already built.

```
[Consultant laptop]          [KAI Backoffice]
  intake UI          <-WS->  live session dashboard
  types notes        <-WS->  sees live input + AI pre-analysis
                             can add annotations
```

**Session History** — all completed sessions stored locally, reopenable, re-exportable.

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| State | Zustand |
| Real-time | Socket.io (WebSocket rooms per session) |
| Backend | Node.js 20, Express |
| AI | OpenRouter API — model configurable via `.env` |
| Database | SQLite (local, phase 1) |
| Monorepo | pnpm workspaces |

---

## Project structure

```
KAISB/
├── kaisb-app/            Next.js 14 frontend
│   ├── app/              App Router pages (scope, session, history, backoffice)
│   ├── components/       UI components
│   ├── stores/           Zustand state
│   └── lib/              API client, socket, utils
│
├── kaisb-server/         Node.js + Express backend
│   └── src/
│       ├── routes/       REST endpoints
│       ├── services/     AI service (OpenRouter), scope generation
│       ├── socket/       WebSocket session handling
│       └── db/           SQLite schema + queries
│
├── docs/                 Project scope, architecture, dev checklist
├── .env.example          Config template — copy to .env and fill in
└── pnpm-workspace.yaml
```

---

## Setup

**Prerequisites:** Node.js 20, pnpm

```bash
# 1. Clone
git clone https://github.com/KAI-Automation-Systems/KAISB_James.git
cd KAISB_James

# 2. Install all workspaces
pnpm install

# 3. Configure
cp .env.example .env
# Edit .env — add your OpenRouter API key and adjust ports if needed

# 4. Start both frontend and backend
pnpm dev
```

Frontend runs on `http://localhost:3000`, backend on `http://localhost:3001`.

---

## Configuration

```bash
# .env
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=anthropic/claude-sonnet-4-5   # or any OpenRouter-compatible model

PORT=3001
NODE_ENV=development

NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

Any OpenRouter-compatible model works. The AI layer uses the standard OpenAI SDK interface pointed at `openrouter.ai/api/v1`.

---

## Current status

Core scope generation and Live Session real-time sync are functional. Session history and Markdown export work. PDF export and multi-user deployment are phase 2.

---

**KAI Automation Systems** — [kai-automation.com](https://kai-automation.com)

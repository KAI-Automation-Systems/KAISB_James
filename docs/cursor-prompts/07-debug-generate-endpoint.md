# Cursor Prompt 07 — Debug & Fix: Scope Generation Timeout

## Context

The app is functional but `POST /api/sessions/:id/generate` times out after 120 seconds every time.
Two likely causes:
1. The OpenRouter model ID `anthropic/claude-sonnet-4-5` may be invalid or unavailable
2. The generate endpoint has no logging, so failures are silent

## Task

### 1. Add a `/health` endpoint to `kaisb-server/src/index.ts`

Add a GET `/health` route before the sessions router. It must:
- Return `200 OK` with a JSON body: `{ status: "ok", model: config.OPENROUTER_MODEL, timestamp: new Date().toISOString() }`
- This endpoint requires NO authentication and should always respond immediately

### 2. Add comprehensive logging to the generate endpoint in `kaisb-server/src/routes/sessions.ts`

In the `POST /:id/generate` handler, add `console.log` statements at these points:
- When the request arrives: `[generate] Request received for session <id>`
- Before the OpenRouter call: `[generate] Calling OpenRouter with model: <model>`
- After successful response: `[generate] OpenRouter responded successfully`
- On any error in the catch block: `[generate] ERROR: <error message>`

### 3. Fix the OpenRouter model validation in `kaisb-server/src/services/ai.service.ts`

The current model string in `.env` is `anthropic/claude-sonnet-4-5`. 

Add a startup validation function `validateModelConnection()` that:
- Makes a minimal test call to OpenRouter (`max_tokens: 5`, prompt: "ping")
- Logs success with: `[ai] OpenRouter connection OK — model: <model>`
- On failure, logs: `[ai] OpenRouter connection FAILED — <error message>` but does NOT throw (let the app start anyway)

Export `validateModelConnection` and call it from `kaisb-server/src/index.ts` inside the `main()` function, after `initDb()` and before `httpServer.listen()`.

### 4. Update the OpenRouter model string

In `kaisb-server/src/config.ts`, change the default fallback model from:
```
process.env.OPENROUTER_MODEL ?? 'anthropic/claude-sonnet-4-5'
```
to:
```
process.env.OPENROUTER_MODEL ?? 'anthropic/claude-3-5-sonnet'
```

Also update `.env` at the repo root — change:
```
OPENROUTER_MODEL=anthropic/claude-sonnet-4-5
```
to:
```
OPENROUTER_MODEL=anthropic/claude-3-5-sonnet
```

> Note: `anthropic/claude-3-5-sonnet` is a confirmed valid OpenRouter model ID. The `claude-sonnet-4-5` variant may not exist on OpenRouter's routing layer even if it exists on Anthropic directly.

### 5. After making all changes

Restart the server (`pnpm dev:server`) and watch the terminal output. The startup sequence should now show:
```
[ai] OpenRouter connection OK — model: anthropic/claude-3-5-sonnet
KAISB server running on port 3001
```

If it shows `FAILED`, the API key or network is the issue — report the exact error message.

## Files to modify

- `kaisb-server/src/index.ts`
- `kaisb-server/src/routes/sessions.ts`
- `kaisb-server/src/services/ai.service.ts`
- `kaisb-server/src/config.ts`
- `.env` (repo root)

## Dev checklist item

Fase 6 → "Scope generatie < 30 seconden (inclusief API call)" — this fix is a prerequisite.

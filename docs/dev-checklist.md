# KAISB — Pre-Launch Development Checklist
> Status: Actief | Versie: 0.1 | Aangemaakt: mei 2026
> Gebruik dit document om de voortgang bij te houden. Vink af met [x] wanneer klaar.
> Alle code wordt geschreven via Cursor prompts — zie `docs/cursor-prompts/`

---

## FASE 0 — Project Setup
> 🟡 Cursor Prompt klaar: `docs/cursor-prompts/01-project-setup.md`
> Uitvoeren in Cursor IDE vanuit `C:\KAI Automation Systems\02_Projects\KAISB`

### Repository & structuur
- [x] Git repository aangemaakt in `C:\KAI Automation Systems\02_Projects\KAISB`
- [x] `.gitignore` correct ingesteld (node_modules, .env, .sqlite, dist)
- [x] `README.md` aangemaakt met setup-instructies
- [x] `docs/` map aangemaakt met alle scope-documenten
- [x] `docs/cursor-prompts/` map aangemaakt

### Tooling
- [x] Node.js 20 geïnstalleerd en geverifieerd (native Windows)
- [x] pnpm gekozen als package manager (pnpm workspaces monorepo, v11.3.0)
- [x] `.env.example` aangemaakt met alle vereiste environment variabelen
- [x] OpenRouter API key aanwezig in `.env`

### Dev workflow (Windows native)
- [x] Server draait in Cursor/Windows terminal: `pnpm dev:server` → poort 3001
- [x] Frontend draait in Cursor/Windows terminal: `pnpm dev:app` → poort 3000
- [x] `kaisb.sqlite` wordt aangemaakt in repo root bij serverstart

---

## FASE 1 — Backend Foundation

### Project initialisatie
- [x] `kaisb-server/` aangemaakt als Express.js project
- [x] TypeScript geconfigureerd (`tsconfig.json`)
- [x] Dependencies geïnstalleerd: express, socket.io, openai, better-sqlite3, uuid, zod
- [x] Dev dependencies: nodemon, ts-node, @types/...
- [x] Scripts in `package.json`: dev, build, start

### Database (SQLite)
- [x] Database schema ontworpen
- [x] Tabel `sessions` aangemaakt
- [x] Tabel `session_annotations` aangemaakt
- [x] Database initialisatie script werkt
- [x] CRUD operaties voor sessions geïmplementeerd en getest

### REST API Endpoints
- [x] `POST /api/sessions`
- [x] `GET /api/sessions/:id`
- [x] `PATCH /api/sessions/:id`
- [x] `POST /api/sessions/:id/generate`
- [x] `GET /api/sessions`
- [x] `DELETE /api/sessions/:id`
- [x] `GET /api/sessions/:id/annotations`
- [x] `POST /api/sessions/:id/annotations`
- [ ] Alle endpoints getest via Postman of curl
- [x] Error handling: 400/404/500 responses
- [x] Zod validatie op alle request bodies

### OpenRouter AI Integration
- [x] `openai` npm package geïnstalleerd
- [x] OpenRouter client geconfigureerd
- [x] Model instelbaar via `OPENROUTER_MODEL` env var
- [x] System prompt voor volledige scope generatie geschreven
- [x] System prompt voor incremental hints geschreven
- [x] JSON schema validatie op AI output
- [x] Retry logica bij parse failures (max 2 retries)
- [x] Fallback: toon raw tekst als JSON parsing blijft falen
- [ ] Kosten-bewustzijn getest: incremental hints ≤ 500 tokens

### WebSocket (Socket.io) — Live Session
- [x] Socket.io server geconfigureerd op backend
- [x] Room-systeem: elke sessie = één room
- [x] `join_session` event
- [x] `input_update` event + auto-save
- [x] `ai_hint` event (3s debounce)
- [x] `annotation_add` event
- [x] `generate_scope` event
- [x] `scope_ready` event
- [x] `session_status_change` event
- [ ] Reconnect handling getest
- [ ] Incremental AI hints getest end-to-end

---

## FASE 2 — Frontend Foundation

### Project initialisatie
- [x] `kaisb-app/` aangemaakt als Next.js 14 project met TypeScript
- [x] Tailwind CSS geconfigureerd
- [x] Zustand geïnstalleerd voor state management
- [x] Socket.io-client geïnstalleerd
- [x] axios wrapper voor API calls
- [x] Folder structuur: `app/`, `components/`, `lib/`, `stores/`, `types/`

### Routing (Next.js App Router)
- [x] `/` — redirect naar `/scope`
- [x] `/scope` — stub
- [x] `/session/[id]` — stub
- [x] `/backoffice/[id]` — stub
- [x] `/history` — stub
- [x] 404 pagina

### Globale componenten
- [x] NavBar met actieve link indicator
- [x] LoadingSpinner component
- [x] ConfirmDialog component
- [x] Toast notificatie systeem (uiStore, auto-dismiss 4s)

---

## FASE 3 — Solo Mode (Scope Builder)

### Intake formulier
- [x] Intake form component met alle velden
- [x] Klantnotities textarea: groot, mono-font, auto-resize
- [x] Gewenste uitkomst textarea
- [x] Bestaande tools textarea
- [x] Data & privacy textarea
- [x] Sector dropdown
- [x] Budget indicatie veld
- [x] Form validatie: notities verplicht
- [x] "Generate scope" knop: disabled als notities leeg
- [x] Loading state met cycling status tekst
- [x] Error state via toast

### Scope Output
- [x] Project Title + Summary
- [x] KPI cards: Estimated Budget + Complexity
- [x] Pain Points
- [x] Use Cases met impact/effort badges
- [x] Technical Architecture (overview + component pills)
- [x] MVP Scope + Out of Scope (twee kolommen)
- [x] Data & Security Risks + Required Integrations (twee kolommen)
- [x] Delivery Roadmap (30/60/90 drie kolommen)
- [x] Next Questions for Client

### Export & navigatie
- [x] "Export Markdown" knop: download .md bestand
- [x] "← Nieuwe scope" reset naar intake
- [x] "Start Live Session →" navigeert naar `/session/{id}`

---

## FASE 4 — Live Session Mode

### Consultant View (`/session/[id]`)
- [x] "Start Live Session" navigeert vanuit Solo Mode naar `/session/[id]`
- [x] Session ID zichtbaar in header
- [x] Invite link voor Backoffice View met kopieer knop
- [x] Session status indicator (Active / Paused / Completed)
- [x] Intake formulier pre-filled, live sync via socket
- [x] Pauzeren / Hervatten knop
- [x] "Finalize & Generate" knop
- [x] Scope output zichtbaar na generatie
- [x] Annotaties van backoffice zichtbaar in zijpaneel
- [x] AI hints paneel onderaan
- [x] Export knop

### Backoffice View (`/backoffice/[id]`)
- [x] Read-only live input feed met field flash bij updates
- [x] Session timer (elapsed time)
- [x] AI Hints paneel
- [x] Annotatie paneel (backoffice kan toevoegen)
- [x] "Request scope generatie" knop
- [x] Scope preview na generatie
- [x] Verbindingsstatus indicator

### WebSocket client
- [x] `useSessionSocket` hook — volledige socket lifecycle
- [x] Reconnect / disconnect handling
- [x] Debounced `emitInputUpdate` (500ms)
- [x] Alle events correct afgehandeld

---

## FASE 5 — Session History Dashboard

- [x] Lijst van alle sessies (nieuwste eerst)
- [x] Per sessie: project title, datum, status, complexiteit, budget badges
- [x] Sessie bekijken: detail view met ScopeOutput + ExportButton
- [x] Sessie verwijderen met confirm dialog + toast
- [x] Lege state met CTA naar `/scope`
- [x] "Open als Live Session →" vanuit detail view
- [x] NavBar actieve link correct op `/history`

---

## FASE 6 — Polish & Demo-Readiness

### Demo voorbereiding
- [ ] "Load example" functionaliteit: laadt een realistisch fictief klantgesprek
- [ ] Demo case geschreven en getest (niet Tiroler Maschinenbau — aparte demo-case file)
- [ ] Demo flow getest van A tot Z (invullen → genereren → Live Session → backoffice → export)
- [ ] Geen crashes of loading hangs tijdens demo scenario

### UI polish
- [ ] Consistent kleurgebruik en spacing door hele app
- [ ] Loading states op alle async operaties
- [ ] Alle foutmeldingen zijn duidelijk en actionable
- [ ] Responsive voor laptop scherm (min 1280px)
- [ ] Favicon ingesteld (KAI branding)
- [ ] Page titles correct (`<title>` tags)

### Performance
- [ ] Scope generatie < 30 seconden (inclusief API call)
- [ ] WebSocket latency < 500ms op lokaal netwerk
- [ ] Geen memory leaks bij lange sessies (getest met 20+ minuten open)

### Security (basis)
- [ ] OpenRouter API key nooit exposed aan frontend
- [ ] Session IDs zijn UUIDs (niet voorspelbaar)
- [ ] Geen gevoelige data gelogd naar console in production build
- [ ] `.env` staat in `.gitignore` (geverifieerd)

---

## FASE 7 — Documentatie & Delivery

- [ ] `README.md` compleet: installatie, configuratie, lokaal draaien (Windows native)
- [ ] `docs/architecture.md` bijgewerkt met definitieve keuzes
- [ ] `docs/api-contracts.md` compleet met alle endpoints en WebSocket events
- [ ] Alle Cursor prompts in `docs/cursor-prompts/` zijn actueel
- [ ] `CHANGELOG.md` aangemaakt
- [ ] Versie 0.1.0 getagd in git

---

## Notities voor tijdens ontwikkeling

- Alle code wordt geschreven via Cursor prompts — NOOIT direct in Claude
- Cursor prompts staan in `docs/cursor-prompts/` — één bestand per feature
- Bij twijfel over architectuurkeuze: raadpleeg Claude voor advies, vertaal naar Cursor prompt
- Geen externe APIs of services toevoegen zonder dit eerst te documenteren in scope
- Gevoelige klantdata in demo-cases: altijd fictief, nooit echte bedrijfsnamen zonder toestemming

---

*KAISB — KAI Automation Systems — intern project*

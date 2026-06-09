# KAISB — KAI Scope Builder
## Project Scope Document
> Status: In development | Versie: 0.1 | Aangemaakt: mei 2026
> Eigenaar: KAI Automation Systems
> Projectmap: `kaisb-server/` + `kaisb-app/`

---

## 1. Project Purpose

KAISB is een intern SaaS-product van KAI Automation Systems dat ruwe klantinput (gesprekken, notities, transcripts, pijnpunten) omzet naar een professioneel, gestructureerd AI/automation projectvoorstel.

Het product heeft twee primaire doelen:

1. **Klant-facing demo**: laat zien dat KAI van chaos naar een verkoopbaar en uitvoerbaar projectvoorstel kan gaan — snel, gestructureerd, professioneel. Positioneert KAI als AI product architect, niet als freelance developer.

2. **Interne workflow tool**: versnelt het verkoopproces van KAI via een **Live Session**-modus waarbij een consultant live bij de klant typt, terwijl het technische team meekijkt en real-time begint te bouwen terwijl het gesprek nog loopt.

KAISB wordt naar klanten gepresenteerd als **beta van een intern platform waar KAI al langere tijd mee werkt** — geen speelgoeddemo, maar een werkend product in actieve ontwikkeling.

---

## 2. Doelgroepen

### Primair
- **KAI consultants** tijdens klantgesprekken en salesgesprekken
- **KAI technisch team** dat live meekijkt bij een lopend klantgesprek

### Secundair (later)
- Externe AI agency partners als eerste externe gebruiker / white-label klant
- Andere AI agencies die een intake-to-scope workflow nodig hebben

---

## 3. Kernfunctionaliteit

### 3.1 Scope Builder (Solo Mode)
De basis: één gebruiker vult klantinput in, AI genereert gestructureerde projectscope.

**Input velden:**
- Klantnotities / intake transcript (vrije tekst, groot veld)
- Gewenste uitkomst
- Bestaande tools & systemen
- Data- en privacygevoeligheid
- Sector / branche (optioneel)
- Budget indicatie klant (optioneel)

**AI Output (gestructureerd JSON → gerenderd als rapport):**
- Project Title
- Project Summary (executive)
- Pain Points
- AI/Automation Use Cases (met impact + effort per use case)
- Technical Architecture Draft (overview + component lijst)
- Data & Security Risks
- Required Integrations
- MVP Scope (wat WEL)
- Out of Scope (wat NIET)
- Estimated Complexity (level + score 1-10 + redenering)
- Estimated Budget (min/max + onderbouwing)
- Next Questions for Client
- Delivery Roadmap: 30 / 60 / 90 dagen

**Export:**
- Markdown (download)
- PDF (download) — fase 2
- Copy to clipboard — fase 2

---

### 3.2 Live Session Mode ⭐ (Kernonderscheider)

Dit is het feature dat KAISB onderscheidt van elke bestaande tool.

**Scenario:**
Een KAI consultant zit bij een klant. Hij opent een Live Session in KAISB op zijn laptop. Terwijl de klant praat, typt de consultant zijn notities in het intake formulier. Vanuit de backoffice (of remote) kijkt het technische team mee via een **Backoffice View** — ze zien live wat de consultant typt, en het systeem begint parallel alvast scope-elementen voor te bereiden. Tegen het einde van het gesprek is de ruggengraat van het projectvoorstel al klaar.

**Architectuur van Live Session:**

```
[Consultant laptop]          [KAI Backoffice]
  intake UI          <-WS->  live session dashboard
  typt notities      <-WS->  ziet live input + AI pre-analyse
  klant spreekt      <-WS->  kan annotaties toevoegen
                             kan scope elementen bevestigen/aanpassen
```

**Concrete werking:**
1. Consultant klikt "Start Live Session" → genereert een unieke Session ID + invite link
2. Technisch team opent de invite link → ziet Backoffice View
3. Terwijl consultant typt:
   - Backoffice ziet input real-time (karakter voor karakter of per sla op)
   - Na elke meaningful input-update: AI genereert preliminaire use cases, architecture hints
   - Technisch team kan annotaties toevoegen zichtbaar voor consultant
4. Consultant klikt "Finalize & Generate" → volledige scope output
5. Scope is zichtbaar voor beide kanten simultaan
6. Export vanuit beide views mogelijk

**Session lifecycle:**
- Active: verbinding open, real-time sync actief
- Paused: consultant pauzeert — data bewaard
- Completed: scope gegenereerd, sessie afgesloten, data opgeslagen
- Sessions bewaard in lokale database voor 30 dagen

**Backoffice View features:**
- Live input feed (wat de consultant typt)
- AI real-time suggesties: "Possible use case detected: Knowledge Management System"
- Annotatie-paneel: technisch team kan opmerkingen toevoegen
- Architecture hints: "Gezien tools: Office 365 + lokale voorkeur → suggests on-prem RAG"
- Scope preview: live updating draft van het projectvoorstel

---

### 3.3 Session History & Dashboard
- Overzicht van alle afgeronde sessies
- Heropenen, bewerken, opnieuw exporteren
- Sessie statistieken (doorlooptijd, sectoren, complexiteit)

---

## 4. Technische Stack

### Frontend
- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **State management**: Zustand
- **Real-time client**: Socket.io-client
- **Export**: Marked.js (Markdown render) + html2canvas/jsPDF (PDF, fase 2)

### Backend
- **Runtime**: Node.js 20
- **Framework**: Express.js
- **Real-time**: Socket.io (WebSocket rooms per sessie)
- **AI**: OpenRouter API (model configureerbaar via `.env`)
- **Database**: SQLite (lokaal, fase 1) → PostgreSQL/Supabase (fase 2, multi-user)
- **Session management**: UUID-gebaseerde sessie tokens, geen auth fase 1

### AI Layer
- API: OpenRouter (`openrouter.ai/api/v1`) — model via `.env` configureerbaar
- OpenRouter-compatibel met OpenAI SDK interface (`openai` npm package)
- Streaming responses voor live preview
- Structured output via JSON schema in system prompt
- Twee prompt modes:
  - **Full generate**: volledige scope op aanvraag
  - **Incremental hints**: real-time suggesties tijdens Live Session

### Deployment (fase 1)
- Lokaal (localhost) voor interne gebruik — native Windows
- Fase 2: VPS/cloud deployment voor multi-user toegang

---

## 5. Projectstructuur

```
KAISB/
├── docs/                     <- projectdocumenten en cursor-prompts
├── kaisb-app/                <- Next.js 14 frontend
├── kaisb-server/             <- Node.js + Express backend
├── .env.example              <- template, nooit echte keys
└── pnpm-workspace.yaml       <- monorepo config
```

---

## 6. Niet in scope (v1)

- Authenticatie / login systeem
- Multi-tenant
- Mobile app
- PDF export
- CRM-integraties (HubSpot, Pipedrive)
- Spraak-naar-tekst
- Betaalsysteem / abonnementen

---

## 7. Risico's & Aandachtspunten

| Risico | Ernst | Mitigatie |
|---|---|---|
| Live Session latency bij slechte verbinding | Medium | Offline-first input (local state), sync bij reconnect |
| API kosten bij veelvuldig gebruik | Laag | Incremental hints prompt compact houden |
| JSON parsing failures (AI hallucineert buiten schema) | Medium | Strict JSON validation + retry logica + fallback UI |
| SQLite schaalt niet bij meerdere gelijktijdige sessies | Laag (fase 1) | Bewust geaccepteerd voor v1, PostgreSQL in roadmap |
| Consultant vergeet op te slaan / sessie verliest data | Medium | Auto-save elke 10 seconden naar lokale DB |
| Gevoelige klantdata in sessie-logs | Medium | Geen cloud sync in fase 1, data blijft lokaal |

---

## 8. Succes criteria (v1)

- [ ] Solo Mode: intake → scope in < 30 seconden
- [ ] Live Session: twee browsers syncen real-time, < 500ms latency
- [ ] Export: Markdown download werkt feilloos
- [ ] Demo-ready: "Load example" toont overtuigende output zonder eigen input
- [ ] Stabiel: geen crashes tijdens een 30-minuten demo
- [ ] Installeerbaar: `pnpm install && pnpm dev` volstaat voor lokale setup

---

*KAISB — KAI Automation Systems*

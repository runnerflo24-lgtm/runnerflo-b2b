# Sistem Agent (`Agent Workspace` & AI Engine)

Bundel mandiri **Agent Workspace** beserta seluruh arsitektur **Deep Agent**, **LangSmith**, **Composio**, **Totalum VCaaS**, **AI Gateway**, **Trigger.dev**, dan integrasi pendukungnya yang dipindahkan dari `Runnerflo-B2B`.

`Agent Workspace.html` sudah dipulihkan ke versi **App Builder / Deep Agent Consultant asli** (sebelum perubahan ke mode *Diskusi Arsitektur Bisnis*):
- Toggle mode: `⚡ Demo Mode` (`btnModeSim`) & `🚀 Production Cloud` (`btnModeTotalum`)
- Quick inspiration chips (`insertSaasPrompt`): `🤖 AI Chatbot`, `🎨 AI Image`, `🎬 AI Video`, `📄 Invoice OCR`, `💳 AI Subscriptions`
- Salam awal `Deep Agent Consultant` (Jalur 1: AI Agent 1.700+ aplikasi via Composio + Gemini 3.8 Flash; Jalur 2: SaaS AI via Replicate/Fal.ai/Wavespeed)
- Pipeline konsultasi 5-langkah (`runConsultationTurn` -> `runTotalumAgent` -> `launchTotalumInfrastructure` + `runClaudeFallbackAgent`) tanpa *24h invite gate* maupun banner HITL ekspor.

## Struktur Folder
- `Agent Workspace.html` — Halaman utama workspace AI App Builder (akses via `/Agent%20Workspace`).
- `loading-wave-3d.html` — Animasi loading WebGL saat generasi aplikasi berjalan.
- `oauth_callback.html` — Callback OAuth Composio (`/api/auth`).
- `api_catalog.html` (+ `global-header-footer.js`, `global-header-footer.css`) — Katalog model & penyedia AI.
- `Integrasi API (pratinjau).html` — Monitor endpoint AI Gateway (`/api/gateway`, `/api/status`).
- `Veltra — Agensi AI Agent.html`, `ai-agent-3500.html`, `floating-card.html`, `META_PAAS_CHECKLIST.md` — Template & dokumentasi arsitektur Meta-PaaS.
- `functions/api/` — Cloudflare Pages Functions lengkap:
  - `agent.js` (`/api/agent`) — Claude Managed Agents & Sonnet 5.5 Autonomous Orchestrator
  - `langsmith.js` (`/api/langsmith`) — LangSmith Managed Deep Agent Engine (13+ tools, ReAct loop, Gemini UI generator & editor)
  - `totalum.js` (`/api/totalum`) — Bridge Totalum VCaaS Full-Stack Next.js Builder & custom domain
  - `composio.js` (`/api/composio`) — Composio v3.1 SaaS Integrations & Managed OAuth Hub
  - `gateway.js` (`/api/gateway`) — Central AI API Gateway (OpenRouter, Gemini, fal.ai, Replicate, WaveSpeed, HeyGen, Tripo3D)
  - `trigger.js` (`/api/trigger`) — Trigger.dev v3 Background Job Orchestrator
  - `catalog.js` (`/api/catalog`) — Live aggregator katalog model AI
  - `storage.js` (`/api/storage`) — R2 Multi-tenant storage (`PROJECTS_BUCKET`)
  - `auth.js` (`/api/auth`), `heygen.js` (`/api/heygen`), `make.js` (`/api/make`), `search.js` (`/api/search`), `status.js` (`/api/status`), `chat.js` (`/api/chat`), `ai/[[path]].js` (`/api/ai/*`)

## Environment Variables Cloudflare Pages
Setel secret/variabel yang dibutuhkan pada proyek Cloudflare Pages / Workers saat menghubungkan dengan EduCPNS:
- `ANTHROPIC_API_KEY` (atau `CLAUDE_API_KEY`)
- `GOOGLE_AI_API_KEY` / `GEMINI_API_KEY`
- `LANGSMITH_API_KEY` (+ opsional `LANGSMITH_WORKSPACE_ID` / `LANGSMITH_PROJECT`)
- `COMPOSIO_API_KEY`
- `TOTALUM_API_KEY`
- `OPENROUTER_API_KEY`, `FAL_KEY`, `REPLICATE_API_TOKEN`, `WAVESPEED_API_KEY`, `HEYGEN_API_KEY`, `TRIPO_API_KEY`
- `TRIGGER_SECRET_KEY`, `MAKE_API_KEY`, `TAVILY_API_KEY`
- R2 Bucket binding: `PROJECTS_BUCKET` -> `runnerflo-projects` (atau bucket R2 pilihan Anda di `wrangler.jsonc`)
